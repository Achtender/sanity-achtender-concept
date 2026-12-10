import {
	getDynamicFetchOptions,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import { BrandLogo } from '@/ui/brand/brand-logo'
import type { ResolvedLink } from '@/ui/cms-link'
import { SiteNavigation } from './site-navigation'
import { StickyHeader } from './sticky-header'

export async function DynamicSiteHeader() {
	const { perspective, stega } = await getDynamicFetchOptions()
	return <SiteHeader perspective={perspective} stega={stega} />
}

export async function SiteHeader({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const site = await getSite({ perspective, stega })

	return (
		<StickyHeader>
			<div className="wp-section py-0!">
				<div className="wp-row h-20 flex-row! items-center justify-between">
					<BrandLogo />
					<SiteNavigation
						mainNav={site?.header?.items as ResolvedLink[] | undefined}
						menuNav={site?.menu?.items as ResolvedLink[] | undefined}
						cta={site?.menuCta as ResolvedLink | undefined}
					/>
				</div>
			</div>
		</StickyHeader>
	)
}
