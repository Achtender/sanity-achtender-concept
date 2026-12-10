import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import type { TextBlock } from '@/sanity/types'
import { CMSLinkList, type ResolvedLink } from '@/ui/cms-link'
import { imageSizes, Media } from '@/ui/media'
import RichText from '@/ui/rich-text'
import { Badge, Section, SideLabel } from '@/ui/section'

/** A row of images below the text: 1 fills the width, 2 side by side, 3 and more in a grid. */
function ImageRow({ images }: { images: any[] }) {
	const count = images.length
	const size =
		count === 1 ? imageSizes.wide : count === 2 ? imageSizes.half : imageSizes.third

	return (
		<div
			className={cn(
				'grid grid-cols-1 gap-6',
				count > 1 && 'sm:grid-cols-2',
				count > 2 && 'lg:grid-cols-3',
			)}
		>
			{images.map((image, index) => (
				<Media
					key={image._key ?? index}
					image={image}
					className="overflow-hidden bg-muted"
					imgClassName="h-auto w-full object-cover"
					size={size}
				/>
			))}
		</div>
	)
}

export default function TextBlockModule({
	layout,
	label,
	heading,
	badge,
	columns,
	links,
	images,
	tone,
	context: _context,
	...props
}: Omit<TextBlock, '_type'> & ModuleBaseProps) {
	const isDark = stegaClean(tone) === 'dark'
	const columnCount = columns?.length ?? 0
	const media = (images ?? []).filter((image) => image?.asset)
	const imageRow = media.length ? <ImageRow images={media} /> : null

	const renderColumns = (className: string) =>
		columnCount ? (
			<div className={className}>
				{columns!.map((column, index) => (
					<div key={column._key ?? index} className="flex flex-col gap-4">
						<RichText
							value={column.content}
							className={cn(isDark && 'prose-invert')}
						/>
						<CMSLinkList
							links={column.links as ResolvedLink[]}
							className="flex flex-row flex-wrap items-start gap-3 gap-x-6"
						/>
					</div>
				))}
			</div>
		) : null

	const headingElement = heading ? (
		<div className="flex flex-col items-start gap-4">
			{badge ? <Badge>{badge}</Badge> : null}
			<h2 className="page-h2-balance">{heading}</h2>
		</div>
	) : badge ? (
		<Badge>{badge}</Badge>
	) : null

	const linkList = <CMSLinkList links={links as ResolvedLink[]} />
	const mode = stegaClean(layout) ?? 'sideHeading'

	if (mode === 'sideLabel') {
		return (
			<Section tone={tone} {...props}>
				<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
					<div className="col-span-2">
						{label ? <SideLabel>{label}</SideLabel> : null}
					</div>
					<div className="col-span-2 flex flex-col gap-y-5 md:col-span-10">
						{headingElement ? <div className="md:w-2/3">{headingElement}</div> : null}
						{renderColumns(
							cn(
								'grid gap-6',
								columnCount > 1 && 'md:grid-cols-2',
								columnCount > 2 && 'lg:grid-cols-3',
							),
						)}
						{linkList}
						{imageRow}
					</div>
				</div>
			</Section>
		)
	}

	if (mode === 'split') {
		return (
			<Section tone={tone} {...props}>
				<div className="wp-row">
					<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
						<div>{headingElement}</div>
						<div className="flex flex-col gap-6 lg:col-span-2">
							{renderColumns(
								cn('grid grid-cols-1 gap-6', columnCount > 1 && 'lg:grid-cols-2'),
							)}
							{linkList}
							{imageRow}
						</div>
					</div>
				</div>
			</Section>
		)
	}

	if (mode === 'stacked') {
		return (
			<Section tone={tone} {...props}>
				{headingElement ? <div className="wp-row">{headingElement}</div> : null}
				<div className="wp-row">
					{renderColumns(
						cn(
							'grid grid-cols-1 gap-6',
							columnCount > 1 && 'md:grid-cols-2',
							columnCount > 2 && 'lg:grid-cols-3',
						),
					)}
					{linkList}
				</div>
				{imageRow ? <div className="wp-row">{imageRow}</div> : null}
			</Section>
		)
	}

	// sideHeading
	return (
		<Section tone={tone} {...props}>
			<div className="wp-row">
				<div className="grid grid-cols-2 gap-6 md:grid-cols-12">
					<div className="col-span-2 md:col-span-4">{headingElement}</div>
					<div className="col-span-2 flex flex-col gap-6 md:col-span-8 md:pt-4">
						{renderColumns(
							cn('grid grid-cols-1 gap-6', columnCount > 1 && 'md:grid-cols-2'),
						)}
						{linkList}
						{imageRow}
					</div>
				</div>
			</div>
		</Section>
	)
}
