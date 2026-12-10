import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound, redirect } from 'next/navigation'
import { archivePath, POSTS_PER_ARCHIVE_PAGE } from '@/lib/blog'
import { getDynamicFetchOptions, sanityFetch, sanityFetchStaticParams, type DynamicFetchOptions } from '@/sanity/lib/live'
import { BLOG_POST_PREVIEW_QUERY, getSite } from '@/sanity/lib/queries'
import PostPreview from '@/ui/blog/post-preview'
import Pagination from '@/ui/pagination'
import type { BlogPost } from '@/sanity/types'

type Props = { params: Promise<{ category: string; page: string }> }

export default async function ({ params }: Props) {
	const [{ category, page }, { perspective, stega }] = await Promise.all([params, getDynamicFetchOptions()])
	return <CachedCategory category={category} page={Number(page)} perspective={perspective} stega={stega} />
}

async function CachedCategory({ category, page, perspective, stega }: { category: string; page: number } & DynamicFetchOptions) {
	'use cache'
	if (!Number.isInteger(page) || page < 1) notFound()
	if (page === 1) redirect(archivePath(category, 1))
	const data = await getCategoryData({ category, page, perspective, stega })
	if (!data?.category) notFound()
	const totalPages = Math.max(1, Math.ceil((data.total ?? 0) / POSTS_PER_ARCHIVE_PAGE))
	if (page > totalPages) notFound()
	const posts = data.posts ?? []

	return (
		<section className="section space-y-8">
			<header className="prose">
				<p className="eyebrow">Aktuelles</p>
				<h1>{data.category.archiveTitle || data.category.title}</h1>
				{data.category.description && <p>{data.category.description}</p>}
			</header>
			{posts.length ? (
				<ul className="gap-x-lh grid items-stretch gap-y-[2lh] sm:grid-cols-[repeat(auto-fill,minmax(var(--container-xs),1fr))]">
					{posts.map((post: any) => <PostPreview post={post as unknown as BlogPost} key={post._id} />)}
				</ul>
			) : <p>Keine Beiträge gefunden.</p>}
			<Pagination current={page} total={totalPages} basePath={archivePath(category)} />
		</section>
	)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category, page }, { perspective }] = await Promise.all([params, getDynamicFetchOptions()])
	const data = await getCategoryData({ category, page: Number(page), perspective, stega: false })
	const title = ((data as any)?.category?.archiveTitle || (data as any)?.category?.title || 'Aktuelles') + ` – Seite ${page}`
	return {
		title,
		alternates: { canonical: archivePath(category, Number(page)) },
		robots: { index: Number(page) > 1 ? false : undefined },
	}
}

export async function generateStaticParams() {
	const cats = (await sanityFetchStaticParams({
		query: groq`*[_type == 'blog.category' && defined(slug.current)]{
			'category': slug.current,
			'total': count(*[_type == 'blog.post' && references(^._id)])
		}`,
	})) as { category: string; total: number }[]
	const params = cats.flatMap((c) => {
		const pages = Math.max(1, Math.ceil((c.total ?? 0) / POSTS_PER_ARCHIVE_PAGE))
		return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ category: c.category, page: String(i + 2) }))
	})
	return params.length ? params : [{ category: '__placeholder__', page: '2' }]
}

async function getCategoryData({ category, page, perspective, stega }: { category: string; page: number } & DynamicFetchOptions) {
	'use cache'
	const start = (Math.max(1, page) - 1) * POSTS_PER_ARCHIVE_PAGE
	const end = start + POSTS_PER_ARCHIVE_PAGE
	const { data } = await sanityFetch({
		query: CATEGORY_PAGE_NUMBER_QUERY,
		params: { category, start, end, blogDir: `/aktuelles/${category}/` },
		perspective,
		stega,
	})
	return data as any
}

const CATEGORY_PAGE_NUMBER_QUERY = groq`{
	'category': *[_type == 'blog.category' && slug.current == $category][0]{ title, archiveTitle, description, slug },
	'total': count(*[_type == 'blog.post' && category->slug.current == $category]),
	'posts': *[_type == 'blog.post' && category->slug.current == $category]|order(publishDate desc)[$start...$end]{
		${BLOG_POST_PREVIEW_QUERY}
	}
}`
