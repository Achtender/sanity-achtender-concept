import { PortableText } from 'next-sanity'
import { Module } from '@/modules'
import type { LinkList } from '@/sanity/types'
import Eyebrow from '@/ui/eyebrow'
import SanityLink from '@/ui/sanity-link'

export default function ({ eyebrow, intro, links, ...props }: LinkList) {
	return (
		<Module className="section space-y-6" {...props}>
			{(eyebrow || intro?.length) && (
				<header className="prose">
					<Eyebrow value={eyebrow} />
					<PortableText value={intro ?? []} />
				</header>
			)}
			<ul className="divide-y border-y">
				{links?.map((link, key) => (
					<li key={key}>
						<SanityLink
							link={link as any}
							className="flex items-center justify-between gap-4 py-4 no-underline hover:underline"
						/>
					</li>
				))}
			</ul>
		</Module>
	)
}
