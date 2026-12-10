import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import type { Gallery } from '@/sanity/types'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { imageSizes, Media } from '@/ui/media'
import { ProjectTags, Section, SideLabel } from '@/ui/section'

const Figure = ({ image, size }: { image: any; size: string }) => (
	<Media
		image={image}
		className="overflow-hidden bg-muted"
		imgClassName="h-auto w-full object-cover"
		size={size}
	/>
)

function chunk<T>(items: T[], size: number): T[][] {
	const result: T[][] = []
	for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size))
	return result
}

export default function GalleryModule({
	layout,
	label,
	labelLink,
	images,
	context,
	...props
}: Omit<Gallery, '_type'> & ModuleBaseProps) {
	const media = (images ?? []).filter((image) => image?.asset)
	if (!media.length) return null

	const sideLabel = label ? (
		<div className="col-span-2 flex flex-col gap-1">
			<SideLabel>{label}</SideLabel>
			{labelLink ? <CMSLink link={labelLink as ResolvedLink} /> : null}
		</div>
	) : context.projectTags?.length ? (
		<div className="col-span-2">
			<ProjectTags tags={context.projectTags} />
		</div>
	) : null

	const mode = stegaClean(layout) ?? 'pairs'

	if (mode === 'strip') {
		return (
			<Section {...props}>
				{label ? (
					<div className="wp-row">
						<SideLabel>{label}</SideLabel>
					</div>
				) : null}
				<div className="no-scrollbar w-full overflow-x-auto">
					<ul className="mx-auto flex w-max snap-x gap-6 px-4 md:px-8">
						{media.map((image, index) => (
							<li
								key={image._key ?? index}
								className="w-[220px] shrink-0 snap-start md:w-[280px]"
							>
								<Figure image={image} size="280px" />
							</li>
						))}
					</ul>
				</div>
			</Section>
		)
	}

	if (mode === 'row') {
		return (
			<Section {...props}>
				<div className="wp-row">
					<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
						{media.map((image, index) => (
							<Figure key={image._key ?? index} image={image} size={imageSizes.third} />
						))}
					</div>
				</div>
			</Section>
		)
	}

	if (mode === 'single') {
		return (
			<Section {...props}>
				<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
					{sideLabel}
					<div
						className={cn(
							'col-span-2 flex flex-col gap-y-5',
							sideLabel ? 'md:col-span-10' : 'md:col-span-12 lg:col-span-10',
						)}
					>
						{media.map((image, index) => (
							<Figure key={image._key ?? index} image={image} size={imageSizes.wide} />
						))}
					</div>
				</div>
			</Section>
		)
	}

	// pairs
	if (sideLabel) {
		return (
			<Section {...props}>
				<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
					{sideLabel}
					<div className="col-span-2 flex flex-col gap-y-5 md:col-span-9">
						<div className="page-pattern-grid-reverse gap-y-3!">
							{media.map((image, index) => (
								<Figure key={image._key ?? index} image={image} size={imageSizes.half} />
							))}
						</div>
					</div>
				</div>
			</Section>
		)
	}

	return (
		<Section {...props}>
			<div className="wp-row">
				<div className="grid grid-cols-2 gap-y-3! md:grid-cols-12">
					{chunk(media, 2).map((pair, index) => (
						<div
							key={index}
							className={cn(
								'col-span-2 gap-y-3! md:col-span-11',
								index % 2 === 0
									? 'page-pattern-grid md:col-start-2'
									: 'page-pattern-grid-reverse',
							)}
						>
							{pair.map((image, imageIndex) => (
								<Figure
									key={image._key ?? imageIndex}
									image={image}
									size={imageSizes.half}
								/>
							))}
						</div>
					))}
				</div>
			</div>
		</Section>
	)
}
