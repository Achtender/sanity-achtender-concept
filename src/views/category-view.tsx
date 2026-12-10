import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import {
	AKTUELLES_BASE,
	categoryPath,
	pagePath,
	POSTS_PER_ARCHIVE_PAGE,
} from '@/lib/paths'
import {
	sanityFetch,
	sanityFetchMetadata,
	sanityFetchStaticParams,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import { getSite, POST_CARD_QUERY, readingTime } from '@/sanity/lib/queries'
import { HintStartProject } from '@/ui/brand/hint-start-project'
import { Breadcrumbs } from '@/ui/breadcrumbs'
import { PostCard, type PostCardData } from '@/ui/cards/post-card'
import { resolveHref } from '@/ui/cms-link'
import { FooterCta } from '@/ui/layout/footer-cta'
import { Pagination } from '@/ui/pagination'

/** Automatic overview of all posts of a category. */
export async function CategoryView({
	category,
	page,
	perspective,
	stega,
}: { category: string; page: number } & DynamicFetchOptions) {
	'use cache'
	if (!Number.isInteger(page) || page < 1) notFound()

	const [data, site] = await Promise.all([
		getCategoryData({ category, page, perspective, stega }),
		getSite({ perspective, stega }),
	])
	if (!data?.category) notFound()

	const totalPages = Math.max(1, Math.ceil((data.total ?? 0) / POSTS_PER_ARCHIVE_PAGE))
	if (page > totalPages) notFound()

	const posts: PostCardData[] = (data.posts ?? []).map(
		(post: PostCardData & { words?: number }) => ({
			...post,
			readingTime: readingTime(post.words),
		}),
	)
	const badgeHref = resolveHref(site?.projectBadgeLink as any) ?? '/projekt-starten/'
	const breadcrumbs = [
		{ label: 'Home', href: '/' },
		{ label: data.aktuellesTitle ?? 'Aktuelles', href: pagePath(AKTUELLES_BASE) },
		{ label: data.category.title ?? '', href: categoryPath(category) },
	]

	return (
		<>
			<div className="wp-section">
				<div className="wp-row">
					<Breadcrumbs items={breadcrumbs} />
				</div>
				<div className="wp-row">
					<div className="relative grid grid-cols-2 gap-8 md:grid-cols-12">
						<div className="col-span-2 md:col-span-10 lg:col-span-9">
							<h1 className="page-text-display -ml-1.5">
								{data.category.archiveTitle || data.category.title}
							</h1>
						</div>
						<HintStartProject href={badgeHref} className="hidden md:block" />
					</div>
				</div>
			</div>

			<section className="wp-section" aria-label="Beiträge">
				<div className="wp-row">
					{posts.length ? (
						<ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
							{posts.map((post) => (
								<li key={post._id}>
									<PostCard post={post} headingLevel="h2" />
								</li>
							))}
						</ul>
					) : (
						<p className="text-base">Hier gibt es noch keine Beiträge.</p>
					)}
				</div>
				<div className="wp-row">
					<Pagination
						basePath={categoryPath(category)}
						currentPage={page}
						totalPages={totalPages}
					/>
				</div>
			</section>

			<FooterCta perspective={perspective} stega={stega} />
		</>
	)
}

export async function categoryMetadata({
	category,
	page,
	perspective,
}: { category: string; page: number } & Pick<DynamicFetchOptions, 'perspective'>): Promise<Metadata> {
	const [data, site] = (await Promise.all([
		sanityFetchMetadata({
			query: CATEGORY_METADATA_QUERY,
			params: { category },
			perspective,
		}),
		getSite({ perspective, stega: false }),
	])) as any[]
	const base = data?.archiveTitle || data?.title || 'Aktuelles'
	const description = data?.description || site?.description || undefined
	return {
		title: page > 1 ? `${base} ? Seite ${page}` : base,
		...(description && { description }),
		alternates: { canonical: categoryPath(category, page) },
	}
}

export async function categoryArchives() {
	const categories = (await sanityFetchStaticParams({
		query: groq`*[_type == 'blog.category' && defined(slug.current)]{
			'category': slug.current,
			'total': count(*[_type == 'blog.post' && references(^._id)])
		}`,
	})) as { category: string; total: number }[]

	return categories.map((item) => ({
		category: item.category,
		pages: Math.max(1, Math.ceil((item.total ?? 0) / POSTS_PER_ARCHIVE_PAGE)),
	}))
}

async function getCategoryData({
	category,
	page,
	perspective,
	stega,
}: { category: string; page: number } & DynamicFetchOptions) {
	'use cache'
	const start = (page - 1) * POSTS_PER_ARCHIVE_PAGE
	const { data } = await sanityFetch({
		query: CATEGORY_PAGE_QUERY,
		params: {
			category,
			start,
			end: start + POSTS_PER_ARCHIVE_PAGE,
			aktuelles: AKTUELLES_BASE,
		},
		perspective,
		stega,
	})
	return data as any
}

const CATEGORY_PAGE_QUERY = groq`{
	'category': *[_type == 'blog.category' && slug.current == $category][0]{ title, archiveTitle },
	'aktuellesTitle': *[_type == 'page' && metadata.slug.current == $aktuelles][0].title,
	'total': count(*[_type == 'blog.post' && category->slug.current == $category]),
	'posts': *[_type == 'blog.post' && category->slug.current == $category]|order(publishDate desc)[$start...$end]{
		${POST_CARD_QUERY}
	}
}`

const CATEGORY_METADATA_QUERY = groq`
	*[_type == 'blog.category' && slug.current == $category][0]{ title, archiveTitle, description }
`
