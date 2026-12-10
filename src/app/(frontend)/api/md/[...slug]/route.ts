import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { NextResponse } from 'next/server'
import { AGENT_POSTS_QUERY, formatLinkList } from '@/lib/agent-directions'
import { client } from '@/sanity/lib/client'
import type { BLOG_INDEX_MD_QUERY_RESULT } from '@/sanity/types'

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string[] }> },
) {
	const slug = (await params).slug.join('/')
	const isBlogPost = slug.startsWith('aktuelles/') && slug.split('/').length === 3

	const markdown =
		slug === 'aktuelles'
			? await getBlogIndexMarkdown()
			: await client.fetch<string | null>(
					isBlogPost ? BLOG_POST_MD_QUERY : PAGE_MD_QUERY,
					isBlogPost
						? { category: slug.split('/')[1], slug: slug.split('/')[2] }
						: { slug },
				)

	if (!markdown) notFound()

	return new NextResponse(markdown, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
		},
	})
}

async function getBlogIndexMarkdown() {
	const { markdown, posts } = await client.fetch<BLOG_INDEX_MD_QUERY_RESULT>(
		BLOG_INDEX_MD_QUERY,
		{ slug: 'aktuelles' },
	)

	if (!markdown && !posts.length) return null

	return [
		markdown?.trim(),
		posts.length && ['## Blog Posts', formatLinkList(posts).join('\n')].join('\n\n'),
	]
		.filter(Boolean)
		.join('\n\n')
		.concat('\n')
}

const BLOG_INDEX_MD_QUERY = groq`{
	'markdown': *[_type == 'page' && metadata.slug.current == $slug][0].markdown.code,
	'posts': ${AGENT_POSTS_QUERY}
}`

const PAGE_MD_QUERY = groq`*[_type == 'page' && metadata.slug.current == $slug][0].markdown.code`
const BLOG_POST_MD_QUERY = groq`*[_type == 'blog.post' && metadata.slug.current == $slug && category->slug.current == $category][0].markdown.code`
