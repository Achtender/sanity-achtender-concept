import { groq } from 'next-sanity'
import type { SITE_QUERY_RESULT } from '@/sanity/types'
import { DOC_PATH_QUERY, LINK_QUERY, MODULES_QUERY } from './fragments'
import { sanityFetch, type DynamicFetchOptions } from './live'

/* fragments */

export { DOC_PATH_QUERY, LINK_QUERY, MODULES_QUERY }

// @sanity-typegen-ignore
const NAVIGATION_QUERY = groq`
	title,
	items[]{ ${LINK_QUERY} }
`

const SITE_QUERY = groq`*[_type == 'site'][0]{
	...,
	header->{ ${NAVIGATION_QUERY} },
	menu->{ ${NAVIGATION_QUERY} },
	menuCta{ ${LINK_QUERY} },
	footer->{ ${NAVIGATION_QUERY} },
	bottom->{ ${NAVIGATION_QUERY} },
	social->{ ${NAVIGATION_QUERY} },
	newsletterForm->,
	projectCta{
		...,
		link{ ${LINK_QUERY} }
	},
	projectBadgeLink{ ${LINK_QUERY} },
}`

export const GLOBAL_MODULE_EXCLUDE_QUERY = groq`
	select(
		defined(excludePaths) => count(excludePaths[string::startsWith($slug, @)]) == 0,
		true
	)
`

export const GLOBAL_MODULE_PATH_QUERY = groq`
	string::startsWith($slug, path)
	&& ${GLOBAL_MODULE_EXCLUDE_QUERY}
`

/** Fields of a post card (see `ui/cards/post-card.tsx`). */
// @sanity-typegen-ignore
export const POST_CARD_QUERY = groq`
	_id,
	title,
	publishDate,
	heroImage,
	'href': '/aktuelles/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current + '/',
	'words': length(string::split(pt::text(content), ' '))
`

/** Fields of a project card (see `ui/cards/project-card.tsx`). */
// @sanity-typegen-ignore
export const PROJECT_CARD_QUERY = groq`
	_id,
	title,
	coverImage,
	'href': '/referenzen/' + metadata.slug.current + '/',
	'tags': tags[]->title
`

// @sanity-typegen-ignore
export const CUSTOMER_TILE_QUERY = groq`
	_id,
	name,
	location,
	url,
	logo
`

/* queries */

export async function getSite({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({ query: SITE_QUERY, perspective, stega })
	return data as SITE_QUERY_RESULT
}

export type Site = NonNullable<SITE_QUERY_RESULT>

/** Minutes needed to read a text at roughly 200 words per minute. */
export const readingTime = (words?: number | null) =>
	words ? Math.max(1, Math.round(words / 200)) : null
