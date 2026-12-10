import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import type { ShowcaseCards } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Img from '@/ui/img'

const panelClassName: Record<string, string> = {
	muted: 'bg-black/5',
	cream: 'bg-[#f4f0e6]',
	mint: 'bg-[#e6f2e9]',
}

export default function ({
	heading,
	intro,
	items,
	panelTone = 'muted',
	tone,
	...props
}: ShowcaseCards) {
	if (!items?.length) return null

	const count = items.length
	const gridClassName =
		count === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'

	return (
		<Module className={cn('py-16 md:py-20', toneClassName(tone))} {...props}>
			<div className="section space-y-12">
				{(heading || intro) && (
					<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
						{heading && (
							<h2 className="h2 text-balance lg:col-span-6">{heading}</h2>
						)}
						{intro && (
							<p className="max-w-xl whitespace-pre-line text-lg opacity-70 lg:col-span-5 lg:col-start-8 lg:pt-2">
								{intro}
							</p>
						)}
					</div>
				)}

				<ul className={cn('grid grid-cols-1 gap-x-6 gap-y-12', gridClassName)}>
					{items.map((item, i) => (
						<li key={`${item._key}-${i}`} className="h-full">
							<article className="flex h-full flex-col gap-6">
								<figure
									className={cn(
										'aspect-[3/2] overflow-hidden',
										panelClassName[panelTone] ?? panelClassName.muted,
									)}
								>
									<Img
										className="size-full object-cover"
										image={item.visual}
										width={count === 3 ? 560 : 800}
										alt={item.visual?.alt ?? ''}
									/>
								</figure>

								<div className="flex flex-1 flex-col items-start gap-3">
									<h3 className="h3">{item.title}</h3>
									{item.text && (
										<p className="whitespace-pre-line opacity-70">
											{item.text}
										</p>
									)}
									<CTAList ctas={item.cta ? [item.cta] : undefined} className="mt-auto pt-3" />
								</div>
							</article>
						</li>
					))}
				</ul>
			</div>
		</Module>
	)
}
