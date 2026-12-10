import { stegaClean } from 'next-sanity'
import { cn } from '@/lib/utils'
import type { ModuleBaseProps } from '@/modules'
import type { ShowcaseCards } from '@/sanity/types'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Media } from '@/ui/media'
import { Section } from '@/ui/section'

const panelToneClassName: Record<string, string> = {
	muted: 'bg-muted',
	cream: 'bg-tone-cream',
	mint: 'bg-tone-mint',
}

/** Heading and intro side by side, then cards with a visual on a light panel. */
export default function ShowcaseCardsModule({
	heading,
	intro,
	items,
	panelTone,
	tone,
	context: _context,
	...props
}: Omit<ShowcaseCards, '_type'> & ModuleBaseProps) {
	if (!items?.length) return null

	const count = items.length
	const panelClassName =
		panelToneClassName[stegaClean(panelTone) ?? 'muted'] ?? panelToneClassName.muted
	// Three cards in a row; two or four in two columns, so no card is left on its own.
	const gridClassName = count === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'
	const imageSize =
		count === 3
			? '(min-width: 1280px) 420px, (min-width: 960px) 320px, (min-width: 592px) 50vw, 100vw'
			: '(min-width: 1280px) 640px, (min-width: 592px) 50vw, 100vw'

	return (
		<Section tone={tone} {...props}>
			{heading || intro ? (
				<div className="wp-row">
					<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
						{heading ? <h2 className="page-h2-balance lg:col-span-6">{heading}</h2> : null}
						{intro ? (
							<p className="max-w-xl text-lg whitespace-pre-line text-muted-foreground lg:col-span-5 lg:col-start-8 lg:pt-2">
								{intro}
							</p>
						) : null}
					</div>
				</div>
			) : null}

			<div className="wp-row">
				<ul className={cn('grid grid-cols-1 gap-x-6 gap-y-12', gridClassName)}>
					{items.map((item, index) => (
						<li key={item._key ?? index} className="h-full">
							<article className="flex h-full flex-col gap-6">
								{/* The visual fills the 3:2 panel; `paper` lays the site's grain over it. */}
								<div className={cn('paper aspect-[3/2] overflow-hidden', panelClassName)}>
									<Media
										image={item.visual}
										alt=""
										fill
										className="absolute inset-0"
										imgClassName="object-cover"
										size={imageSize}
									/>
								</div>

								<div className="flex flex-1 flex-col items-start gap-3">
									<h3 className="page-h3">{item.title}</h3>
									{item.text ? (
										<p className="text-base whitespace-pre-line text-muted-foreground">
											{item.text}
										</p>
									) : null}
									{item.link ? (
										<CMSLink link={item.link as ResolvedLink} className="mt-auto pt-3" />
									) : null}
								</div>
							</article>
						</li>
					))}
				</ul>
			</div>
		</Section>
	)
}
