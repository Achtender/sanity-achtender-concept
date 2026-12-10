import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { categoryPath } from '@/lib/paths'
import { getDynamicFetchOptions } from '@/sanity/lib/live'
import { categoryArchives, categoryMetadata, CategoryView } from '@/views/category-view'

// No <Suspense>/loading state; see `[[...slug]]/page.tsx`
export const instant = false

type Props = { params: Promise<{ category: string; page: string }> }

export default async function ({ params }: Props) {
	const [{ category, page }, { perspective, stega }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	if (Number(page) === 1) redirect(categoryPath(category))
	return (
		<CategoryView
			category={category}
			page={Number(page)}
			perspective={perspective}
			stega={stega}
		/>
	)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const [{ category, page }, { perspective }] = await Promise.all([
		params,
		getDynamicFetchOptions(),
	])
	return categoryMetadata({ category, page: Number(page), perspective })
}

export async function generateStaticParams() {
	const archives = await categoryArchives()
	const params = archives.flatMap(({ category, pages }) =>
		Array.from({ length: Math.max(0, pages - 1) }, (_, index) => ({
			category,
			page: String(index + 2),
		})),
	)
	return params.length ? params : [{ category: '__placeholder__', page: '2' }]
}
