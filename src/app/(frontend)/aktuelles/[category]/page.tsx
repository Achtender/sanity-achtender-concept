import type { Metadata } from 'next'
import { getDynamicFetchOptions } from '@/sanity/lib/live'
import { categoryArchives, categoryMetadata, CategoryView } from '@/views/category-view'

// No <Suspense>/loading state; see `[[...slug]]/page.tsx`
export const instant = false

type Props = { params: Promise<{ category: string }> }

export default async function ({ params }: Props) {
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
