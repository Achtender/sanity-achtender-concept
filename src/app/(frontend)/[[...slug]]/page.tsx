import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import {
	getDynamicFetchOptions,
	sanityFetchStaticParams,
} from '@/sanity/lib/live'
import { CachedPage, pageMetadata } from '@/views/page-view'

// Rendered without <Suspense> on purpose (no loading states); navigations may
// block until the page is ready. Opts out of dev-only instant-navigation
// validation, which can't validate `notFound()` on unknown slugs.
export const instant = false

type Props = {
	params: Promise<{ slug?: string[] }>
}

export default async function Page({ params }: Props) {
	const [{ slug }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])

	return <CachedPage slug={slug} perspective={perspective} stega={stega} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ slug }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	return pageMetadata({ slug, perspective })
}

export async function generateStaticParams() {
	const slugs = (await sanityFetchStaticParams({
		query: groq`
			*[
				_type == 'page'
				&& defined(metadata.slug.current)
				&& !(metadata.slug.current in ['index', '404', 'aktuelles'])
			].metadata.slug.current
		`,
	})) as string[]

	// Always include the homepage so the list is never empty (required by Cache
	// Components) and a missing `index` page throws a helpful error
	return [{ slug: undefined }, ...slugs.map((slug) => ({ slug: slug.split('/') }))]
}
