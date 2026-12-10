import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import { Module, type ModuleBaseProps } from '@/modules'
import type { DynamicFetchOptions } from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import type { CallToAction } from '@/sanity/types'
import { ArrowLink } from '@/ui/arrow-link'
import { PageBackground } from '@/ui/brand/page-background'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import RichText from '@/ui/rich-text'

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

type Props = Partial<Omit<CallToAction, '_type'>> &
	Partial<ModuleBaseProps> &
	DynamicFetchOptions

/** "Bereit für den nächsten Schritt?" – texts default to the site settings. */
export default async function CallToActionModule({
	tone,
	useDefaults,
	heading,
	text,
	links,
	showContact,
	context,
	perspective,
	stega,
	_key,
	_type,
	attributes,
}: Props) {
	const site = await getSite({ perspective, stega })
	const defaults = site?.projectCta
	const withDefaults = useDefaults !== false

	const title = withDefaults ? defaults?.heading : heading
	const body = withDefaults ? defaults?.text : text
	const linkRows = (
		withDefaults ? (defaults?.link ? [defaults.link] : []) : (links ?? [])
	) as ResolvedLink[]

	const isDark = stegaClean(tone) !== 'light'
	const headingId = `cta-${_key ?? context?.index ?? 'footer'}`
	// `!` because `.wp-link-button` sets the text colour as well.
	const linkClassName = isDark
		? 'text-primary-foreground! hover:text-primary-foreground/70!'
		: undefined

	return (
		<Module
			as="div"
			className={cn('wp-section pb-0!', isDark && '-mb-10')}
			_key={_key}
			_type={_type}
			attributes={attributes}
		>
			<section
				aria-labelledby={title ? headingId : undefined}
				className={cn(
					'wp-section relative overflow-hidden py-20!',
					isDark ? 'bg-tone-dark text-primary-foreground' : 'page-bg-header',
				)}
			>
				{!isDark ? <PageBackground variant="call-to-action" /> : null}

				{title ? (
					<div className="wp-row z-0">
						<h2 id={headingId} className={isDark ? 'page-h2-small' : 'page-h2-balance'}>
							{title}
						</h2>
					</div>
				) : null}

				<div className="wp-row z-0">
					<div className="flex flex-col gap-10">
						{body?.length ? (
							<div className="max-w-130">
								<RichText value={body} className={cn(isDark && 'prose-invert')} />
							</div>
						) : null}

						<div className="flex flex-row flex-wrap items-center gap-x-6 gap-y-2">
							{linkRows.map((link, index) => (
								<CMSLink key={link._key ?? index} link={link} className={linkClassName} />
							))}
							{showContact !== false && site?.phone ? (
								<ArrowLink href={telHref(site.phone)} className={linkClassName}>
									{site.phone}
								</ArrowLink>
							) : null}
							{showContact !== false && site?.email ? (
								<ArrowLink href={`mailto:${site.email}`} className={linkClassName}>
									{site.email}
								</ArrowLink>
							) : null}
						</div>
					</div>
				</div>
			</section>
		</Module>
	)
}
