import { groq } from 'next-sanity'
import { AKTUELLES_BASE, PROJECTS_BASE } from '@/lib/paths'
import { sanityFetchMetadata } from '@/sanity/lib/live'

export type AgentItem = {
	title: string | null
	slug: unknown // typed `unknown` by typegen when built from a GROQ param
	description: string | null
	hasMarkdown?: boolean | null
}

type AgentDirectionsData = {
	site: { title?: string | null; description?: string | null } | null
	home: { description?: string | null } | null
	pages: AgentItem[]
	projects: AgentItem[]
	posts: AgentItem[]
}

export async function getAgentDirections() {
	'use cache'
	const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')

	const { site, home, pages, projects, posts } =
		(await sanityFetchMetadata({
			query: AGENT_DIRECTIONS_QUERY,
			perspective: 'published',
		})) as AgentDirectionsData

	const title = site?.title || (baseUrl && new URL(baseUrl).hostname) || 'Site'
	const description = site?.description || home?.description
	const websiteUrl = baseUrl ? `${baseUrl}/` : '/'

	const lines = [
		`# ${title}`,
		...(description ? ['', `> ${description}`] : []),
		'',
		`Website: [${title}](${websiteUrl})`,
		'',
		'Links ending in `.md` are Markdown versions for AI assistants. Other links are HTML pages. Markdown is also available via content negotiation with an `Accept: text/markdown` header.',
		...(pages.length ? ['', '## Seiten', '', ...formatLinkList(pages, baseUrl)] : []),
		...(projects.length
			? ['', '## Referenzen', '', ...formatLinkList(projects, baseUrl)]
			: []),
		...(posts.length
			? ['', '## Aktuelles', '', ...formatLinkList(posts, baseUrl)]
			: []),
		'',
		'## Optional',
		'',
		`- [Sitemap](${baseUrl}/sitemap.xml): Complete list of indexable URLs`,
		`- [RSS Feed](${baseUrl}/${AKTUELLES_BASE}/rss.xml): Latest posts from Aktuelles`,
		'',
	]

	return lines.join('\n')
}

/**
 * Markdown list items linking to each item's page.
 * Prefers the curated `.md` copy when present, otherwise links to the HTML page.
 */
export function formatLinkList(items: AgentItem[], baseUrl = '') {
	const base = baseUrl || (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')

	return items.map(({ title, slug, description, hasMarkdown }) => {
		const path = String(slug ?? '').replace(/^\/+/, '')
		const label = title || path || 'Untitled'
		const href = itemHref(path, Boolean(hasMarkdown), base)
		return `- [${label}](${href})${description ? ': ' + description : ''}`
	})
}

function itemHref(path: string, hasMarkdown: boolean, baseUrl: string) {
	if (hasMarkdown) return `${baseUrl}/${path}.md`
	if (!path || path === 'index') return `${baseUrl}/`
	return `${baseUrl}/${path}/`
}

// All indexable blog posts (for llms.txt). Includes hasMarkdown so links can prefer .md.
// @sanity-typegen-ignore
export const AGENT_POSTS_QUERY = groq`
	*[_type == 'blog.post'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
	] | order(publishDate desc) {
		'title': coalesce(title, metadata.title),
		'slug': '${AKTUELLES_BASE}/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current,
		'description': metadata.description,
		'hasMarkdown': length(markdown.code) > 0
	}
`

// Blog posts that have a curated markdown copy (for the /aktuelles.md index).
// @sanity-typegen-ignore
export const AGENT_POSTS_WITH_MARKDOWN_QUERY = groq`
	*[_type == 'blog.post'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
		&& length(markdown.code) > 0
	] | order(publishDate desc) {
		'title': coalesce(title, metadata.title),
		'slug': '${AKTUELLES_BASE}/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current,
		'description': metadata.description,
		'hasMarkdown': true
	}
`

const AGENT_PROJECTS_QUERY = groq`
	*[_type == 'project'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
	] | order(order asc, title asc) {
		'title': coalesce(metadata.title, title),
		'slug': '${PROJECTS_BASE}/' + metadata.slug.current,
		'description': coalesce(metadata.description, excerpt),
		'hasMarkdown': length(markdown.code) > 0
	}
`

const AGENT_DIRECTIONS_QUERY = groq`{
	'site': *[_type == 'site'][0]{
		title,
		description
	},
	'home': *[_type == 'page' && metadata.slug.current == 'index'][0]{
		'description': metadata.description
	},
	'pages': *[_type == 'page'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
		&& metadata.slug.current != '404'
	] | order(metadata.slug.current != 'index', metadata.slug.current asc) {
		'title': select(
			metadata.slug.current == 'index' => coalesce(metadata.title, 'Home'),
			coalesce(metadata.title, metadata.slug.current)
		),
		'slug': metadata.slug.current,
		'description': metadata.description,
		'hasMarkdown': length(markdown.code) > 0
	},
	'projects': ${AGENT_PROJECTS_QUERY},
	'posts': ${AGENT_POSTS_QUERY}
}`
