/**
 * Seeds the Sanity dataset with the Achtender content exported from the
 * Payload prototype (scripts/.data/*.json, written by scripts/dump-payload.mjs;
 * forms.json from /api/forms).
 *
 * - Uploads every referenced Payload image to Sanity (cached in scripts/.cache/assets.json)
 * - Converts Payload Lexical rich text to Portable Text
 * - Maps every Payload block 1:1 to the Sanity module with the same fields
 * - Applies text corrections from the live site (TEXT_OVERRIDES)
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

const read = (name) =>
	JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8').replace(/^﻿/, ''))
const pages = read('pages.json')
const projects = read('projects.json')
const posts = read('posts.json')
const categories = read('categories.json')
const customers = read('customers.json')
const tags = read('tags.json')
const forms = read('forms.json')
const header = read('global-header.json')
const footer = read('global-footer.json')
const settings = read('global-settings.json')

/* -------------------------------------------------------------------------- */
/* text corrections from the live site (achtender.com is the text reference)   */
/* -------------------------------------------------------------------------- */

/** Replacements inside any text. */
const TEXT_OVERRIDES = [
	// Home hero: the Payload source still contains a placeholder.
	['kreativ, test', 'kreativ,'],
]

/** Whole values (labels, headings) that read differently on the live site. */
const EXACT_OVERRIDES = {
	'Alle Projekte ansehen': 'Mehr',
	'Alle Kunden ansehen': 'Mehr',
}

/** Whole values that differ on one page only, keyed by Payload path. */
const PAGE_OVERRIDES = {
	'/': {
		'Unsere Leistungen': 'Dabei helfen wir',
		'Strategie & Beratung': 'Strategische Beratung & Konzeption',
		'Werbeagentur entdecken': 'Zur Werbeagentur',
		'Digitale Lösungen entdecken': 'Zu den digitalen Lösungen',
		'Beratung entdecken': 'Zur strategischen Beratung',
		'Linsen mit Spätzle – einfach gut!': 'Linsen mit Spätzle, oifach guad!',
	},
}

/** Header link labels that differ on the live site, keyed by target path. */
const HEADER_LABELS = {
	'/strategie-beratung': 'Beratung & Konzeption',
}

/** Archive headings that differ on the live site (null: use the category title). */
const ARCHIVE_TITLES = {
	news: null,
}

/** Label of the link at the bottom of the menu on the live site. */
const MENU_CTA_LABEL = 'Projekt starten'

/** Overrides of the page that is being converted. */
let pageOverrides = {}

const fixText = (text) => {
	if (typeof text !== 'string') return text
	const trimmed = text.trim()
	if (pageOverrides[trimmed]) return pageOverrides[trimmed]
	if (EXACT_OVERRIDES[trimmed]) return EXACT_OVERRIDES[trimmed]
	return TEXT_OVERRIDES.reduce((value, [from, to]) => value.replaceAll(from, to), text)
}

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

/** Drops undefined, null, empty strings and empty arrays. */
const clean = (object) =>
	Object.fromEntries(
		Object.entries(object).filter(
			([, value]) =>
				value !== undefined &&
				value !== null &&
				value !== '' &&
				!(Array.isArray(value) && value.length === 0),
		),
	)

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

function persistCache() {
	fs.writeFileSync(CACHE_FILE, JSON.stringify(assetCache, null, 2))
}

async function uploadImage(source) {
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
		persistCache()
		return asset._id
	})
}

/** Payload media → Sanity image (with focal point as hotspot). */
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
	if (typeof source.focalX === 'number' && typeof source.focalY === 'number') {
		value.hotspot = {
			_type: 'sanity.imageHotspot',
			x: source.focalX / 100,
			y: source.focalY / 100,
			width: 1,
			height: 1,
		}
	}
	const alt = altOverride ?? source.alt
	if (alt) value.alt = alt
	return value
}

/** Image field (no `_key`, it is not an array member). */
async function imageField(payloadImage, altOverride) {
	const value = await image(payloadImage, altOverride)
	if (!value) return undefined
	const { _key, ...rest } = value
	return rest
}

/* document ids ------------------------------------------------------------- */

const pageId = (page) => `page-${pageSlug(page).replaceAll('/', '__')}`
const postId = (post) => `post-${post.slug}`
const projectId = (project) => `project-${project.slug}`
const categoryId = (category) => `category-${category.slug}`
const tagId = (tag) => `tag-${tag.slug}`
const customerId = (customer) => `customer-${slugify(customer.name)}`
const formId = (form) => `form-${slugify(form.title)}`

const PAGE_BY_ID = new Map(pages.map((page) => [page.id, pageId(page)]))
const POST_BY_ID = new Map(posts.map((post) => [post.id, postId(post)]))
const PROJECT_BY_ID = new Map(projects.map((project) => [project.id, projectId(project)]))
const CATEGORY_BY_ID = new Map(categories.map((category) => [category.id, categoryId(category)]))
const CUSTOMER_BY_ID = new Map(customers.map((customer) => [customer.id, customerId(customer)]))
const FORM_BY_ID = new Map(forms.map((form) => [form.id, formId(form)]))

/** Paths in Sanity differ for posts in the Linsen category (now below /aktuelles). */
const postPathOf = (post) =>
	`/aktuelles/${post.category?.slug ?? 'blog'}/${post.slug}`

const PATH_TO_DOC = new Map()
for (const page of pages) PATH_TO_DOC.set(normPath(page.path), pageId(page))
for (const post of posts) {
	PATH_TO_DOC.set(normPath(post.path), postId(post))
	PATH_TO_DOC.set(normPath(postPathOf(post)), postId(post))
}
for (const project of projects) PATH_TO_DOC.set(normPath(project.path), projectId(project))

/** Maps a Payload path to the Sanity path (posts moved below /aktuelles). */
function sanityPath(url) {
	const [pathname, rest = ''] = url.split(/(?=[?#])/)
	const target = PATH_TO_DOC.get(normPath(pathname))
	if (target?.startsWith('post-')) {
		const post = posts.find((item) => postId(item) === target)
		if (post) return `${postPathOf(post)}/${rest}`
	}
	return url
}

const refsOf = (items, map) =>
	(items ?? [])
		.map((item) => map.get(typeof item === 'object' ? item?.id : item))
		.filter(Boolean)
		.map((ref) => ({ _type: 'reference', _key: key(), _ref: ref }))

/* links -------------------------------------------------------------------- */

function linkFromPath(url, label, newTab) {
	if (!url) return undefined
	if (/^(https?:|mailto:|tel:)/.test(url)) {
		return clean({ _type: 'link', type: 'external', label, external: url, newTab })
	}
	const [beforeHash, hash] = url.split('#')
	const [pathname, query] = beforeHash.split('?')
	const target = PATH_TO_DOC.get(normPath(pathname))
	if (target) {
		return clean({
			_type: 'link',
			type: 'internal',
			label,
			internal: { _type: 'reference', _ref: target },
			params: hash ? `#${hash}` : query ? `?${query}` : undefined,
			newTab,
		})
	}
	return clean({ _type: 'link', type: 'external', label, external: url, newTab })
}

/** Payload `link` field → Sanity `link` object. */
function toLink(payloadLink, labelOverride) {
	if (!payloadLink) return undefined
	const label = fixText(labelOverride ?? payloadLink.label ?? undefined)
	const newTab = payloadLink.newTab || undefined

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
			return clean({
				_type: 'link',
				type: 'internal',
				label,
				internal: { _type: 'reference', _ref: target },
				newTab,
			})
		}
		if (value.path) return linkFromPath(value.path, label ?? value.title, newTab)
		return undefined
	}

	if (payloadLink.type === 'file' && payloadLink.file?.url) {
		return linkFromPath(
			payloadLink.file.url.startsWith('http') ? payloadLink.file.url : BASE + payloadLink.file.url,
			label,
			newTab,
		)
	}

	const url = payloadLink.url || payloadLink.reference?.value?.path
	if (!url) return undefined
	return linkFromPath(url, label, newTab)
}

/** Array member variant of `toLink`. */
const toLinkItem = (payloadLink, labelOverride) => {
	const link = toLink(payloadLink, labelOverride)
	return link ? { ...link, _key: key() } : undefined
}

/** Payload `linkArray` → array of Sanity links. */
const toLinks = (rows) =>
	(rows ?? []).map((row) => toLinkItem(row.link)).filter(Boolean)

/* portable text ------------------------------------------------------------ */

const marksFromFormat = (format = 0) => {
	const marks = []
	if (format & 1) marks.push('strong')
	if (format & 2) marks.push('em')
	return marks
}

function inlineNodes(children = [], markDefs = []) {
	const spans = []
	for (const node of children) {
		if (node.type === 'text') {
			if (!node.text) continue
			spans.push({
				_type: 'span',
				_key: key(),
				text: fixText(node.text),
				marks: marksFromFormat(node.format || 0),
			})
		} else if (node.type === 'linebreak') {
			spans.push({ _type: 'span', _key: key(), text: '\n', marks: [] })
		} else if (node.type === 'link' || node.type === 'autolink') {
			const raw = node.fields?.url || node.fields?.doc?.value?.path
			const inner = inlineNodes(node.children, markDefs).spans
			if (raw) {
				const def = clean({
					_key: key(),
					_type: 'link',
					href: sanityPath(raw),
					blank: node.fields?.newTab || undefined,
				})
				markDefs.push(def)
				spans.push(...inner.map((span) => ({ ...span, marks: [...span.marks, def._key] })))
			} else {
				spans.push(...inner)
			}
		} else if (node.children) {
			spans.push(...inlineNodes(node.children, markDefs).spans)
		}
	}
	return { spans, markDefs }
}

function block(style, children, markDefs = []) {
	return { _type: 'block', _key: key(), style, markDefs, children }
}

/** Lexical → Portable Text (paragraphs, headings, quotes, lists). */
function pt(lexical) {
	const root = lexical?.root
	if (!root?.children?.length) return []

	const blocks = []
	const pushList = (node, level = 1) => {
		const listItem = node.listType === 'number' || node.tag === 'ol' ? 'number' : 'bullet'
		for (const item of node.children || []) {
			const nested = (item.children || []).filter((child) => child.type === 'list')
			const inline = (item.children || []).filter((child) => child.type !== 'list')
			const markDefs = []
			const { spans } = inlineNodes(inline, markDefs)
			if (spans.length) blocks.push({ ...block('normal', spans, markDefs), listItem, level })
			for (const list of nested) pushList(list, level + 1)
		}
	}

	for (const node of root.children) {
		const markDefs = []
		if (node.type === 'paragraph') {
			const { spans } = inlineNodes(node.children, markDefs)
			if (spans.length) blocks.push(block('normal', spans, markDefs))
		} else if (node.type === 'heading') {
			const { spans } = inlineNodes(node.children, markDefs)
			const style = ['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h4'
			if (spans.length) blocks.push(block(style, spans, markDefs))
		} else if (node.type === 'quote') {
			const { spans } = inlineNodes(node.children, markDefs)
			if (spans.length) blocks.push(block('blockquote', spans, markDefs))
		} else if (node.type === 'list') {
			pushList(node)
		}
	}
	return blocks
}

/** Headline Lexical → one block per line (bold/italic kept). */
function headline(lexical) {
	const root = lexical?.root
	if (!root?.children?.length) return []
	return root.children
		.filter((node) => node.type === 'paragraph')
		.map((node) => inlineNodes(node.children).spans)
		.filter((spans) => spans.length)
		.map((spans) => block('normal', spans))
}

function textBlocks(text) {
	if (!text) return []
	return [block('normal', [{ _type: 'span', _key: key(), text: fixText(text), marks: [] }])]
}

/* block converters --------------------------------------------------------- */

const attributes = (blockValue) =>
	blockValue.anchor ? { _type: 'module-attributes', uid: blockValue.anchor } : undefined

const base = (type, blockValue) =>
	clean({ _type: type, _key: key(), attributes: attributes(blockValue) })

async function convertHero(b) {
	return clean({
		...base('hero', b),
		variant: b.variant || 'display',
		title: headline(b.title),
		tagline: fixText(b.tagline),
		textColumns: (b.textColumns || []).map((column) => ({
			_type: 'column',
			_key: key(),
			text: fixText(column.text),
		})),
		aside: pt(b.aside),
		showProjectBadge: b.showProjectBadge !== false,
		background: b.background || 'none',
	})
}

const convertStatement = (b) =>
	clean({ ...base('statement', b), text: fixText(b.text), link: toLink(b.link) })

async function convertText(b) {
	return clean({
		...base('text-block', b),
		layout: b.layout || 'sideHeading',
		label: fixText(b.label),
		heading: fixText(b.heading),
		badge: fixText(b.badge),
		columns: (b.columns || []).map((column) =>
			clean({
				_type: 'column',
				_key: key(),
				content: pt(column.content),
				links: toLinks(column.links),
			}),
		),
		links: toLinks(b.links),
		images: (await Promise.all((b.images || []).map((item) => image(item)))).filter(Boolean),
		tone: b.tone === 'yellow' ? 'none' : b.tone || 'none',
	})
}

async function convertGallery(b) {
	return clean({
		...base('gallery', b),
		layout: b.layout || 'pairs',
		label: fixText(b.label),
		labelLink: b.label ? toLink(b.labelLink) : undefined,
		images: (
			await Promise.all((b.images || []).map((item) => image(item.image)))
		).filter(Boolean),
	})
}

async function convertFeatureGrid(b) {
	return clean({
		...base('feature-grid', b),
		heading: fixText(b.heading),
		intro: fixText(b.intro),
		style: b.style || 'plain',
		columns: b.columns === '2' ? '2' : '3',
		items: await Promise.all(
			(b.items || []).map(async (item) =>
				clean({
					_type: 'item',
					_key: key(),
					title: fixText(item.title),
					badge: fixText(item.badge),
					image: await imageField(item.image),
					text: fixText(item.text),
					link: item.enableLink ? toLink(item.link) : undefined,
				}),
			),
		),
		tone: b.tone || 'none',
	})
}

async function convertShowcaseCards(b) {
	return clean({
		...base('showcase-cards', b),
		heading: fixText(b.heading),
		intro: fixText(b.intro),
		items: await Promise.all(
			(b.items || []).map(async (item) =>
				clean({
					_type: 'item',
					_key: key(),
					visual: await imageField(item.visual),
					title: fixText(item.title),
					text: fixText(item.text),
					link: item.enableLink ? toLink(item.link) : undefined,
				}),
			),
		),
		panelTone: b.panelTone || 'muted',
		tone: b.tone || 'none',
	})
}

async function convertMediaText(b) {
	return clean({
		...base('media-text', b),
		heading: fixText(b.heading),
		content: pt(b.content),
		links: toLinks(b.links),
		image: await imageField(b.image),
		imagePosition: b.imagePosition || 'end',
		tone: b.tone || 'none',
	})
}

function convertCollectionFeed(b) {
	const selection = b.populateBy === 'selection'
	return clean({
		...base('collection-feed', b),
		source: b.source || 'projects',
		populateBy: b.populateBy || 'latest',
		categories: b.source === 'posts' && !selection ? refsOf(b.categories, CATEGORY_BY_ID) : [],
		selectedProjects: selection ? refsOf(b.selectedProjects, PROJECT_BY_ID) : [],
		selectedPosts: selection ? refsOf(b.selectedPosts, POST_BY_ID) : [],
		selectedCustomers: selection ? refsOf(b.selectedCustomers, CUSTOMER_BY_ID) : [],
		limit: selection ? undefined : b.limit || undefined,
		headingStyle: b.headingStyle || 'label',
		heading: b.headingStyle === 'none' ? undefined : fixText(b.heading),
		link: b.enableLink ? toLink(b.link) : undefined,
		layout: b.source === 'posts' ? b.layout || 'grid' : undefined,
		imageAspect: b.source === 'posts' ? b.imageAspect || 'video' : undefined,
		shuffle: b.source !== 'posts' ? Boolean(b.shuffle) : undefined,
		tone: b.tone || 'none',
	})
}

function convertCallToAction(b) {
	const useDefaults = b.useDefaults !== false
	return clean({
		...base('call-to-action', b),
		tone: b.tone || 'dark',
		useDefaults,
		heading: useDefaults ? undefined : fixText(b.heading),
		text: useDefaults ? undefined : pt(b.text),
		links: useDefaults ? undefined : toLinks(b.links),
		showContact: b.showContact !== false,
	})
}

function convertAccordion(b) {
	return clean({
		...base('accordion', b),
		heading: fixText(b.heading),
		intro: fixText(b.intro),
		items: (b.items || []).map((item) =>
			item.type === 'link'
				? clean({
						_type: 'item',
						_key: key(),
						type: 'link',
						title: fixText(item.title),
						meta: fixText(item.meta),
						description: fixText(item.description),
						link: toLink(item.link, item.title),
					})
				: clean({
						_type: 'item',
						_key: key(),
						type: 'text',
						title: fixText(item.title),
						meta: fixText(item.meta),
						content: pt(item.content),
						links: toLinks(item.links),
					}),
		),
		openFirst: Boolean(b.openFirst),
		structuredData: Boolean(b.structuredData),
		tone: b.tone || 'none',
	})
}

function convertFormBlock(b) {
	const formRef = FORM_BY_ID.get(typeof b.form === 'object' ? b.form?.id : b.form)
	return clean({
		...base('form-block', b),
		form: formRef ? { _type: 'reference', _ref: formRef } : undefined,
		heading: fixText(b.heading),
		intro: pt(b.intro),
		appearance: b.appearance || 'plain',
	})
}

const convertProse = (b) => clean({ ...base('prose', b), content: pt(b.content) })

function convertPricing(b) {
	return clean({
		...base('pricing', b),
		heading: fixText(b.heading),
		plans: (b.plans || []).map((plan) =>
			clean({
				_type: 'plan',
				_key: key(),
				name: fixText(plan.name),
				label: fixText(plan.label),
				description: fixText(plan.description),
				priceMonthly: plan.priceMonthly,
				priceYearly: plan.priceYearly,
				included: (plan.included || []).map((item) => fixText(item.text)),
				excluded: (plan.excluded || []).map((item) => fixText(item.text)),
				link: toLink(plan.link),
			}),
		),
		note: pt(b.note),
	})
}

async function convertContactPerson(b) {
	return clean({
		...base('contact-person', b),
		heading: fixText(b.heading),
		people: await Promise.all(
			(b.people || []).map(async (person) =>
				clean({
					_type: 'person',
					_key: key(),
					name: person.name,
					role: fixText(person.role),
					image: await imageField(person.image, person.name),
					phone: person.phone,
					email: person.email,
				}),
			),
		),
	})
}

async function convertEventCard(b) {
	return clean({
		...base('event-card', b),
		heading: fixText(b.heading),
		dates: fixText(b.dates),
		text: fixText(b.text),
		highlight: b.highlight,
		highlightText: fixText(b.highlightText),
		link: toLink(b.link),
		image: await imageField(b.image),
	})
}

async function convertProjectIntro(b) {
	return clean({
		...base('project-intro', b),
		label: fixText(b.label),
		imageOne: await imageField(b.imageOne),
		heading: fixText(b.heading),
		content: pt(b.content),
		imageTwo: await imageField(b.imageTwo),
		imageThree: await imageField(b.imageThree),
	})
}

async function convertProjectReveal(b) {
	return clean({
		...base('project-reveal', b),
		label: fixText(b.label),
		labelLink: b.enableLabelLink ? toLink(b.labelLink) : undefined,
		imageOne: await imageField(b.imageOne),
		heading: fixText(b.heading),
		contentOne: pt(b.contentOne),
		contentTwo: pt(b.contentTwo),
		imageTwo: await imageField(b.imageTwo),
		imageThree: await imageField(b.imageThree),
	})
}

function convertLinkList(b) {
	return clean({
		...base('link-list', b),
		layout: b.layout || 'grid',
		heading: fixText(b.heading),
		intro: fixText(b.intro),
		links: toLinks(b.links),
		tone: b.tone || 'none',
	})
}

const CONVERTERS = {
	hero: convertHero,
	statement: convertStatement,
	text: convertText,
	gallery: convertGallery,
	featureGrid: convertFeatureGrid,
	showcaseCards: convertShowcaseCards,
	mediaText: convertMediaText,
	collectionFeed: convertCollectionFeed,
	callToAction: convertCallToAction,
	accordion: convertAccordion,
	formBlock: convertFormBlock,
	prose: convertProse,
	pricing: convertPricing,
	contactPerson: convertContactPerson,
	eventCard: convertEventCard,
	projectIntro: convertProjectIntro,
	projectReveal: convertProjectReveal,
	linkList: convertLinkList,
}

async function convertBlock(blockValue) {
	// Project layouts may come without a `blockType`; they are galleries.
	if (!blockValue.blockType && Array.isArray(blockValue.images)) {
		return convertGallery(blockValue)
	}
	const converter = CONVERTERS[blockValue.blockType]
	if (!converter) {
		console.warn('  ! unmapped block:', blockValue.blockType)
		return undefined
	}
	return converter(blockValue)
}

const convertLayout = async (layout) =>
	(await Promise.all((layout || []).map(convertBlock))).filter(Boolean)

/* documents ---------------------------------------------------------------- */

async function metadata({ title, description, slug, image: metaImage, noIndex }) {
	return clean({
		_type: 'metadata',
		title: fixText(title),
		description: fixText(description),
		slug: slug ? { _type: 'slug', current: slug } : undefined,
		image: await imageField(metaImage),
		noIndex: Boolean(noIndex),
	})
}

async function buildPages() {
	const docs = []
	for (const page of pages) {
		const slug = pageSlug(page)
		pageOverrides = PAGE_OVERRIDES[page.path] ?? {}
		const modules = await convertLayout(page.layout)
		pageOverrides = {}
		docs.push({
			_id: pageId(page),
			_type: 'page',
			title: fixText(page.title),
			modules,
			showProjectCta: page.showProjectCta !== false,
			metadata: await metadata({
				title: page.meta?.title || page.title,
				description: page.meta?.description,
				slug,
				image: page.meta?.image,
				noIndex: page.meta?.noindex,
			}),
		})
		console.log(`  page ${slug} (${modules.length} modules)`)
	}
	return docs
}

async function buildProjects() {
	const docs = []
	for (const [index, project] of projects.entries()) {
		const modules = await convertLayout(project.layout)
		docs.push(
			clean({
				_id: projectId(project),
				_type: 'project',
				title: fixText(project.title),
				excerpt: fixText(project.excerpt),
				coverImage: await imageField(project.coverImage, project.title),
				modules,
				tags: refsOf(project.tags, new Map(tags.map((tag) => [tag.id, tagId(tag)]))),
				order: index + 1,
				publishDate: project.publishedAt?.slice(0, 10),
				metadata: await metadata({
					title: project.meta?.title || project.title,
					description: project.meta?.description || project.excerpt,
					slug: project.slug,
					image: project.meta?.image,
					noIndex: project.meta?.noindex,
				}),
			}),
		)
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
		docs.push(
			clean({
				_id: postId(post),
				_type: 'blog.post',
				title: fixText(post.title),
				heroImage: await imageField(post.heroImage),
				headerImage: await imageField(post.headerImage),
				excerpt: fixText(post.excerpt),
				content: pt(post.content),
				publishDate: post.publishedAt?.slice(0, 10),
				category: { _type: 'reference', _ref: categoryId(category) },
				metadata: await metadata({
					title: post.meta?.title || post.title,
					description: post.meta?.description || post.excerpt,
					slug: post.slug,
					image: post.meta?.image,
					noIndex: post.meta?.noindex,
				}),
			}),
		)
	}
	console.log(`  ${docs.length} posts`)
	return docs
}

async function buildCustomers() {
	const docs = []
	for (const [index, customer] of customers.entries()) {
		docs.push(
			clean({
				_id: customerId(customer),
				_type: 'customer',
				name: customer.name,
				location: customer.location,
				logo: await imageField(customer.logo, customer.name),
				url: customer.website,
				featured: Boolean(customer.featured),
				order: index + 1,
			}),
		)
	}
	console.log(`  ${docs.length} customers`)
	return docs
}

function buildForms() {
	return forms.map((form) =>
		clean({
			_id: formId(form),
			_type: 'form',
			title: form.title,
			submitButtonLabel: form.submitButtonLabel,
			confirmationMessage: pt(form.confirmationMessage),
			fields: (form.fields || []).map((field) =>
				clean({
					_type: 'formField',
					_key: key(),
					kind: field.blockType,
					name: field.name,
					label: fixText(field.label),
					placeholder: field.placeholder,
					defaultValue:
						field.defaultValue === undefined || field.defaultValue === null
							? undefined
							: String(field.defaultValue),
					required: field.required || undefined,
					width: field.width || undefined,
					options: (field.options || []).map((option) =>
						clean({
							_type: 'option',
							_key: key(),
							label: fixText(option.label),
							value: option.value,
						}),
					),
					message: pt(field.message),
				}),
			),
		}),
	)
}

/* navigation + site -------------------------------------------------------- */

function navItems(rows, labels = {}) {
	return (rows || [])
		.map((row) => {
			const target = row.link?.reference?.value?.path ?? row.link?.url
			const label = target ? labels[normPath(target)] : undefined
			return toLinkItem(row.link, label)
		})
		.filter(Boolean)
}

const navigation = (id, title, items) => ({ _id: id, _type: 'navigation', title, items })

const headerNav = navigation('navigation-header', 'Hauptnavigation', navItems(header.mainNav, HEADER_LABELS))
const menuNav = navigation('navigation-menu', 'Menü', navItems(header.menuNav))
const footerNav = navigation('navigation-footer', 'Fußbereich', navItems(footer.footerNav))
const bottomNav = navigation('navigation-bottom', 'Rechtliches', navItems(footer.legalLinks))
const socialNav = navigation('navigation-social', 'Social Media', navItems(footer.socialLinks))

/* main --------------------------------------------------------------------- */

async function main() {
	console.log('Building pages…')
	const pageDocs = await buildPages()

	console.log('Building projects…')
	const projectDocs = await buildProjects()

	console.log('Building posts…')
	const postDocs = await buildPosts()

	console.log('Building customers…')
	const customerDocs = await buildCustomers()

	// `/aktuelles/` is a page; only categories with posts become archives.
	const categoryDocs = categories
		.filter((category) => posts.some((post) => post.category?.id === category.id))
		.map((category) =>
			clean({
				_id: categoryId(category),
				_type: 'blog.category',
				title: category.title,
				slug: { _type: 'slug', current: category.slug },
				archiveTitle:
					category.slug in ARCHIVE_TITLES
						? ARCHIVE_TITLES[category.slug]
						: category.archiveTitle,
				description: category.description,
			}),
		)

	const tagDocs = tags.map((tag) => ({
		_id: tagId(tag),
		_type: 'project.tag',
		title: tag.title,
		slug: { _type: 'slug', current: tag.slug },
	}))

	const formDocs = buildForms()
	const newsletterFormId = FORM_BY_ID.get(
		typeof footer.newsletterForm === 'object' ? footer.newsletterForm?.id : footer.newsletterForm,
	)

	const siteDoc = clean({
		_id: 'site',
		_type: 'site',
		title: 'Achtender',
		companyName: settings.companyName,
		street: settings.street,
		postalCode: settings.postalCode,
		city: settings.city,
		phone: settings.phone,
		email: settings.email,
		header: { _type: 'reference', _ref: headerNav._id },
		menu: { _type: 'reference', _ref: menuNav._id },
		menuCta: toLink(header.cta, MENU_CTA_LABEL),
		footer: { _type: 'reference', _ref: footerNav._id },
		bottom: { _type: 'reference', _ref: bottomNav._id },
		social: { _type: 'reference', _ref: socialNav._id },
		newsletterForm: newsletterFormId
			? { _type: 'reference', _ref: newsletterFormId }
			: undefined,
		projectCta: clean({
			heading: fixText(settings.projectCta?.heading),
			text: pt(settings.projectCta?.text),
			link: toLink(settings.projectCta?.link),
		}),
		projectBadgeLink: toLink(settings.projectBadgeLink),
	})

	const allDocs = [
		...pageDocs,
		...projectDocs,
		...postDocs,
		...customerDocs,
		...categoryDocs,
		...tagDocs,
		...formDocs,
		headerNav,
		menuNav,
		footerNav,
		bottomNav,
		socialNav,
		siteDoc,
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
		'quote',
		'global-module',
		'seed.probe',
	]
	await client.delete({ query: `*[_type in $types]`, params: { types } })

	console.log(`Writing ${allDocs.length} documents…`)

	// Sanity rejects strong references to documents that do not exist yet. Create
	// every document as an empty shell first so cross-document links resolve, then
	// fill them in.
	const shells = client.transaction()
	for (const doc of allDocs) shells.createIfNotExists({ _id: doc._id, _type: doc._type })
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
