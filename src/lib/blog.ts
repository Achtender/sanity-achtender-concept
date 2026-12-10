export const AKTUELLES_BASE = 'aktuelles'
export const BLOG_BASE_PATH = AKTUELLES_BASE
export const POSTS_PER_ARCHIVE_PAGE = 12

export function getBlogCategoryPath(category: string) {
	return `/${AKTUELLES_BASE}/${category}`
}

export function archivePath(category: string, page = 1) {
	return page <= 1
		? getBlogCategoryPath(category)
		: `/${AKTUELLES_BASE}/${category}/page/${page}`
}

export function postPath(category: string, slug: string) {
	return `/${AKTUELLES_BASE}/${category}/${slug}`
}

type CategoryRef = { slug?: { current?: string } | string | null } | null

export function getBlogCategorySlug(category?: CategoryRef) {
	const slug =
		typeof category?.slug === 'string' ? category.slug : category?.slug?.current
	return slug || 'blog'
}

export function resolveBlogPostPath(post: {
	slug?: string | null
	metadata?: { slug?: { current?: string } | null } | null
	category?: CategoryRef
}) {
	if (post?.slug && post.slug.startsWith('/')) return post.slug
	const category = getBlogCategorySlug(post?.category)
	const slug = post?.metadata?.slug?.current ?? ''
	return postPath(category, slug)
}
