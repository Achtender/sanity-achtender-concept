import Link from 'next/link'
import {
	getDynamicFetchOptions,
	type DynamicFetchOptions,
} from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import { BrandLogo } from '@/ui/brand/brand-logo'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { FormRenderer, type FormDocument } from '@/ui/forms/form-renderer'

export async function DynamicSiteFooter() {
	const { perspective, stega } = await getDynamicFetchOptions()
	return <SiteFooter perspective={perspective} stega={stega} />
}

export async function SiteFooter({ perspective, stega }: DynamicFetchOptions) {
	'use cache'
	const site = await getSite({ perspective, stega })

	const newsletterForm = site?.newsletterForm as FormDocument | null | undefined
	const socialLinks = (site?.social?.items ?? []) as ResolvedLink[]
	const footerNav = (site?.footer?.items ?? []) as ResolvedLink[]
	const legalLinks = (site?.bottom?.items ?? []) as ResolvedLink[]
	const phoneHref = site?.phone?.replace(/[^+\d]/g, '')

	return (
		<footer className="wp-footer mt-10 border-t border-t-foreground">
			<div className="wp-section pt-20! pb-0!">
				<div className="wp-row grid! grid-cols-1 gap-x-6 gap-y-16 lg:grid-cols-12">
					<BrandLogo appearance="narrow" />
				</div>
				<div className="wp-row grid! grid-cols-1 gap-x-6 gap-y-20 lg:grid-cols-12">
					<div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:col-span-5 lg:grid-cols-1 xl:col-span-7 xl:grid-cols-7">
						<div className="flex flex-col gap-10 xl:col-span-4">
							{site?.phone || site?.email ? (
								<div className="flex flex-col gap-3">
									<h2 className="wp-hint sr-only">Kontakt</h2>
									<address className="flex flex-col gap-10 text-base not-italic">
										<div className="flex flex-col gap-2">
											{site.phone && phoneHref ? (
												<a
													href={`tel:${phoneHref}`}
													className="wp-link-button inline-flex w-max items-center font-strong hover:text-primary"
												>
													{site.phone}
												</a>
											) : null}

											{site.email ? (
												<a
													href={`mailto:${site.email}`}
													className="wp-link-button inline-flex w-max items-center font-strong hover:text-primary"
												>
													{site.email}
												</a>
											) : null}
										</div>
									</address>
								</div>
							) : null}

							{socialLinks.length ? (
								<nav aria-label="Social Media">
									<ul className="flex flex-row flex-wrap gap-x-6">
										{socialLinks.map((link, index) => (
											<li key={link._key ?? index}>
												<CMSLink link={link} className="py-3 hover:text-primary" />
											</li>
										))}
									</ul>
								</nav>
							) : null}
						</div>

						{footerNav.length ? (
							<nav
								aria-labelledby="footer-nav-heading"
								className="flex flex-col gap-3 xl:col-span-3"
							>
								<h2 id="footer-nav-heading" className="wp-hint sr-only">
									Navigation
								</h2>
								<ul className="flex flex-col">
									{footerNav.map((link, index) => (
										<li key={link._key ?? index} className="wp-link-button">
											<CMSLink
												link={link}
												appearance="plain"
												className="flex h-8 items-center hover:text-primary"
											/>
										</li>
									))}
								</ul>
							</nav>
						) : null}
					</div>

					<div className="flex flex-col gap-12 lg:col-span-7 xl:col-span-5">
						<div className="grid gap-12">
							{newsletterForm?._id ? (
								<section
									aria-labelledby="footer-newsletter-heading"
									className="flex flex-col gap-3 sm:col-span-2"
								>
									<h2
										id="footer-newsletter-heading"
										className="font-heading text-xl font-bold"
									>
										Newsletter
									</h2>
									<FormRenderer form={newsletterForm} appearance="compact" />
								</section>
							) : null}
						</div>
					</div>
				</div>

				<div className="wp-row pb-6!">
					<div className="flex flex-col justify-between gap-4 font-body text-sm md:flex-row md:flex-wrap md:items-center">
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
							<span className="flex flex-wrap items-center gap-x-2">
								© {new Date().getFullYear()}
								<Link href="/" className="inline-flex items-center hover:text-primary">
									{site?.companyName}
								</Link>
							</span>
						</div>
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
							{legalLinks.length ? (
								<ul className="flex flex-col gap-x-6 sm:flex-row sm:flex-wrap">
									{legalLinks.map((link, index) => (
										<li key={link._key ?? index}>
											<CMSLink
												link={link}
												appearance="plain"
												className="flex items-center hover:text-primary"
											/>
										</li>
									))}
								</ul>
							) : null}
						</div>
					</div>
				</div>
			</div>
		</footer>
	)
}
