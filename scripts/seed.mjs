/**
 * Seeds the Sanity dataset with the Achtender content exported from the
 * Payload CMS (scripts/.data/*.json, written by scripts/dump-payload.mjs).
 *
 * - Uploads every referenced Payload image to Sanity (cached in scripts/.cache/assets.json)
 * - Converts Payload Lexical rich text to Portable Text
 * - Maps Payload blocks to Sanity modules
 *
 * Usage: node scripts/seed.mjs
 */
import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

const BASE = 'https://payload-achtender-concept.vercel.app'
const ROOT = process.cwd()
const DATA = path.join(ROOT, 'scripts', '.data')
const CACHE_FILE = path.join(ROOT, 'scripts', '.cache', 'assets.json')

const cfg = JSON.parse(
	fs.readFileSync(
		path.join(process.env.USERPROFILE, '.config', 'sanity', 'config.json'),
		'utf8',
	),
)

const client = createClient({
	projectId: 'm6270lqc',
	dataset: 'production',
	apiVersion: '2025-01-01',
	token: cfg.authToken,
	useCdn: false,
})

const read = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'))
const pages = read('pages.json')
const projects = read('projects.json')
const posts = read('posts.json')
const categories = read('categories.json')
const customers = read('customers.json')
const tags = read('tags.json')
const header = read('global-header.json')
const footer = read('global-footer.json')
const settings = read('global-settings.json')

/* -------------------------------------------------------------------------- */
/* helpers                                                                     */
/* -------------------------------------------------------------------------- */

const key = () => randomUUID().replaceAll('-', '').slice(0, 12)

const slugify = (value = '') =>
	value
		.toLowerCase()
		.replaceAll('ä', 'ae')
		.replaceAll('ö', 'oe')
		.replaceAll('ü', 'ue')
		.replaceAll('ß', 'ss')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 64)

const normPath = (value = '') => {
	const clean = value.split('#')[0].split('?')[0].replace(/\/+$/, '')
	return clean || '/'
}

const pageSlug = (page) =>
	page.path === '/' ? 'index' : page.path.replace(/^\/+|\/+$/g, '')

/* image uploads ------------------------------------------------------------ */

fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true })
const assetCache = fs.existsSync(CACHE_FILE)
	? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))
	: {}

let uploading = 0
const uploadQueue = []
const MAX_UPLOADS = 6

function schedule(fn) {
	return new Promise((resolve, reject) => {
		const run = () => {
			uploading++
			fn()
				.then(resolve, reject)
				.finally(() => {
					uploading--
					const next = uploadQueue.shift()
					if (next) next()
				})
		}
		if (uploading < MAX_UPLOADS) run()
		else uploadQueue.push(run)
	})
}

let cacheDirty = false
function persistCache() {
	if (!cacheDirty) return
	fs.writeFileSync(CACHE_FILE, JSON.stringify(assetCache, null, 2))
	cacheDirty = false
}

async function uploadImage(payloadImage) {
	const source = payloadImage?.image?.url ? payloadImage.image : payloadImage
	if (!source?.url) return undefined
	const filename = source.filename || source.url.split('/').pop()
	if (assetCache[filename]) return assetCache[filename]

	return schedule(async () => {
		const url = source.url.startsWith('http') ? source.url : BASE + source.url
		const res = await fetch(url)
		if (!res.ok) throw new Error(`Image ${url}: ${res.status}`)
		const buffer = Buffer.from(await res.arrayBuffer())
		const asset = await client.assets.upload('image', buffer, {
			filename,
			contentType: source.mimeType || res.headers.get('content-type') || undefined,
		})
		assetCache[filename] = asset._id
		cacheDirty = true
		persistCache()
		return asset._id
	})
}

async function image(payloadImage, altOverride) {
	const source = payloadImage?.image?.url ? payloadImage.image : payloadImage
	if (!source?.url) return undefined
	const assetId = await uploadImage(source)
	if (!assetId) return undefined
	const value = {
		_type: 'image',
		_key: key(),
		asset: { _type: 'reference', _ref: assetId },
	}
	const alt = altOverride ?? source.alt
	if (alt) value.alt = alt
	return value
}

async function localImage(filePath, filename, alt) {
	const cacheKey = `local:${filename}`
	if (assetCache[cacheKey]) {
		return {
			_type: 'image',
			_key: key(),
			asset: { _type: 'reference', _ref: assetCache[cacheKey] },
			...(alt && { alt }),
		}
	}
	const buffer = fs.readFileSync(filePath)
	const asset = await client.assets.upload('image', buffer, {
		filename,
		contentType: 'image/png',
	})
	assetCache[cacheKey] = asset._id
	cacheDirty = true
	persistCache()
	return {
		_type: 'image',
		_key: key(),
		asset: { _type: 'reference', _ref: asset._id },
		...(alt && { alt }),
	}
}

/* document ids ------------------------------------------------------------- */

const pageId = (page) => `page-${pageSlug(page).replaceAll('/', '__')}`
const postId = (post) => `post-${post.slug}`
const projectId = (project) => `project-${project.slug}`
const categoryId = (category) => `category-${category.slug}`
const tagId = (tag) => `tag-${tag.slug}`
const personId = (name) => `person-${slugify(name)}`

const PAGE_BY_ID = new Map(pages.map((page) => [page.id, pageId(page)]))
const POST_BY_ID = new Map(posts.map((post) => [post.id, postId(post)]))
const PROJECT_BY_ID = new Map(
	projects.map((project) => [project.id, projectId(project)]),
)

const PATH_TO_DOC = new Map()
for (const page of pages) PATH_TO_DOC.set(normPath(page.path), pageId(page))
for (const post of posts) PATH_TO_DOC.set(normPath(post.path), postId(post))
for (const project of projects)
	PATH_TO_DOC.set(normPath(project.path), projectId(project))

/* links -------------------------------------------------------------------- */

function linkFromPath(url, label) {
	if (!url) return undefined
	if (/^(https?:|mailto:|tel:)/.test(url)) {
		return { _type: 'link', type: 'external', label, external: url }
	}
	const [beforeHash, hash] = url.split('#')
	const [pathname, query] = beforeHash.split('?')
	const target = PATH_TO_DOC.get(normPath(pathname))
	if (target) {
		return {
			_type: 'link',
			type: 'internal',
			label,
			internal: { _type: 'reference', _ref: target },
			...(hash && { params: `#${hash}` }),
			...(query && !hash && { params: `?${query}` }),
		}
	}
	return { _type: 'link', type: 'external', label, external: url }
}

function toLink(payloadLink, labelOverride) {
	if (!payloadLink) return undefined
	const label = labelOverride ?? payloadLink.label ?? undefined

	if (payloadLink.type === 'reference' && payloadLink.reference?.value) {
		const { relationTo, value } = payloadLink.reference
		const target =
			relationTo === 'pages'
				? PAGE_BY_ID.get(value.id)
				: relationTo === 'posts'
					? POST_BY_ID.get(value.id)
					: relationTo === 'projects'
						? PROJECT_BY_ID.get(value.id)
						: undefined
		if (target) {
			return {
				_type: 'link',
				type: 'internal',
				label: label ?? value.title,
				internal: { _type: 'reference', _ref: target },
			}
		}
		if (value.path) return linkFromPath(value.path, label ?? value.title)
		return undefined
	}

	const url = payloadLink.url || payloadLink.reference?.value?.path
	if (!url) return undefined

	const resolved = linkFromPath(url, label)
	if (resolved && !resolved.label) {
		resolved.label =
			payloadLink.reference?.value?.title ??
			payloadLink.label ??
			undefined
	}
	return resolved
}

function toCta(payloadLink, theme = 'link') {
	const link = toLink(payloadLink)
	if (!link) return undefined
	if (!link.label) link.label = payloadLink?.reference?.value?.title
	return { _type: 'cta', _key: key(), link, theme }
}

/* portable text ------------------------------------------------------------ */

const marksFromFormat = (format = 0) => {
	const marks = []
	if (format & 1) marks.push('strong')
	if (format & 2) marks.push('em')
	if (format & 4) marks.push('strike-through')
	if (format & 8) marks.push('underline')
	if (format & 16) marks.push('code')
	return marks
}

function inlineNodes(children = [], inheritedFormat = 0, markDefs = []) {
	const spans = []
	for (const node of children) {
		const format = node.format || inheritedFormat || 0
		if (node.type === 'text') {
			if (!node.text) continue
			spans.push({
				_type: 'span',
				_key: key(),
				text: node.text,
				marks: marksFromFormat(format),
			})
		} else if (node.type === 'linebreak') {
			spans.push({ _type: 'span', _key: key(), text: '\n', marks: [] })
		} else if (node.type === 'link') {
			const href = node.fields?.url || node.fields?.doc?.value?.path
			if (href) {
				const def = { _key: key(), _type: 'link', href }
				markDefs.push(def)
				spans.push(
					...inlineNodes(node.children, format, markDefs).spans.map((span) => ({
						...span,
						marks: [...span.marks, def._key],
					})),
				)
			} else {
				spans.push(...inlineNodes(node.children, format, markDefs).spans)
			}
		}
	}
	return { spans, markDefs }
}

function block(style, children, markDefs = []) {
	return {
		_type: 'block',
		_key: key(),
		style,
		markDefs,
		children,
	}
}

function textBlock(text, style = 'normal') {
	if (text === undefined || text === null || text === '') return []
	const lines = String(text).split('\n')
	return [
		block(
			style,
			lines.flatMap((line, index) => [
				...(index
					? [{ _type: 'span', _key: key(), text: '\n', marks: [] }]
					: []),
				{ _type: 'span', _key: key(), text: line, marks: [] },
			]),
		),
	]
}

function pt(lexical) {
	const root = lexical?.root
	if (!root?.children?.length) return []

	const blocks = []
	for (const node of root.children) {
		if (node.type === 'paragraph') {
			const { spans, markDefs } = inlineNodes(node.children, node.format)
			if (spans.length) blocks.push(block('normal', spans, markDefs))
		} else if (node.type === 'heading') {
			const { spans, markDefs } = inlineNodes(node.children, node.format)
			if (spans.length)
				blocks.push(block(node.tag || 'h2', spans, markDefs))
		} else if (node.type === 'quote') {
			const { spans, markDefs } = inlineNodes(node.children, node.format)
			if (spans.length) blocks.push(block('blockquote', spans, markDefs))
		} else if (node.type === 'list') {
			const listItem =
				node.tag === 'ol' || node.listType === 'number' ? 'number' : 'bullet'
			for (const item of node.children || []) {
				const { spans, markDefs } = inlineNodes(item.children, item.format)
				if (!spans.length) continue
				blocks.push({
					...block('normal', spans, markDefs),
					listItem,
					level: 1,
				})
			}
		}
	}
	return blocks
}

function headline(lexical, style = 'h1') {
	const root = lexical?.root
	if (!root?.children?.length) return []
	const spans = []
	const markDefs = []
	for (const node of root.children) {
		if (node.type === 'paragraph') {
			const result = inlineNodes(node.children, node.format, markDefs)
			if (spans.length)
				spans.push({ _type: 'span', _key: key(), text: '\n', marks: [] })
			spans.push(...result.spans)
		}
	}
	if (!spans.length) return []
	return [block(style, spans, markDefs)]
}

/* person collection (discovered while converting pages) --------------------- */

const persons = new Map()

async function collectPerson(person) {
	const id = personId(person.name)
	if (!persons.has(id)) {
		persons.set(id, {
			_id: id,
			_type: 'person',
			name: person.name,
			title: person.role || undefined,
			email: person.email || undefined,
			phone: person.phone || undefined,
			image: await image(person.image, person.image?.alt ?? person.name),
		})
	}
	return id
}

/* block converters --------------------------------------------------------- */

async function convertHero(blockValue) {
	const heading = headline(blockValue.title, 'h1')
	// The live site reads "Verlässlich, kreativ, lecker!" while the Payload
	// source still contains a placeholder "kreativ, test".
	if (blockValue.variant === 'home') {
		for (const line of heading) {
			for (const span of line.children || []) {
				if (span.text === 'kreativ, test') span.text = 'kreativ,'
			}
		}
	}

	const content = [
		...heading,
		...textBlock(blockValue.tagline),
		...(blockValue.textColumns || []).flatMap((column) =>
			textBlock(column.text),
		),
		...(blockValue.aside ? pt(blockValue.aside) : []),
	]
	return {
		_type: 'hero.split',
		_key: key(),
		variant: blockValue.variant === 'home' ? 'home' : 'default',
		content,
		tone: blockValue.background && blockValue.background !== 'none' ? blockValue.background : 'none',
	}
}

async function convertStatement(blockValue) {
	return {
		_type: 'statement',
		_key: key(),
		content: textBlock(blockValue.text),
		ctas: [toCta(blockValue.link)].filter(Boolean),
	}
}

function convertCollectionFeed(blockValue) {
	const source =
		blockValue.source === 'posts'
			? 'blog.post'
			: blockValue.source === 'customers'
				? 'customer'
				: 'project'
	return {
		_type: 'collection-feed',
		_key: key(),
		eyebrow: blockValue.heading || undefined,
		source,
		limit: blockValue.limit || undefined,
		layout: blockValue.layout === 'carousel' ? 'carousel' : 'grid',
		ctas: [toCta(blockValue.link)].filter(Boolean),
	}
}

async function convertFeatureGrid(blockValue) {
	const items = await Promise.all(
		(blockValue.items || []).map(async (item) => ({
			_type: 'item',
			_key: key(),
			title: item.title,
			badge: item.badge || undefined,
			text: item.text || undefined,
			image: await image(item.image),
			cta: toCta(item.link),
		})),
	)
	return {
		_type: 'feature-grid',
		_key: key(),
		heading: blockValue.heading || undefined,
		intro: blockValue.intro || undefined,
		items,
		style:
			blockValue.style === 'cards'
				? 'cards'
				: blockValue.style === 'imageCards' || blockValue.style === 'image-cards'
					? 'imageCards'
					: 'plain',
		columns: blockValue.columns === '2' ? '2' : '3',
		tone: blockValue.tone || 'none',
	}
}

function contactParagraph() {
	const phone = settings.phone
	const email = settings.email
	const phoneRef = { _key: key(), _type: 'link', href: `tel:${phone.replaceAll(' ', '')}` }
	const mailRef = { _key: key(), _type: 'link', href: `mailto:${email}` }
	return block('normal', [
		{ _type: 'span', _key: key(), text: 'Telefon ', marks: [] },
		{ _type: 'span', _key: key(), text: phone, marks: [phoneRef._key] },
		{ _type: 'span', _key: key(), text: ' · E-Mail ', marks: [] },
		{ _type: 'span', _key: key(), text: email, marks: [mailRef._key] },
	], [phoneRef, mailRef])
}

function convertCallToAction(blockValue) {
	const intro = []
	if (blockValue.useDefaults) {
		intro.push(...textBlock(settings.projectCta.heading, 'h2'))
		intro.push(...pt(settings.projectCta.text))
	} else {
		if (blockValue.heading) intro.push(...textBlock(blockValue.heading, 'h2'))
		if (blockValue.text) intro.push(...pt(blockValue.text))
	}
	if (blockValue.showContact) intro.push(contactParagraph())

	const ctas = (blockValue.links || []).map((item) => toCta(item.link)).filter(Boolean)
	if (blockValue.useDefaults) {
		const cta = toCta(settings.projectCta.link, 'action')
		if (cta) ctas.unshift(cta)
	}

	return {
		_type: 'callout',
		_key: key(),
		intro,
		ctas,
	}
}

async function convertMediaText(blockValue) {
	return {
		_type: 'media-text',
		_key: key(),
		content: [
			...textBlock(blockValue.heading, 'h2'),
			...pt(blockValue.content),
		],
		image: await image(blockValue.image),
		ctas: (blockValue.links || []).map((item) => toCta(item.link)).filter(Boolean),
		tone: blockValue.tone || 'none',
	}
}

function convertProse(blockValue) {
	return {
		_type: 'prose',
		_key: key(),
		content: pt(blockValue.content),
	}
}

async function convertGallery(blockValue) {
	const images = await Promise.all(
		(blockValue.images || []).map((item) => image(item.image)),
	)
	const valid = images.filter(Boolean)
	const perRow = blockValue.layout === 'pairs' ? 2 : blockValue.layout === 'single' ? 1 : 3
	const rows = []
	for (let i = 0; i < valid.length; i += perRow) {
		rows.push({ _type: 'row', _key: key(), images: valid.slice(i, i + perRow) })
	}
	return {
		_type: 'image-gallery',
		_key: key(),
		rows,
		autoScroll: false,
	}
}

async function convertText(blockValue) {
	const columns = await Promise.all(
		(blockValue.columns || []).map(async (column) => ({
			_type: 'column',
			_key: key(),
			content: pt(column.content),
		})),
	)
	const images = await Promise.all(
		(blockValue.images || []).map((item) => image(item)),
	)
	return {
		_type: 'text-section',
		_key: key(),
		eyebrow: blockValue.label || undefined,
		intro: [
			...(blockValue.badge ? textBlock(blockValue.badge, 'h6') : []),
			...(blockValue.heading ? textBlock(blockValue.heading, 'h2') : []),
		],
		columns,
		images: images.filter(Boolean),
		ctas: (blockValue.links || []).map((item) => toCta(item.link)).filter(Boolean),
		layout:
			blockValue.layout === 'sideHeading' || blockValue.layout === 'sideLabel'
				? 'sideHeading'
				: 'stacked',
		tone:
			blockValue.tone === 'yellow' || !blockValue.tone
				? 'none'
				: blockValue.tone,
	}
}

function linkParagraph(payloadLink, label, meta) {
	const href = payloadLink?.url || payloadLink?.reference?.value?.path
	const children = [
		{ _type: 'span', _key: key(), text: label || payloadLink?.label || 'Link', marks: [] },
	]
	const markDefs = []
	if (href) {
		const def = { _key: key(), _type: 'link', href }
		markDefs.push(def)
		children[0].marks = [def._key]
	}
	if (meta) {
		children.push({
			_type: 'span',
			_key: key(),
			text: `\n${meta}`,
			marks: [],
		})
	}
	return block('normal', children, markDefs)
}

async function convertAccordion(blockValue) {
	const accordions = (blockValue.items || []).map((item, index) => {
		let content = item.content ? pt(item.content) : []
		if (!content.length && item.description) content = textBlock(item.description)
		if (item.type === 'link' && item.link) {
			content = [linkParagraph(item.link, item.title, item.meta)]
		} else if (item.meta && content.length) {
			content = [...textBlock(item.meta, 'h6'), ...content]
		}
		return {
			_type: 'accordion',
			_key: key(),
			summary: item.title || 'Details',
			content,
			open: Boolean(blockValue.openFirst && index === 0),
		}
	})

	return {
		_type: 'accordion-list',
		_key: key(),
		intro: [
			...(blockValue.heading ? textBlock(blockValue.heading, 'h2') : []),
			...(blockValue.intro ? textBlock(blockValue.intro) : []),
		],
		accordions,
		exclusive: false,
		enableSchema: Boolean(blockValue.structuredData),
		layout: 'vertical',
	}
}

function convertPricing(blockValue) {
	return {
		_type: 'pricing',
		_key: key(),
		intro: blockValue.heading ? textBlock(blockValue.heading, 'h2') : [],
		plans: (blockValue.plans || []).map((plan) => ({
			_type: 'plan',
			_key: key(),
			name: plan.name,
			label: plan.label || undefined,
			description: plan.description || undefined,
			priceMonthly: plan.priceMonthly || undefined,
			priceYearly: plan.priceYearly || undefined,
			features: [
				...(plan.included || []).map((item) => item.text),
				...(plan.excluded || []).map((item) => `Nicht enthalten: ${item.text}`),
			],
			ctas: [toCta(plan.link)].filter(Boolean),
			highlighted: false,
		})),
		note: pt(blockValue.note),
	}
}

async function convertContactPerson(blockValue) {
	const people = []
	for (const person of blockValue.people || []) {
		people.push({ _type: 'reference', _key: key(), _ref: await collectPerson(person) })
	}
	return {
		_type: 'contact-list',
		_key: key(),
		eyebrow: blockValue.heading || undefined,
		people,
	}
}

async function convertEventCard(blockValue) {
	return {
		_type: 'event-card',
		_key: key(),
		title: blockValue.heading || undefined,
		dates: blockValue.dates
			? blockValue.dates.split('\n').map((value) => value.trim()).filter(Boolean)
			: undefined,
		text: blockValue.text || undefined,
		highlight: blockValue.highlight || undefined,
		highlightText: blockValue.highlightText || undefined,
		image: await image(blockValue.image),
		ctas: [toCta(blockValue.link)].filter(Boolean),
	}
}

async function convertProjectIntro(blockValue) {
	return {
		_type: 'project-intro',
		_key: key(),
		label: blockValue.label || undefined,
		heading: blockValue.heading || undefined,
		content: pt(blockValue.content),
		imageOne: await image(blockValue.imageOne),
		imageTwo: await image(blockValue.imageTwo),
		imageThree: await image(blockValue.imageThree),
		tone: 'none',
	}
}

async function convertProjectReveal(blockValue) {
	return {
		_type: 'project-reveal',
		_key: key(),
		label: blockValue.label || undefined,
		labelCta:
			blockValue.enableLabelLink && blockValue.labelLink
				? toCta(blockValue.labelLink, 'link')
				: undefined,
		heading: blockValue.heading || undefined,
		contentOne: pt(blockValue.contentOne),
		contentTwo: pt(blockValue.contentTwo),
		imageOne: await image(blockValue.imageOne),
		imageTwo: await image(blockValue.imageTwo),
		imageThree: await image(blockValue.imageThree),
		tone: 'none',
	}
}

function convertFormBlock() {
	return {
		_type: 'form-module',
		_key: key(),
		form: { _type: 'reference', _ref: 'form-contact' },
	}
}

async function convertBlock(blockValue) {
	// Project layouts come from Payload without a `blockType`; they are galleries.
	if (!blockValue.blockType && Array.isArray(blockValue.images)) {
		return convertGallery(blockValue)
	}

	switch (blockValue.blockType) {
		case 'hero':
			return convertHero(blockValue)
		case 'statement':
			return convertStatement(blockValue)
		case 'collectionFeed':
			return convertCollectionFeed(blockValue)
		case 'featureGrid':
			return convertFeatureGrid(blockValue)
		case 'callToAction':
			return convertCallToAction(blockValue)
		case 'mediaText':
			return convertMediaText(blockValue)
		case 'prose':
			return convertProse(blockValue)
		case 'gallery':
			return convertGallery(blockValue)
		case 'text':
			return convertText(blockValue)
		case 'accordion':
			return convertAccordion(blockValue)
		case 'pricing':
			return convertPricing(blockValue)
		case 'contactPerson':
			return convertContactPerson(blockValue)
		case 'eventCard':
			return convertEventCard(blockValue)
		case 'projectIntro':
			return convertProjectIntro(blockValue)
		case 'projectReveal':
			return convertProjectReveal(blockValue)
		case 'formBlock':
			return convertFormBlock(blockValue)
		default:
			console.warn('Unmapped block:', blockValue.blockType)
			return undefined
	}
}

/* project call-to-action (rendered at the end of most pages) ----------------- */

function projectCtaModule() {
	return {
		_type: 'callout',
		_key: key(),
		tone: 'dark',
		intro: [
			...textBlock(settings.projectCta.heading, 'h2'),
			...pt(settings.projectCta.text),
			contactParagraph(),
		],
		ctas: [toCta(settings.projectCta.link, 'action')].filter(Boolean),
	}
}

/* documents ---------------------------------------------------------------- */

function metadata({ title, description, slug, image, noIndex }) {
	return {
		_type: 'metadata',
		title: title || undefined,
		description: description || undefined,
		slug: slug ? { _type: 'slug', current: slug } : undefined,
		image: image || undefined,
		noIndex: Boolean(noIndex),
	}
}

async function buildPages() {
	const docs = []
	for (const page of pages) {
		const slug = pageSlug(page)
		const modules = (
			await Promise.all((page.layout || []).map(convertBlock))
		).filter(Boolean)
		if (page.showProjectCta !== false) modules.push(projectCtaModule())
		docs.push({
			_id: pageId(page),
			_type: 'page',
			title: page.title,
			modules,
			metadata: metadata({
				title: page.meta?.title || page.title,
				description: page.meta?.description,
				slug,
				image: await image(page.meta?.image),
				noIndex: page.meta?.noindex,
			}),
		})
		console.log(`  page ${slug} (${modules.length} modules)`)
	}
	return docs
}

async function buildProjects() {
	const docs = []
	for (const project of projects) {
		const modules = (
			await Promise.all((project.layout || []).map(convertBlock))
		).filter(Boolean)
		modules.push(projectCtaModule())
		const tagsRefs = (project.tags || []).map((tag) => ({
			_type: 'reference',
			_key: key(),
			_ref: tagId(tag),
		}))
		docs.push({
			_id: projectId(project),
			_type: 'project',
			title: project.title,
			excerpt: project.excerpt,
			coverImage: await image(project.coverImage, project.title),
			modules,
			tags: tagsRefs,
			publishDate: project.publishedAt?.slice(0, 10),
			metadata: metadata({
				title: project.meta?.title || project.title,
				description: project.meta?.description || project.excerpt,
				slug: project.slug,
				image: await image(project.meta?.image),
				noIndex: project.meta?.noindex,
			}),
		})
		console.log(`  project ${project.slug} (${modules.length} modules)`)
	}
	return docs
}

async function buildPosts() {
	const docs = []
	for (const post of posts) {
		const category = categories.find((item) => item.id === post.category?.id)
		if (!category) {
			console.warn(`  ! post without known category: ${post.slug}`)
			continue
		}
		docs.push({
			_id: postId(post),
			_type: 'blog.post',
			title: post.title,
			content: pt(post.content),
			publishDate: post.publishedAt?.slice(0, 10),
			category: { _type: 'reference', _ref: categoryId(category) },
			metadata: metadata({
				title: post.meta?.title || post.title,
				description: post.meta?.description || post.excerpt,
				slug: post.slug,
				image: await image(post.meta?.image || post.heroImage),
				noIndex: post.meta?.noindex,
			}),
		})
	}
	console.log(`  ${docs.length} posts`)
	return docs
}

async function buildCustomers() {
	const docs = []
	for (const customer of customers) {
		docs.push({
			_id: `customer-${slugify(customer.name)}`,
			_type: 'customer',
			name: customer.name,
			logo: await image(customer.logo, customer.name),
			url: customer.website || undefined,
			featured: Boolean(customer.featured),
		})
	}
	console.log(`  ${docs.length} customers`)
	return docs
}

/* navigation + site -------------------------------------------------------- */

function navLink(payloadLink, labelOverride) {
	const link = toLink(payloadLink, labelOverride)
	if (!link) return undefined
	return { _key: key(), _type: 'link', ...link }
}

function navItems(list, labelKey = 'label') {
	return list
		.map((entry) => navLink(entry.link, entry.link?.[labelKey]))
		.filter(Boolean)
}

const headerNav = {
	_id: 'navigation-header',
	_type: 'navigation',
	title: 'Header',
	items: navItems(header.mainNav || []).map((item) =>
		item.internal?._ref === 'page-strategie-beratung'
			? { ...item, label: 'Beratung & Konzeption' }
			: item,
	),
}

const menuNav = {
	_id: 'navigation-menu',
	_type: 'navigation',
	title: 'Menu',
	items: navItems(header.menuNav || []),
}

const footerNav = {
	_id: 'navigation-footer',
	_type: 'navigation',
	title: 'Footer',
	items: navItems(footer.footerNav || []),
}

const bottomNav = {
	_id: 'navigation-bottom',
	_type: 'navigation',
	title: 'Legal',
	items: navItems(footer.legalLinks || []),
}

const socialNav = {
	_id: 'navigation-social',
	_type: 'navigation',
	title: 'Social',
	items: navItems(footer.socialLinks || []),
}

/* main --------------------------------------------------------------------- */

async function main() {
	console.log('Uploading brand logo…')
	const logo = await localImage(
		path.join(ROOT, 'public', 'assets', 'logo-black-web.png'),
		'logo-black-web.png',
		'Achtender',
	)

	console.log('Building pages…')
	const pageDocs = await buildPages()

	console.log('Building projects…')
	const projectDocs = await buildProjects()

	console.log('Building posts…')
	const postDocs = await buildPosts()

	console.log('Building customers…')
	const customerDocs = await buildCustomers()

	const categoryDocs = categories.map((category) => ({
		_id: categoryId(category),
		_type: 'blog.category',
		title: category.title,
		slug: { _type: 'slug', current: category.slug },
	}))

	const tagDocs = tags.map((tag) => ({
		_id: tagId(tag),
		_type: 'project.tag',
		title: tag.title,
		slug: { _type: 'slug', current: tag.slug },
	}))

	const personDocs = [...persons.values()]

	const formDocs = [
		{ _id: 'form-contact', _type: 'form', identifier: 'contact', endpoint: '' },
	]

	const siteDoc = {
		_id: 'site',
		_type: 'site',
		title: 'Achtender',
		logo: { _type: 'logo', title: 'Achtender', image: { default: logo } },
		header: { _type: 'reference', _ref: headerNav._id },
		menu: { _type: 'reference', _ref: menuNav._id },
		footer: { _type: 'reference', _ref: footerNav._id },
		bottom: { _type: 'reference', _ref: bottomNav._id },
		social: { _type: 'reference', _ref: socialNav._id },
		ctas: [
			{
				_type: 'cta',
				_key: key(),
				theme: 'action',
				link:
					toLink(header.cta, 'Projekt starten') ??
					toLink({ url: '/projekt-starten' }, 'Projekt starten'),
			},
		],
		copyright: textBlock(`© ${new Date().getFullYear()} Achtender GmbH`),
		email: settings.email,
		phone: settings.phone,
		address: [settings.companyName, settings.street, `${settings.postalCode} ${settings.city}`]
			.filter(Boolean)
			.join('\n'),
	}

	const globalModuleDoc = {
		_id: 'global-module-aktuelles',
		_type: 'global-module',
		identifier: 'Aktuelles post template',
		path: 'aktuelles/',
		before: [{ _type: 'blog-post-content', _key: key() }],
		after: [projectCtaModule()],
	}

	const allDocs = [
		...pageDocs,
		...projectDocs,
		...postDocs,
		...customerDocs,
		...categoryDocs,
		...tagDocs,
		...personDocs,
		...formDocs,
		headerNav,
		menuNav,
		footerNav,
		bottomNav,
		socialNav,
		siteDoc,
		globalModuleDoc,
	]

	console.log(`\nClearing old content documents…`)
	const types = [
		'page',
		'blog.post',
		'blog.category',
		'navigation',
		'site',
		'project',
		'customer',
		'project.tag',
		'person',
		'form',
		'logo',
		'announcement',
		'global-module',
		'seed.probe',
	]
	await client.delete({ query: `*[_type in $types]`, params: { types } })

	console.log(`Writing ${allDocs.length} documents…`)

	// Sanity rejects strong references to documents that do not exist yet. Create
	// every document as an empty shell first so cross-document links resolve, then
	// fill them in.
	const shells = client.transaction()
	for (const doc of allDocs) {
		shells.createIfNotExists({ _id: doc._id, _type: doc._type })
	}
	await shells.commit()

	const chunkSize = 25
	for (let i = 0; i < allDocs.length; i += chunkSize) {
		const chunk = allDocs.slice(i, i + chunkSize)
		const transaction = client.transaction()
		for (const doc of chunk) transaction.createOrReplace(doc)
		await transaction.commit()
		console.log(`  ${Math.min(i + chunkSize, allDocs.length)}/${allDocs.length}`)
	}

	console.log('\nDone.')
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
