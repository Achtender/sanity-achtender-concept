import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { Suspense, ViewTransition } from 'react'
import { dev } from '@/lib/env'
import { getDynamicFetchOptions } from '@/sanity/lib/live'
import Loading from '@/ui/loading'
import { categoryArchives, categoryMetadata, CategoryView } from '@/views/category-view'

type Props = { params: Promise<{ category: string }> }

export default async function ({ params }: Props) {
	const { isEnabled: isDraftMode } = await draftMode()
	if (isDraftMode || dev) {
		return (
			<ViewTransition update="auto" default="none">
				<Suspense fallback={<Loading className="wp-section" />}>
					<DynamicCategory params={params} />
				</Suspense>
			</ViewTransition>
		)
	}
	const { category } = await params
	return <CategoryView category={category} page={1} perspective="published" stega={false} />
}

async function DynamicCategory({ params }: Props) {
	const [{ category }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	return <CategoryView category={category} page={1} perspective={perspective} stega={stega} />
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	return categoryMetadata({ category, page: 1, perspective })
}

export async function generateStaticParams() {
	const archives = await categoryArchives()
	return archives.length
		? archives.map(({ category }) => ({ category }))
		: [{ category: '__placeholder__' }]
}
