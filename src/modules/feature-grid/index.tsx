import { stegaClean } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import type { FeatureGrid } from '@/sanity/types'
import SanityLink, { type SanityLinkType } from '@/ui/sanity-link'
import Img from '@/ui/img'

type Item = NonNullable<FeatureGrid['items']>[number]

function ctaClassName(theme?: string | null) {
	switch (stegaClean(theme)) {
		case 'action':
			return 'action'
		case 'action-outline':
			return 'action-outline'
		case 'ghost':
			return 'ghost'
		case 'link':
			return 'link'
		default:
			return 'link'
	}
}

function ItemLink({ cta }: { cta?: Item['cta'] }) {
	const link = cta?.link as SanityLinkType | undefined
	if (!link) return null
	return <SanityLink link={link} className={ctaClassName(cta?.theme)} />
}

function Badge({ children }: { children: React.ReactNode }) {
	return (
		<span className="w-fit border border-current px-3 py-1 text-sm font-bold uppercase">
			{children}
		</span>
	)
}

function ImageCard({
	item,
	imageWidth,
}: {
	item: Item
	imageWidth: number
}) {
	const link = item.cta?.link as SanityLinkType | undefined
	const label = link?.label

	return (
		<article className="group relative flex h-full flex-col gap-6">
			<div className="flex flex-1 flex-col items-start gap-3">
				{item.badge && <Badge>{item.badge}</Badge>}
				<h3 className="h3">
					{link ? (
						<SanityLink
							link={link}
							className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:underline"
						>
							{item.title}
						</SanityLink>
					) : (
						item.title
					)}
				</h3>
				{item.text && (
					<p className="whitespace-pre-line">{item.text}</p>
				)}
				{link && label && (
					<span
						aria-hidden
						className="link mt-auto inline-flex items-center gap-2 pt-2 group-hover:decoration-2"
					>
						<span className="transition-transform duration-200 group-hover:rotate-45">
							↗
						</span>
						<span>{label}</span>
					</span>
				)}
			</div>

			{item.image?.asset && (
				<figure className="overflow-hidden bg-black/5">
					<Img
						className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
						image={item.image}
						width={imageWidth}
						alt={item.image.alt ?? ''}
					/>
				</figure>
			)}
		</article>
	)
}

export default function ({
	heading,
	intro,
	items,
	style: s = 'plain',
	columns = '3',
	tone,
	...props
}: FeatureGrid) {
	const style = stegaClean(s)
	if (!items?.length) return null

	const gridColumns =
		columns === '2' ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
	const imageWidth = columns === '2' ? 800 : 560

	return (
		<Module className={cn('py-16 md:py-20', toneClassName(tone))} {...props}>
			<div className="section space-y-10">
				{(heading || intro) && (
					<div className={cn('space-y-4', style === 'plain' && 'max-w-3xl')}>
						{heading && <h2 className="h2 text-balance">{heading}</h2>}
						{intro && (
							<p className="max-w-3xl whitespace-pre-line">{intro}</p>
						)}
					</div>
				)}

				{style === 'imageCards' ? (
					<ul className={cn('grid grid-cols-1 gap-x-6 gap-y-10', gridColumns)}>
						{items.map((item, i) => (
							<li key={`${item._key}-${i}`} className="h-full">
								<ImageCard item={item} imageWidth={imageWidth} />
							</li>
						))}
					</ul>
				) : style === 'cards' ? (
					<ul className={cn('grid grid-cols-1 gap-6', gridColumns)}>
						{items.map((item, i) => (
							<li key={`${item._key}-${i}`} className="h-full">
								<article className="flex h-full flex-col gap-4 border border-stroke p-6">
									<div className="flex flex-col items-start gap-2">
										<h3 className="h3">
											{item.cta?.link ? (
												<SanityLink
													link={item.cta.link as SanityLinkType}
													className="hover:underline"
												>
													{item.title}
												</SanityLink>
											) : (
												item.title
											)}
										</h3>
										{item.badge && <Badge>{item.badge}</Badge>}
									</div>
									{item.text && (
										<p className="whitespace-pre-line">{item.text}</p>
									)}
									{item.cta?.link && (
										<div className="mt-auto">
											<ItemLink cta={item.cta} />
										</div>
									)}
								</article>
							</li>
						))}
					</ul>
				) : (
					<div className={cn('grid grid-cols-1 gap-6', gridColumns)}>
						{items.map((item, i) => (
							<div key={`${item._key}-${i}`} className="flex flex-col gap-2">
								<div className="flex flex-col items-start gap-2">
									{item.badge && <Badge>{item.badge}</Badge>}
									<h3 className="h4">{item.title}</h3>
								</div>
								{item.text && (
									<p className="whitespace-pre-line">{item.text}</p>
								)}
								{item.cta?.link && <ItemLink cta={item.cta} />}
							</div>
						))}
					</div>
				)}
			</div>
		</Module>
	)
}
