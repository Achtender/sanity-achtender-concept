import { groq } from 'next-sanity'
import { AKTUELLES_BASE, PROJECTS_BASE } from '@/lib/paths'
import { sanityFetchMetadata } from '@/sanity/lib/live'

type AgentItem = {
	title: string | null
	slug: unknown // typed `unknown` by typegen when built from a GROQ param
	description: string | null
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

	const lines = [
		`# ${title}`,
		...(description ? ['', `> ${description}`] : []),
		'',
		'Markdown versions of the pages below are available by appending `.md` to their URL, or via content negotiation with an `Accept: text/markdown` header.',
		...(pages.length ? ['', '## Seiten', '', ...formatLinkList(pages, baseUrl)] : []),
		...(projects.length
			? ['', '## Referenzen', '', ...formatLinkList(projects, baseUrl)]
			: []),
		...(posts.length
			? ['', '## Aktuelles', '', ...formatLinkList(posts, baseUrl)]
			: []),
		'',
	]

	return lines.join('\n')
}

/**
 * Markdown list items linking to each item's `.md` copy,
 * e.g. `- [Title](https://…/slug.md): description`
 */
export function formatLinkList(items: AgentItem[], baseUrl = '') {
	const base = baseUrl || (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')

	return items.map(({ title, slug, description }) => {
		const path = String(slug ?? '').replace(/^\/+/, '')
		const label = title || path || 'Untitled'
		return `- [${label}](${base}/${path}.md)${description ? ': ' + description : ''}`
	})
}

// Blog posts with a curated markdown copy, newest first
// @sanity-typegen-ignore
export const AGENT_POSTS_QUERY = groq`
	*[_type == 'blog.post'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
		&& length(markdown.code) > 0
	] | order(publishDate desc) {
		'title': coalesce(title, metadata.title),
		'slug': '${AKTUELLES_BASE}/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current,
		'description': metadata.description,
	}
`

const AGENT_PROJECTS_QUERY = groq`
	*[_type == 'project'
		&& defined(metadata.slug.current)
		&& metadata.noIndex != true
		&& length(markdown.code) > 0
	] | order(order asc, title asc) {
		'title': coalesce(metadata.title, title),
		'slug': '${PROJECTS_BASE}/' + metadata.slug.current,
		'description': coalesce(metadata.description, excerpt),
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
		&& length(markdown.code) > 0
	] | order(metadata.slug.current != 'index', metadata.slug.current asc) {
		'title': select(
			metadata.slug.current == 'index' => coalesce(metadata.title, 'Home'),
			coalesce(metadata.title, metadata.slug.current)
		),
		'slug': metadata.slug.current,
		'description': metadata.description,
	},
	'projects': ${AGENT_PROJECTS_QUERY},
	'posts': ${AGENT_POSTS_QUERY}
}`
