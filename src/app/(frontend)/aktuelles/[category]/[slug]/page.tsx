import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { resolveOgImage } from '@/lib/og'
import ModulesResolver from '@/modules'
import {
	getDynamicFetchOptions,
	sanityFetch,
	sanityFetchMetadata,
	sanityFetchStaticParams,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {
	BLOG_POST_FRAGMENT_QUERY,
	getSite,
	GLOBAL_MODULE_EXCLUDE_QUERY,
	LINK_QUERY,
	MODULES_QUERY,
} from '@/sanity/lib/queries'
import type {
	BLOG_POST_METADATA_QUERY_RESULT,
	BLOG_POST_QUERY_RESULT,
} from '@/sanity/types'

type Props = {
	params: Promise<{ category: string; slug: string }>
}

const aktuellesDir = 'aktuelles'

export default async function ({ params }: Props) {
	const [{ category, slug }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])

	return (
		<CachedPost
			category={category}
			slug={slug}
			perspective={perspective}
			stega={stega}
		/>
	)
}

async function CachedPost({
	category,
	slug,
	perspective,
	stega,
}: { category: string; slug: string } & DynamicFetchOptions) {
	'use cache'
	const post = await getPost({ category, slug, perspective, stega })
	if (!post) notFound()

	return <ModulesResolver post={post} perspective={perspective} stega={stega} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category, slug }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	const [post, site] = await Promise.all([
		getPostMetadata({ category, slug, perspective }),
		getSite({ perspective, stega: false }),
	])
	const { title, description, image, noIndex } = (post as any)?.metadata ?? {}
	const authors = (post as any)?.author?.name ? [(post as any).author.name] : undefined
	const tags = (post as any)?.category?.title
		? [(post as any).category.title]
		: undefined

	const urlPath = `/${aktuellesDir}/${category}/${slug}`

	return {
		title,
		description,
		openGraph: {
			type: 'article',
			title,
			description,
			url: `${process.env.NEXT_PUBLIC_BASE_URL}${urlPath}`,
			images: [
				resolveOgImage({
					image,
					siteOgImage: site?.ogimage,
					slug: `${aktuellesDir}/${category}/${slug}`,
				}),
			],
			publishedTime: (post as any)?.publishDate || undefined,
			authors,
			tags: tags?.length ? tags : undefined,
		},
		robots: {
			index: noIndex ? false : undefined,
		},
		alternates: {
			canonical: post ? urlPath : undefined,
			types: {
				'application/rss+xml': `/${aktuellesDir}/rss.xml`,
				...((post as any)?.hasMarkdown && {
					'text/markdown': `${urlPath}.md`,
				}),
			},
		},
	}
}

export async function generateStaticParams() {
	const posts = (await sanityFetchStaticParams({
		query: groq`*[_type == 'blog.post' && defined(metadata.slug.current) && defined(category->slug.current)]{
			'slug': metadata.slug.current,
			'category': category->slug.current
		}`,
	})) as { slug: string; category: string }[]

	return posts.length ? posts : [{ category: '__placeholder__', slug: '__placeholder__' }]
}

async function getPost({
	category,
	slug,
	perspective,
	stega,
}: { category: string; slug: string } & DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: BLOG_POST_QUERY,
		params: { slug, category, blogDir: `${aktuellesDir}/` },
		perspective,
		stega,
	})
	return data as BLOG_POST_QUERY_RESULT
}

async function getPostMetadata({
	category,
	slug,
	perspective,
}: { category: string; slug: string } & Pick<DynamicFetchOptions, 'perspective'>) {
	return (await sanityFetchMetadata({
		query: BLOG_POST_METADATA_QUERY,
		params: { slug, category },
		perspective,
	})) as BLOG_POST_METADATA_QUERY_RESULT
}

export const BLOG_POST_QUERY = groq`*[
	_type == 'blog.post'
	&& metadata.slug.current == $slug
	&& category->slug.current == $category
][0]{
	...,
	content[]{
		...,
		_type == 'image' => {
			...,
			asset->
		},
		_type == 'ctas' => {
			ctas[]{
				...,
				link{ ${LINK_QUERY} }
			}
		}
	},
	'contentPlainText': pt::text(content),
	'headings': content[style in ['h2', 'h3', 'h4', 'h5', 'h6']]{
		style,
		'text': pt::text(@)
	},
	${BLOG_POST_FRAGMENT_QUERY},
	'modules': (
		*[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].before[]
		+ *[_type == 'global-module' && path == $blogDir].before[]
		+ *[_type == 'global-module' && path == $blogDir].after[]
		+ *[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].after[]
	)[]{ ${MODULES_QUERY} }
}`

const BLOG_POST_METADATA_QUERY = groq`*[
	_type == 'blog.post'
	&& metadata.slug.current == $slug
	&& category->slug.current == $category
][0]{
	metadata,
	publishDate,
	author->{ name },
	category->{ title, slug },
	'hasMarkdown': defined(markdown.code)
}`
