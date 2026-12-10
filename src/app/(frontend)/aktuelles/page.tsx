import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { Suspense, ViewTransition } from 'react'
import { dev } from '@/lib/env'
import { getDynamicFetchOptions } from '@/sanity/lib/live'
import Loading from '@/ui/loading'
import { CachedPage, pageMetadata } from '@/views/page-view'

/** `/aktuelles/` is a normal page (the folder also holds the category archives). */
const slug = ['aktuelles']

export default async function AktuellesPage() {
	const { isEnabled: isDraftMode } = await draftMode()
	if (isDraftMode || dev) {
		return (
			<ViewTransition update="auto" default="none">
				<Suspense fallback={<Loading className="wp-section" />}>
					<DynamicAktuelles />
				</Suspense>
			</ViewTransition>
		)
	}
	return <CachedPage slug={slug} perspective="published" stega={false} />
}

async function DynamicAktuelles() {
	const { perspective, stega } = await getDynamicFetchOptions()
	return <CachedPage slug={slug} perspective={perspective} stega={stega} />
}

export async function generateMetadata(): Promise<Metadata> {
	const { perspective } = await getDynamicFetchOptions()
	return pageMetadata({ slug, perspective })
}
