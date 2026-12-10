import type { Metadata } from 'next'
import { groq } from 'next-sanity'
import { draftMode } from 'next/headers'
import { Suspense, ViewTransition } from 'react'
import { dev } from '@/lib/env'
import {
	getDynamicFetchOptions,
	sanityFetchStaticParams,
} from '@/sanity/lib/live'
import Loading from '@/ui/loading'
import { CachedPage, pageMetadata } from '@/views/page-view'

type Props = {
	params: Promise<{ slug?: string[] }>
}

export default async function Page({ params }: Props) {
	const { isEnabled: isDraftMode } = await draftMode()
	const showDrafts = isDraftMode || dev

	if (showDrafts) {
		return (
			<ViewTransition update="auto" default="none">
				<Suspense fallback={<Loading className="wp-section" />}>
					<DynamicPage params={params} />
				</Suspense>
			</ViewTransition>
		)
	}

	const { slug } = await params
	return <CachedPage slug={slug} perspective="published" stega={false} />
}

async function DynamicPage({ params }: Pick<Props, 'params'>) {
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
