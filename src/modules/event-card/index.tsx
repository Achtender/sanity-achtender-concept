import { Module, type ModuleBaseProps } from '@/modules'
import type { EventCard } from '@/sanity/types'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Media } from '@/ui/media'

/** "Nächstes Linsenessen – sei dabei!" card. */
export default function EventCardModule({
	heading,
	dates,
	text,
	highlight,
	highlightText,
	link,
	image,
	context: _context,
	...props
}: Omit<EventCard, '_type'> & ModuleBaseProps) {
	return (
		<Module className="wp-section" {...props}>
			<div className="wp-row">
				<div className="paper bg-tone-mint p-8">
					<div className="relative flex flex-col gap-8 md:h-[440px] lg:h-[500px]">
						<div className="top-0 left-0 md:absolute md:max-w-[360px]">
							{dates ? (
								<p className="font-heading text-2xl leading-[1.2em] font-bold whitespace-pre-line">
									{dates}
								</p>
							) : null}
						</div>

						{image?.asset ? (
							<Media
								image={image}
								alt=""
								className="place-self-center md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
								imgClassName="h-auto w-full max-w-96 object-contain md:h-72 md:w-72 lg:h-96 lg:w-96"
								size="(min-width: 1280px) 384px, (min-width: 960px) 288px, 100vw"
							/>
						) : null}

						<div className="top-0 right-0 flex w-full flex-col gap-6 md:absolute md:max-w-[300px]">
							{highlight ? (
								<p className="font-heading text-5xl font-bold">{highlight}</p>
							) : null}
							{highlightText ? (
								<p className="font-heading text-2xl font-bold whitespace-pre-line">
									{highlightText}
								</p>
							) : null}
							{link ? <CMSLink link={link as ResolvedLink} /> : null}
						</div>

						<div className="bottom-0 left-0 w-full md:absolute md:max-w-[300px]">
							<h2 className="text-4xl font-bold md:text-5xl">{heading}</h2>
						</div>

						{text ? (
							<div className="right-0 bottom-0 w-full md:absolute md:max-w-[300px]">
								<p className="text-base whitespace-pre-line">{text}</p>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</Module>
	)
}
