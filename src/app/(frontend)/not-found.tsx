import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import ModulesResolver from '@/modules'
import {
	getDynamicFetchOptions,
	sanityFetch,
	sanityFetchMetadata,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import {
	GLOBAL_MODULE_EXCLUDE_QUERY,
	GLOBAL_MODULE_PATH_QUERY,
	MODULES_QUERY,
} from '@/sanity/lib/queries'
import type {
	NOT_FOUND_METADATA_QUERY_RESULT,
	NOT_FOUND_QUERY_RESULT,
} from '@/sanity/types'

export default async function NotFound() {
	const { perspective, stega } = await getDynamicFetchOptions()
	return <CachedNotFound perspective={perspective} stega={stega} />
}

async function CachedNotFound({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const page = await getPage({ perspective, stega })
	return <ModulesResolver page={page} perspective={perspective} stega={stega} />
}

export async function generateMetadata(): Promise<Metadata> {
	const { perspective } = await getDynamicFetchOptions()
	const page = await getPageMetadata({ perspective })

	return {
		title: page?.metadata?.title,
		description: page?.metadata?.description,
		openGraph: {
			type: 'website',
			title: page?.metadata?.title,
			description: page?.metadata?.description,
		},
		robots: {
			index: page?.metadata?.noIndex ? false : undefined,
		},
	}
}

async function getPage({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const { data } = await sanityFetch({
		query: NOT_FOUND_QUERY,
		params: { slug: '404' },
		perspective,
		stega,
	})
	return data as NOT_FOUND_QUERY_RESULT
}

async function getPageMetadata({
	perspective,
}: Pick<DynamicFetchOptions, 'perspective'>) {
	return (await sanityFetchMetadata({
		query: NOT_FOUND_METADATA_QUERY,
		perspective,
	})) as NOT_FOUND_METADATA_QUERY_RESULT
}

const NOT_FOUND_QUERY = groq`
	*[_type == 'page' && metadata.slug.current == $slug][0]{
		...,
		// mirrors PAGE_QUERY in [[...slug]]/page.tsx
		'modules': (
			*[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].before[]
			+ *[_type == 'global-module' && path != '*' && ${GLOBAL_MODULE_PATH_QUERY}].before[]
			+ modules[]
			+ *[_type == 'global-module' && path != '*' && ${GLOBAL_MODULE_PATH_QUERY}].after[]
			+ *[_type == 'global-module' && path == '*' && ${GLOBAL_MODULE_EXCLUDE_QUERY}].after[]
		)[]{ ${MODULES_QUERY} }
	}
`

const NOT_FOUND_METADATA_QUERY = groq`
	*[_type == 'page' && metadata.slug.current == '404'][0]{ metadata }
`
