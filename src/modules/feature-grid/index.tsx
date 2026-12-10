import { stegaClean } from 'next-sanity'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import type { FeatureGrid } from '@/sanity/types'
import { ArrowIcon } from '@/ui/arrow-link'
import { CMSLink, resolveHref, type ResolvedLink } from '@/ui/cms-link'
import { imageSizes, Media } from '@/ui/media'
import { Badge, Section } from '@/ui/section'

type FeatureItem = NonNullable<FeatureGrid['items']>[number]

/**
 * Card with an image, used for the main offers. The title is the only link and covers the
 * whole card, so the card has one tab stop and a clear accessible name. The link label is
 * shown as a visual call to action below the text.
 */
function ImageCard({ item, columns }: { item: FeatureItem; columns?: string }) {
	const link = item.link as ResolvedLink | undefined
	const href = resolveHref(link)
	const isFile = stegaClean(link?.type) === 'file'
	const newTab = Boolean(link?.newTab)
	const linkProps = {
		className:
			'after:absolute after:inset-0 after:content-[""] focus-visible:outline-none group-hover:text-primary',
		target: newTab ? '_blank' : undefined,
		rel: newTab ? 'noopener noreferrer' : undefined,
	}

	return (
		<article
			className={cn(
				'group relative flex h-full flex-col gap-6',
				// The focus ring of the stretched title link is drawn around the whole card.
				'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-foreground',
			)}
		>
			<div className="flex flex-1 flex-col items-start gap-3">
				{item.badge ? <Badge>{item.badge}</Badge> : null}
				<h3 className="page-h2-small">
					{href ? (
						isFile ? (
							<a href={href} {...linkProps}>
								{item.title}
							</a>
						) : (
							<Link href={href} {...linkProps}>
								{item.title}
							</Link>
						)
					) : (
						item.title
					)}
				</h3>
				{item.text ? <p className="text-base whitespace-pre-line">{item.text}</p> : null}
				{href && link?.label ? (
					<span
						aria-hidden
						className="wp-link-button mt-auto gap-2.5 pt-2 transition-colors duration-200 group-hover:text-primary"
					>
						<span className="transition-transform duration-200 ease-in-out group-hover:rotate-45 group-has-[a:focus-visible]:rotate-45">
							<ArrowIcon />
						</span>
						<span>{link.label}</span>
					</span>
				) : null}
			</div>

			{item.image?.asset ? (
				<div className="overflow-hidden bg-muted">
					<Media
						image={item.image}
						alt=""
						imgClassName="aspect-video w-full object-cover transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100"
						size={columns === '2' ? imageSizes.half : imageSizes.third}
					/>
				</div>
			) : null}
		</article>
	)
}

export default function FeatureGridModule({
	heading,
	intro,
	style,
	columns,
	items,
	tone,
	context: _context,
	...props
}: Omit<FeatureGrid, '_type'> & ModuleBaseProps) {
	if (!items?.length) return null

	const cols = stegaClean(columns) ?? '3'
	const mode = stegaClean(style) ?? 'plain'
	const gridColumns = cols === '2' ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
	const gridTextColumns =
		cols === '2' ? 'wp-post-text-columns' : 'md:grid-cols-2 lg:grid-cols-3'

	return (
		<Section tone={tone} {...props}>
			{heading || intro ? (
				<div className="wp-row">
					{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
					{intro ? <p className="max-w-3xl text-base whitespace-pre-line">{intro}</p> : null}
				</div>
			) : null}

			<div className="wp-row">
				{mode === 'imageCards' ? (
					<ul className={cn('grid grid-cols-1 gap-x-6 gap-y-10', gridColumns)}>
						{items.map((item, index) => (
							<li key={item._key ?? index} className="h-full">
								<ImageCard item={item} columns={cols} />
							</li>
						))}
					</ul>
				) : mode === 'cards' ? (
					<ul className={cn('grid grid-cols-1 gap-6', gridTextColumns)}>
						{items.map((item, index) => {
							const link = item.link as ResolvedLink | undefined
							const href = resolveHref(link)
							return (
								<li key={item._key ?? index} className="h-full">
									<article className="flex h-full flex-col gap-4 border-black">
										<div className="flex flex-col items-start gap-2">
											<h3 className="page-h2-small">
												{href ? (
													<Link href={href} className="underline-offset-4 hover:underline">
														{item.title}
													</Link>
												) : (
													item.title
												)}
											</h3>
											{item.badge ? <Badge>{item.badge}</Badge> : null}
										</div>
										{item.text ? (
											<p className="text-base whitespace-pre-line">{item.text}</p>
										) : null}
										{link ? <CMSLink link={link} className="mt-auto" /> : null}
									</article>
								</li>
							)
						})}
					</ul>
				) : (
					<div className={cn('grid grid-cols-1 gap-6', gridTextColumns)}>
						{items.map((item, index) => (
							<div key={item._key ?? index} className="flex flex-col gap-2">
								<div className="flex flex-col items-start gap-2">
									{item.badge ? <Badge>{item.badge}</Badge> : null}
									<h3 className="text-lg font-bold lg:text-xl">{item.title}</h3>
								</div>
								{item.text ? (
									<p className="text-base whitespace-pre-line">{item.text}</p>
								) : null}
								{item.link ? <CMSLink link={item.link as ResolvedLink} /> : null}
							</div>
						))}
					</div>
				)}
			</div>
		</Section>
	)
}
