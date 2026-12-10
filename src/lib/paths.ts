/** Base path of project detail pages, e.g. `/referenzen/dh-gartenbau/`. */
export const PROJECTS_BASE = 'referenzen'

/** Base path of the blog, e.g. `/aktuelles/blog/<post>/`. */
export const AKTUELLES_BASE = 'aktuelles'

/** Segment used for paginated archives, e.g. `/aktuelles/blog/page/2/`. */
export const PAGINATION_SEGMENT = 'page'

export const POSTS_PER_ARCHIVE_PAGE = 12

/** Leading slash, no trailing slash, `/` for the home page. */
export function normalizePath(path?: string | null): string {
	if (!path) return '/'
	const trimmed = path
		.trim()
		.replace(/\/{2,}/g, '/')
		.replace(/\/+$/, '')
	if (!trimmed || trimmed === 'index') return '/'
	return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

/** The site uses trailing slashes (like the previous WordPress site). */
export function toHref(path?: string | null): string {
	const normalized = normalizePath(path)
	return normalized === '/' ? '/' : `${normalized}/`
}

/** Appends the trailing slash to internal paths and keeps `?query` / `#hash`. */
export function withTrailingSlash(href: string): string {
	if (!href.startsWith('/')) return href
	const match = href.match(/^([^?#]*)(.*)$/)
	const [, pathname = '', rest = ''] = match ?? []
	if (/\.[a-z0-9]+$/i.test(pathname)) return href
	return toHref(pathname) + rest
}

export const pagePath = (slug?: string | null) =>
	toHref(slug === 'index' ? '/' : slug)

export const projectPath = (slug?: string | null) =>
	toHref(`${PROJECTS_BASE}/${slug ?? ''}`)

export const categoryPath = (category?: string | null, page = 1) =>
	page > 1
		? toHref(`${AKTUELLES_BASE}/${category}/${PAGINATION_SEGMENT}/${page}`)
		: toHref(`${AKTUELLES_BASE}/${category}`)

export const postPath = (category?: string | null, slug?: string | null) =>
	toHref(`${AKTUELLES_BASE}/${category ?? 'blog'}/${slug ?? ''}`)
