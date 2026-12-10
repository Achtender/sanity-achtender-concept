import { getDraftId } from 'sanity'
import type {
	DocumentLocationResolver,
	DocumentLocationResolverObject,
	DocumentLocationResolvers,
	DocumentLocationsState,
} from 'sanity/presentation'
import { groq } from 'next-sanity'
import { map } from 'rxjs'

export function locationResolvers<
	T extends Record<
		string,
		| DocumentLocationResolverObject
		| DocumentLocationsState
		| DocumentLocationResolver
	>,
>(resolvers: T): DocumentLocationResolvers {
	return resolvers as DocumentLocationResolvers
}

export function referenceLocations(type: string): DocumentLocationResolver {
	return (params, { documentStore }) => {
		if (params.type !== type) return null

		const id = params.id
		const query = {
			fetch: groq`{
				'pages': *[_type == 'page' && references($id)] | order(title asc) {
					title,
					'slug': metadata.slug.current
				},
				'posts': *[_type == 'blog.post' && references($id)] | order(title asc) {
					title,
					'slug': metadata.slug.current,
					'category': category->slug.current
				}
			}`,
			listen: `*[_id in [$id, $draftId] || references($id)]`,
		}
		const queryParams = { id, draftId: getDraftId(id) }

		return documentStore
			.listenQuery(query, queryParams, {
				perspective: 'drafts',
			})
			.pipe(
				map(
					(
						result: {
							pages?: { title?: string; slug?: string }[]
							posts?: {
								title?: string
								slug?: string
								category?: string
							}[]
						} | null,
					) => {
						const pages = result?.pages ?? []
						const posts = result?.posts ?? []
						const locations = [
							...pages.map((p) => ({
								title: p.title || 'Ohne Titel',
								href: !p.slug || p.slug === 'index' ? '/' : `/${p.slug}`,
							})),
							...posts.map((p) => ({
								title: p.title || 'Ohne Titel',
								href:
									p.slug && p.category
										? `/aktuelles/${p.category}/${p.slug}`
										: '/aktuelles',
							})),
						]

						if (!locations.length) {
							return {
								message: 'Wird von keiner Seite und keinem Beitrag direkt verwendet',
								tone: 'caution' as const,
							}
						}
						return { locations }
					},
				),
			)
	}
}
