import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { archivePath, POSTS_PER_ARCHIVE_PAGE } from '@/lib/blog'
import { getDynamicFetchOptions, sanityFetch, sanityFetchStaticParams, type DynamicFetchOptions } from '@/sanity/lib/live'
import { BLOG_POST_PREVIEW_QUERY } from '@/sanity/lib/queries'
import PostPreview from '@/ui/blog/post-preview'
import Pagination from '@/ui/pagination'
import type { BlogPost } from '@/sanity/types'

type Props = { params: Promise<{ category: string }> }

export default async function ({ params }: Props) {
	const [{ category }, { perspective, stega }] = await Promise.all([params, getDynamicFetchOptions()])
	return <CachedCategory category={category} perspective={perspective} stega={stega} />
}

async function CachedCategory({ category, perspective, stega }: { category: string } & DynamicFetchOptions) {
	'use cache'
	const data = await getCategoryData({ category, perspective, stega })
	if (!data?.category) notFound()

	const posts = data.posts ?? []
	const totalPages = Math.max(1, Math.ceil((data.total ?? 0) / POSTS_PER_ARCHIVE_PAGE))
	return (
		<section className="section space-y-8">
			<header className="prose">
				<p className="eyebrow">Aktuelles</p>
				<h1>{data.category.archiveTitle || data.category.title}</h1>
				{data.category.description && <p>{data.category.description}</p>}
			</header>
			{posts.length ? (
				<ul className="gap-x-lh grid items-stretch gap-y-[2lh] sm:grid-cols-[repeat(auto-fill,minmax(var(--container-xs),1fr))]">
					{posts.map((post: any) => (
						<PostPreview post={post as unknown as BlogPost} key={post._id} />
					))}
				</ul>
			) : (
				<p>Keine Beiträge gefunden.</p>
			)}
			<Pagination current={1} total={totalPages} basePath={archivePath(category)} />
		</section>
	)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category }, { perspective }] = await Promise.all([params, getDynamicFetchOptions()])
	const data = await getCategoryData({ category, perspective, stega: false })
	const title = (data as any)?.category?.archiveTitle || (data as any)?.category?.title || 'Aktuelles'
	const description = (data as any)?.category?.description || undefined
	return {
		title,
		description,
		openGraph: { type: 'website', title, description, url: `${process.env.NEXT_PUBLIC_BASE_URL}${archivePath(category)}` },
		alternates: { canonical: archivePath(category) },
	}
}

export async function generateStaticParams() {
	const cats = (await sanityFetchStaticParams({
		query: groq`*[_type == 'blog.category' && defined(slug.current)]{'category': slug.current}`,
	})) as { category: string }[]
	return cats.length ? cats : [{ category: '__placeholder__' }]
}

async function getCategoryData({ category, perspective, stega }: { category: string } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: CATEGORY_PAGE_QUERY,
		params: { category, start: 0, end: POSTS_PER_ARCHIVE_PAGE, blogDir: `/aktuelles/${category}/` },
		perspective,
		stega,
	})
	return data as any
}

const CATEGORY_PAGE_QUERY = groq`{
	'category': *[_type == 'blog.category' && slug.current == $category][0]{ title, archiveTitle, description, slug },
	'total': count(*[_type == 'blog.post' && category->slug.current == $category]),
	'posts': *[_type == 'blog.post' && category->slug.current == $category]|order(publishDate desc)[$start...$end]{
		${BLOG_POST_PREVIEW_QUERY}
	}
}`

