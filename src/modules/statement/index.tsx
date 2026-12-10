import { PortableText } from 'next-sanity'
import { Module } from '@/modules'
import type { Statement } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import Eyebrow from '@/ui/eyebrow'

export default function ({ eyebrow, content = [], ctas, ...props }: Statement) {
	return (
		<Module className="section space-y-6" {...props}>
			<div className="prose max-w-4xl">
				<Eyebrow value={eyebrow} />
				<PortableText value={content} />
				<CTAList ctas={ctas} />
			</div>
		</Module>
	)
}
