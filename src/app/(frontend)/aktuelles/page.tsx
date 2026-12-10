import type { Metadata } from 'next'
import { getDynamicFetchOptions } from '@/sanity/lib/live'
import { CachedPage, pageMetadata } from '@/views/page-view'

/** `/aktuelles/` is a normal page (the folder also holds the category archives). */
const slug = ['aktuelles']

export default async function AktuellesPage() {
	const { perspective, stega } = await getDynamicFetchOptions()
	return <CachedPage slug={slug} perspective={perspective} stega={stega} />
}

export async function generateMetadata(): Promise<Metadata> {
	const { perspective } = await getDynamicFetchOptions()
	return pageMetadata({ slug, perspective })
}
