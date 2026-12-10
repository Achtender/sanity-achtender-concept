import { groq } from 'next-sanity'
import { notFound } from 'next/navigation'
import { NextResponse } from 'next/server'
import {
	AGENT_POSTS_WITH_MARKDOWN_QUERY,
	formatLinkList,
} from '@/lib/agent-directions'
import { AKTUELLES_BASE, PROJECTS_BASE } from '@/lib/paths'
import { sanityFetchMetadata } from '@/sanity/lib/live'

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string[] }> },
) {
	const slug = (await params).slug.join('/')
	const parts = slug.split('/')
	const isBlogIndex = slug === AKTUELLES_BASE
	const isBlogPost =
		parts[0] === AKTUELLES_BASE && parts.length === 3
	const isProject = parts[0] === PROJECTS_BASE && parts.length === 2

	const markdown = isBlogIndex
		? await getBlogIndexMarkdown()
		: await getMarkdown({ slug, isBlogPost, isProject, parts })

	if (!markdown) notFound()

	return new NextResponse(markdown, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
		},
	})
}

async function getMarkdown({
	slug,
	isBlogPost,
	isProject,
	parts,
}: {
	slug: string
	isBlogPost: boolean
	isProject: boolean
	parts: string[]
}) {
	'use cache'
	if (isBlogPost) {
		return (await sanityFetchMetadata({
			query: BLOG_POST_MD_QUERY,
			params: { category: parts[1], slug: parts[2] },
			perspective: 'published',
		})) as string | null
	}

	if (isProject) {
		return (await sanityFetchMetadata({
			query: PROJECT_MD_QUERY,
			params: { slug: parts[1] },
			perspective: 'published',
		})) as string | null
	}

	return (await sanityFetchMetadata({
		query: PAGE_MD_QUERY,
		params: { slug },
		perspective: 'published',
	})) as string | null
}

async function getBlogIndexMarkdown() {
	'use cache'
	const { markdown, posts } = (await sanityFetchMetadata({
		query: BLOG_INDEX_MD_QUERY,
		params: { slug: AKTUELLES_BASE },
		perspective: 'published',
	})) as { markdown: string | null; posts: Parameters<typeof formatLinkList>[0] }

	if (!markdown && !posts.length) return null

	return [
		markdown?.trim(),
		posts.length && ['## Blogbeiträge', formatLinkList(posts).join('\n')].join('\n\n'),
	]
		.filter(Boolean)
		.join('\n\n')
		.concat('\n')
}

const BLOG_INDEX_MD_QUERY = groq`{
	'markdown': *[_type == 'page' && metadata.slug.current == $slug][0].markdown.code,
	'posts': ${AGENT_POSTS_WITH_MARKDOWN_QUERY}
}`

const PAGE_MD_QUERY = groq`*[_type == 'page' && metadata.slug.current == $slug][0].markdown.code`
const BLOG_POST_MD_QUERY = groq`*[_type == 'blog.post' && metadata.slug.current == $slug && category->slug.current == $category][0].markdown.code`
const PROJECT_MD_QUERY = groq`*[_type == 'project' && metadata.slug.current == $slug][0].markdown.code`
