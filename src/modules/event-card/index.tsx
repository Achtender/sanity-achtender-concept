import { PortableText } from 'next-sanity'
import { Module } from '@/modules'
import type { EventCard } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'

export default function ({
	eyebrow,
	intro,
	title,
	dates,
	text,
	highlight,
	highlightText,
	ctas,
	image,
	...props
}: EventCard) {
	return (
		<Module className="section" {...props}>
			<div className="grid items-start gap-8 md:grid-cols-2">
				<div className="space-y-4">
					<Eyebrow value={eyebrow} />
					{intro?.length ? <div className="prose"><PortableText value={intro} /></div> : null}
					{title && <h2 className="h2">{title}</h2>}
					{!!dates?.length && (
						<ul className="space-y-1">
							{dates.map((d, i) => (
								<li key={i} className="font-medium">{d}</li>
							))}
						</ul>
					)}
					{text && <p className="opacity-80">{text}</p>}
					{(highlight || highlightText) && (
						<div className="flex items-baseline gap-3">
							{highlight && <span className="text-5xl font-bold">{highlight}</span>}
							{highlightText && <span className="max-w-xs text-sm opacity-80">{highlightText}</span>}
						</div>
					)}
					<CTAList ctas={ctas} />
				</div>
				{image && (
					<Img
						className="w-full"
						image={image}
						width={800}
						alt={image?.alt ?? title ?? ''}
					/>
				)}
			</div>
		</Module>
	)
}
