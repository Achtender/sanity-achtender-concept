import type { DynamicFetchOptions } from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import type { Cta } from '@/sanity/types'
import Logo from '@/ui/logo'
import Navigation from './navigation'
import Wrapper from './wrapper'

export default async function Header(props: DynamicFetchOptions) {
	return <CachedHeader {...props} />
}

async function CachedHeader({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const site = await getSite({ perspective, stega })

	return (
		<Wrapper className="layout-header sticky top-0 z-30 border-b border-stroke/70 bg-background transition-colors">
			<div className="section flex h-20 items-center justify-between gap-6">
				<Logo
					className="max-w-max shrink-0 has-[img]:h-9"
					perspective={perspective}
					stega={stega}
				/>

				<Navigation
					items={site?.header?.items as any}
					menu={site?.menu?.items as any}
					ctas={site?.ctas as Cta[]}
				/>
			</div>
		</Wrapper>
	)
}
