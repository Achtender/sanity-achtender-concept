import pkg from '@@/package.json'
import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { ROUTES } from '@/lib/env'
import { resolveOgImage } from '@/lib/og'
import { pagePath } from '@/lib/paths'
import ModulesResolver from '@/modules'
import {
	sanityFetch,
	sanityFetchMetadata,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {
	getSite,
	GLOBAL_MODULE_EXCLUDE_QUERY,
	GLOBAL_MODULE_PATH_QUERY,
	MODULES_QUERY,
} from '@/sanity/lib/queries'
import type {
	PAGE_METADATA_QUERY_RESULT,
	PAGE_QUERY_RESULT,
} from '@/sanity/types'
import { Breadcrumbs, type BreadcrumbItem } from '@/ui/breadcrumbs'
import { FooterCta } from '@/ui/layout/footer-cta'

/** Renders the page document with the given slug. */
export async function CachedPage({
	slug,
	perspective,
	stega,
}: { slug?: string[] } & DynamicFetchOptions) {
	'use cache'
	const [page, site] = await Promise.all([
		getPage({ slug, perspective, stega }),
		getSite({ perspective, stega }),
	])

	if (!site) {
		throw new Error(
			`Site settings not found. Create and publish the Site document: ${studioUrl('structure/site')}`,
		)
	}

	if (!page) {
		if (!slug?.length) {
			throw new Error(
				`Homepage not found. Create and publish a Page with the slug "index": ${studioUrl('intent/create/type=page/')}`,
			)
		}
		notFound()
	}

	const breadcrumbs = pageBreadcrumbs(page)
	const firstIsHero = page.modules?.[0]?._type === 'hero'

	return (
		<>
			<article>
				{!firstIsHero && breadcrumbs.length ? (
					<div className="wp-section pb-0">
						<div className="wp-row">
							<Breadcrumbs items={breadcrumbs} />
						</div>
					</div>
				) : null}
				<ModulesResolver
					modules={page.modules}
					breadcrumbs={breadcrumbs}
					perspective={perspective}
					stega={stega}
				/>
			</article>
			{page.showProjectCta !== false ? (
				<FooterCta perspective={perspective} stega={stega} />
			) : null}
		</>
	)
}

/** "Home / Parent / Page", from the pages along the slug. */
function pageBreadcrumbs(
	page: NonNullable<PAGE_QUERY_RESULT>,
): BreadcrumbItem[] {
	const slug = page.metadata?.slug?.current
	if (!slug || slug === 'index') return []

	const ancestors = (page.ancestors ?? [])
		.filter((item) => item.slug)
		.sort((a, b) => (a.slug ?? '').length - (b.slug ?? '').length)

	return [
		{ label: 'Home', href: '/' },
		...ancestors.map((item) => ({
			label: item.title ?? '',
			href: pagePath(item.slug),
		})),
		{ label: page.title ?? '', href: pagePath(slug) },
	]
}

/** Slugs of the parent paths, e.g. `a/b/c` → `['a', 'a/b']`. */
const ancestorSlugs = (slug?: string[]) =>
	(slug ?? [])
		.slice(0, -1)
		.map((_, index, all) => all.slice(0, index + 1).join('/'))

const studioUrl = (path: string) =>
	`${process.env.NODE_ENV === 'development' ? `http://localhost:${process.env.PORT || 3000}` : ''}/${ROUTES.studio}/${path}`

export async function pageMetadata({
	slug,
	perspective,
}: { slug?: string[] } & Pick<
	DynamicFetchOptions,
	'perspective'
>): Promise<Metadata> {
	const [page, site] = await Promise.all([
		getPageMetadata({ slug, perspective }),
		getSite({ perspective, stega: false }),
	])
	const { title, description, image, noIndex } = page?.metadata ?? {}
	const resolvedDescription = description || site?.description || undefined
	const path = pagePath(slug?.join('/'))
	const isHome = !slug?.length

	return {
		title: isHome ? { absolute: title ?? 'Achtender' } : title,
		...(resolvedDescription && { description: resolvedDescription }),
		openGraph: {
			type: 'website',
			title,
			...(resolvedDescription && { description: resolvedDescription }),
			url: path,
			images: [
				resolveOgImage({
					image,
					siteOgImage: site?.ogimage,
					slug: slug?.join('/') || 'index',
				}),
			],
		},
		robots: {
			index: noIndex ? false : undefined,
		},
		alternates: {
			canonical: page ? path : undefined,
			types: {
				'application/rss+xml': '/aktuelles/rss.xml',
				// Only advertise the .md route when a curated markdown copy exists
				...(page?.hasMarkdown && {
					'text/markdown': `/${slug?.length ? slug.join('/') : 'index'}.md`,
				}),
			},
		},
	}
}

async function getPage({
	slug,
	perspective,
	stega,
}: { slug?: string[] } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: PAGE_QUERY,
		params: {
			slug: slug ? slug.join('/') : 'index',
			ancestors: ancestorSlugs(slug),
		},
		perspective,
		stega,
	})
	return data as PAGE_QUERY_RESULT
}

async function getPageMetadata({
	slug,
	perspective,
}: { slug?: string[] } & Pick<DynamicFetchOptions, 'perspective'>) {
	return (await sanityFetchMetadata({
		query: PAGE_METADATA_QUERY,
		params: { slug: slug ? slug.join('/') : 'index' },
		perspective,
	})) as PAGE_METADATA_QUERY_RESULT
}

const PAGE_QUERY = groq`
	*[_type == 'page' && metadata.slug.current == $slug][0]{
		...,
		'ancestors': *[_type == 'page' && metadata.slug.current in $ancestors]{
			title,
			'slug': metadata.slug.current
		},
		// concatenate first, then resolve every module with a single projection
		'modules': (
			// global modules (before)
			*[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].before[]
			// path modules (before)
			+ *[_type == 'global-module' && path != '*' && ${GLOBAL_MODULE_PATH_QUERY}].before[]
			// page modules
			+ modules[]
			// path modules (after)
			+ *[_type == 'global-module' && path != '*' && ${GLOBAL_MODULE_PATH_QUERY}].after[]
			// global modules (after)
			+ *[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].after[]
		)[]{ ${MODULES_QUERY} }
	}
`

const PAGE_METADATA_QUERY = groq`
	*[_type == 'page' && metadata.slug.current == $slug][0]{
		metadata,
		'hasMarkdown': defined(markdown.code)
	}
`
