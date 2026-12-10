import type { MetadataRoute } from 'next'
import { groq } from 'next-sanity'
import { AKTUELLES_BASE, PROJECTS_BASE } from '@/lib/paths'
import { sanityFetchMetadata } from '@/sanity/lib/live'

export default async function (): Promise<MetadataRoute.Sitemap> {
	const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')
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
				'lastModified': _updatedAt
			},
			'posts': *[
				_type == 'blog.post'
				&& defined(metadata.slug.current)
				&& metadata.noIndex != true
			]|order(publishDate desc){
				'url': $baseUrl + '/' + $blogBase + '/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current + '/',
				'lastModified': _updatedAt
			},
			'categories': *[
				_type == 'blog.category'
				&& defined(slug.current)
				&& count(*[_type == 'blog.post' && references(^._id) && metadata.noIndex != true]) > 0
			]|order(title asc){
				'url': $baseUrl + '/' + $blogBase + '/' + slug.current + '/',
				'lastModified': _updatedAt
			},
			'projects': *[
				_type == 'project'
				&& defined(metadata.slug.current)
				&& metadata.noIndex != true
			]|order(_updatedAt desc){
				'url': $baseUrl + '/' + $projectsDir + '/' + metadata.slug.current + '/',
				'lastModified': _updatedAt
			}
		}`,
		params: {
			baseUrl,
			blogBase: AKTUELLES_BASE,
			projectsDir: PROJECTS_BASE,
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
