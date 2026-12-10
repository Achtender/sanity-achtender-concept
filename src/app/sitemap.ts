import type { MetadataRoute } from 'next'
import { groq } from 'next-sanity'
import { ROUTES } from '@/lib/env'
import { sanityFetchMetadata } from '@/sanity/lib/live'

export default async function (): Promise<MetadataRoute.Sitemap> {
	const data = (await sanityFetchMetadata({
		query: groq`{
			'pages': *[
				_type == 'page'
				&& defined(metadata.slug.current)
				&& !(metadata.slug.current in ['404'])
				&& metadata.noIndex != true
			]|order(metadata.slug.current != 'index', metadata.slug.current){
				'url': $baseUrl + select(
					metadata.slug.current == 'index' => '/',
					'/' + metadata.slug.current + '/'
				),
				'lastModified': _updatedAt,
				'priority': select(
					metadata.slug.current == 'index' => 1,
					0.5
				)
			},
			'posts': *[
				_type == 'blog.post'
				&& defined(metadata.slug.current)
				&& metadata.noIndex != true
			]|order(publishDate desc){
				'url': $baseUrl + '/aktuelles/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current + '/',
				'lastModified': coalesce(publishDate, _updatedAt),
				'priority': 0.4
			},
			'categories': *[
				_type == 'blog.category'
				&& defined(slug.current)
			]|order(title asc){
				'url': $baseUrl + '/aktuelles/' + slug.current + '/',
				'lastModified': _updatedAt,
				'priority': 0.3
			},
			'projects': *[
				_type == 'project'
				&& defined(metadata.slug.current)
				&& metadata.noIndex != true
			]|order(_updatedAt desc){
				'url': $baseUrl + '/' + $projectsDir + '/' + metadata.slug.current + '/',
				'lastModified': _updatedAt,
				'priority': 0.5
			}
		}`,
		params: {
			baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
			projectsDir: ROUTES.projects,
		},
		perspective: 'published',
	})) as {
		pages: MetadataRoute.Sitemap
		posts: MetadataRoute.Sitemap
		categories: MetadataRoute.Sitemap
		projects: MetadataRoute.Sitemap
	}

	return Object.values(data).flat()
}
