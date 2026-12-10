import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import { Module, type ModuleBaseProps } from '@/modules'
import type { DynamicFetchOptions } from '@/sanity/lib/live'
import { getSite } from '@/sanity/lib/queries'
import type { Hero } from '@/sanity/types'
import { HintScrollDown } from '@/ui/brand/hint-scroll-down'
import { HintStartProject } from '@/ui/brand/hint-start-project'
import { PageBackground } from '@/ui/brand/page-background'
import { Breadcrumbs } from '@/ui/breadcrumbs'
import { resolveHref } from '@/ui/cms-link'
import RichText, { HeadlineText, hasRichText } from '@/ui/rich-text'

type Props = Omit<Hero, '_type'> & ModuleBaseProps & DynamicFetchOptions

const titleClassName: Record<string, string> = {
	display: 'page-text-display -ml-1.5',
	dense: 'page-h1-dense',
	excerpt: 'page-h1-excerpt',
	home: 'pb-0',
}

export default async function HeroModule(props: Props) {
	const site = await getSite({ perspective: props.perspective, stega: props.stega })
	const badgeHref = resolveHref(site?.projectBadgeLink as any) ?? '/projekt-starten/'
	const variant = stegaClean(props.variant) ?? 'display'

	if (variant === 'home') return <HomeHero {...props} badgeHref={badgeHref} />

	const {
		title,
		textColumns,
		aside,
		showProjectBadge,
		background,
		context,
		_key,
		_type,
		attributes,
	} = props
	const moduleProps = { _key, _type, attributes }
	const breadcrumbs = context.breadcrumbs ?? []
	const hasAside = hasRichText(aside)
	const bg = stegaClean(background)

	const heading = (
		<div className="wp-row">
			<div className="relative grid grid-cols-2 gap-6 md:grid-cols-12">
				<div
					className={cn(
						'col-span-2',
						hasAside ? 'md:col-span-8 lg:col-span-9' : 'md:col-span-10 lg:col-span-9',
					)}
				>
					<h1 className={titleClassName[variant] ?? titleClassName.display}>
						<HeadlineText value={title} />
					</h1>
				</div>
				{showProjectBadge !== false ? (
					<HintStartProject href={badgeHref} className="hidden lg:block" />
				) : null}
				{hasAside ? (
					<div className="col-span-2 flex min-h-full flex-col justify-end md:col-span-4 lg:col-span-3">
						<RichText value={aside} />
					</div>
				) : null}
			</div>
		</div>
	)

	const columns = textColumns?.length ? (
		<div className="wp-row mt-2.5">
			<div className="wp-post-text-columns">
				{textColumns.map((column, index) => (
					<p key={column._key ?? index} className="text-base whitespace-pre-line">
						{column.text}
					</p>
				))}
			</div>
		</div>
	) : null

	if (bg === 'mint') {
		return (
			<Module as="div" className="contents" {...moduleProps}>
				<div className="wp-section pb-0">
					<div className="wp-row">
						<Breadcrumbs items={breadcrumbs} />
					</div>
				</div>
				<div className="wp-section">
					<div className="page-bg-form-card relative flex min-h-80 w-full flex-col items-center justify-center gap-6 overflow-hidden py-20">
						<PageBackground variant="form-card" />
						<div className="relative z-0 flex w-full flex-col items-center gap-6">
							{heading}
							{columns}
						</div>
					</div>
				</div>
			</Module>
		)
	}

	if (bg === 'cream') {
		return (
			<Module as="div" className="wp-section pt-0!" {...moduleProps}>
				<div className="page-bg-header relative -mt-20 flex w-full flex-col items-center pt-20 pb-10">
					<PageBackground variant="header" />
					<div className="wp-section relative z-0">
						<div className="wp-row">
							<Breadcrumbs items={breadcrumbs} />
						</div>
						{heading}
						{columns}
					</div>
				</div>
			</Module>
		)
	}

	return (
		<Module as="div" className="wp-section" {...moduleProps}>
			<div className="wp-row">
				<Breadcrumbs items={breadcrumbs} />
			</div>
			{heading}
			{columns}
		</Module>
	)
}

/** The large header of the home page with background gradient and scroll hint. */
function HomeHero({
	title,
	tagline,
	showProjectBadge,
	badgeHref,
	_key,
	_type,
	attributes,
}: Props & { badgeHref: string }) {
	return (
		<Module as="div" className="contents" _key={_key} _type={_type} attributes={attributes}>
			<div className="wp-section pt-0!">
				<div className="page-bg-header relative -mt-20 w-full pt-20">
					<PageBackground variant="header" />
					<div className="wp-section" aria-hidden>
						<div className="wp-row">
							<div className="mt-8 h-5 md:mt-10 lg:mt-24" />
						</div>
					</div>

					<div className="wp-section py-0!">
						<div className="relative flex w-full flex-col items-center">
							<div className="wp-row">
								<div className="page-header-height relative flex flex-col justify-between pb-20">
									<h1 className={titleClassName.home}>
										<HeadlineText value={title} lineClassName="page-text-display-xl" />
									</h1>

									<div className="hidden sm:block">
										<HintScrollDown />
									</div>

									{tagline ? (
										<div className="flex w-full flex-col">
											<div className="grid grid-cols-1 lg:grid-cols-12">
												<div className="flex min-h-full flex-col gap-7 lg:col-span-6 lg:col-start-7 xl:col-span-5 xl:col-start-8">
													<p className="font-heading text-2xl leading-[1.3] font-medium whitespace-pre-line italic">
														{tagline}
													</p>
												</div>
											</div>
										</div>
									) : null}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{showProjectBadge !== false ? (
				<div className="wp-section pb-0!">
					<div className="wp-row">
						<div className="relative w-full">
							<HintStartProject href={badgeHref} />
						</div>
					</div>
				</div>
			) : null}
		</Module>
	)
}
