import { PortableText } from 'next-sanity'
import Link from 'next/link'
import CustomHTML from '@/modules/custom-html'
import type { DynamicFetchOptions } from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import Logo from '@/ui/logo'
import SocialNavigation from '@/ui/social-navigation'
import SanityLink, { type SanityLinkType } from '../sanity-link'
import Navigation from './navigation'
import Newsletter from './newsletter'

export default async function Footer(props: DynamicFetchOptions) {
	return <CachedFooter {...props} />
}

async function CachedFooter({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const site = await getSite({ perspective, stega })
	const blurb = site?.footer?.blurb

	return (
		<footer className="mt-16 border-t border-stroke">
			<div className="section grid gap-12 py-12 lg:grid-cols-12">
				<div className="grid content-start gap-8 lg:col-span-5">
					<Logo
						className="[&_img]:h-9"
						perspective={perspective}
						stega={stega}
					/>

					{blurb && (
						<div className="prose max-w-md">
							<PortableText
								value={blurb}
								components={{
									types: {
										'custom-html': ({ value }) => <CustomHTML {...value} />,
									},
								}}
							/>
						</div>
					)}

					<SocialNavigation
						className="social [&_svg]:size-5 flex items-center gap-4"
						perspective={perspective}
						stega={stega}
					/>

					<Newsletter privacyHref="/datenschutz" />
				</div>

				<div className="flex flex-col justify-between gap-10 lg:col-span-6 lg:col-start-7">
					<div className="grid gap-6">
						<div className="grid gap-1">
							{site?.phone && (
								<Link
									href={`tel:${site.phone.replace(/\s+/g, '')}`}
									className="max-w-max text-xl font-medium hover:underline"
								>
									{site.phone}
								</Link>
							)}
							{site?.email && (
								<Link
									href={`mailto:${site.email}`}
									className="max-w-max text-xl font-medium hover:underline"
								>
									{site.email}
								</Link>
							)}
						</div>

						<Navigation perspective={perspective} stega={stega} />
					</div>

					<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
						{site?.copyright && (
							<div className="[&_a]:underline">
								<PortableText value={site.copyright} />
							</div>
						)}

						{site?.bottom?.items?.map((item, i) => (
							<SanityLink
								key={`${item._key}-${i}`}
								link={item as SanityLinkType}
								className="hover:underline"
							/>
						))}
					</div>
				</div>
			</div>
		</footer>
	)
}
