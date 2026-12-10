import { PortableText, stegaClean } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import CustomHTML from '@/modules/custom-html'
import type { HeroSplit } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'

export default function ({
	eyebrow,
	content = [],
	ctas,
	image,
	variant,
	tone,
	...props
}: HeroSplit) {
	const hasImage = !!image?.asset
	const isHome = stegaClean(variant) === 'home'

	return (
		<Module
			className={cn(
				'relative isolate overflow-hidden py-16 md:py-24',
				toneClassName(stegaClean(tone)),
			)}
			{...props}
		>
			{isHome && <div aria-hidden className="hero-pattern" />}

			<div
				className={cn(
					'section relative grid items-center gap-8',
					hasImage && 'md:grid-cols-2',
				)}
			>
				{hasImage && (
					<figure
						className={cn(
							image?.onRight && 'md:order-last',
							image?.afterContent && 'max-md:order-last',
						)}
					>
						<Img
							className="w-full"
							image={image}
							width={600}
							alt={image?.alt ?? ''}
						/>
					</figure>
				)}

				<header
					className={cn(
						'prose max-w-4xl',
						isHome &&
							'max-w-3xl [&_h1]:text-[clamp(2.75rem,6vw,4.5rem)] [&_h1]:font-black [&_h1]:leading-[1.02] [&_h1]:tracking-[-0.02em] [&_p]:text-xl [&_p]:italic [&_p]:leading-snug',
					)}
				>
					<Eyebrow value={eyebrow} />
					<PortableText
						value={content}
						components={{
							types: {
								'custom-html': ({ value }) => <CustomHTML {...value} />,
							},
						}}
					/>
					<CTAList ctas={ctas} className="max-sm:*:w-full" />
				</header>
			</div>
		</Module>
	)
}
