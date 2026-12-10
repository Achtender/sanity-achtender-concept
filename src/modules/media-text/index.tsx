import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import type { MediaText } from '@/sanity/types'
import { CMSLinkList, type ResolvedLink } from '@/ui/cms-link'
import { imageSizes, Media } from '@/ui/media'
import RichText from '@/ui/rich-text'
import { Section } from '@/ui/section'

export default function MediaTextModule({
	heading,
	content,
	links,
	image,
	imagePosition,
	tone,
	context: _context,
	...props
}: Omit<MediaText, '_type'> & ModuleBaseProps) {
	return (
		<Section tone={tone} {...props}>
			<div className="wp-row">
				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<div
						className={cn(
							'flex flex-col gap-6',
							stegaClean(imagePosition) === 'start' && 'md:order-2',
						)}
					>
						{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
						<div className="flex flex-col gap-4">
							<RichText value={content} />
							<CMSLinkList
								links={links as ResolvedLink[]}
								className="flex flex-row flex-wrap items-start gap-3 gap-x-6"
							/>
						</div>
					</div>
					<div>
						<Media image={image} imgClassName="h-auto w-full" size={imageSizes.half} />
					</div>
				</div>
			</div>
		</Section>
	)
}
