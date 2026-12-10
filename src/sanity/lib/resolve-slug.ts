import { AKTUELLES_BASE } from '@/lib/blog'
import { ROUTES } from '@/lib/env'

export default function resolveSlug({
	_type,
	internal,
	params,
	external,
	category,
}: {
	// internal
	_type?: string
	internal?: string
	params?: string
	category?: string
	// external
	external?: string
}) {
	if (external) return external

	if (internal) {
		const segment =
			_type === 'blog.post'
				? `/${AKTUELLES_BASE}/${category ?? 'blog'}/`
				: _type === 'project'
					? `/${ROUTES.projects}/`
					: '/'
		const path = internal === 'index' ? null : internal

		return [segment, path, params].filter(Boolean).join('')
	}

	return undefined
}
