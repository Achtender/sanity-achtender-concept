import { PortableText, stegaClean } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import CustomHTML from '@/modules/custom-html'
import type { MediaText } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'

export default function ({
	eyebrow,
	content = [],
	ctas,
	image,
	tone,
	...props
}: MediaText) {
	return (
		<Module
			className={cn('py-16 md:py-24', toneClassName(stegaClean(tone)))}
			{...props}
		>
			<div className="section grid items-center gap-8 md:grid-cols-2">
				<figure className={cn(image?.onRight && 'md:order-last')}>
					<Img
						className="w-full"
						image={image}
						width={800}
						alt={image?.alt ?? ''}
					/>
				</figure>

				<div className="prose">
					<Eyebrow value={eyebrow} />
					<PortableText
						value={content}
						components={{
							types: {
								'custom-html': ({ value }) => <CustomHTML {...value} />,
							},
						}}
					/>
					<CTAList ctas={ctas} />
				</div>
			</div>
		</Module>
	)
}
