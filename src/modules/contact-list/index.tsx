import { PortableText } from 'next-sanity'
import { Module } from '@/modules'
import type { ContactList, Person } from '@/sanity/types'
import Eyebrow from '@/ui/eyebrow'
import Img from '@/ui/img'

export default function ({ eyebrow, intro, people: p, ...props }: ContactList) {
	const people = (p as unknown as Person[]) ?? []

	return (
		<Module className="section space-y-8" {...props}>
			{(eyebrow || intro?.length) && (
				<header className="prose">
					<Eyebrow value={eyebrow} />
					<PortableText value={intro ?? []} />
				</header>
			)}

			<ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
				{people.map((person, key) => (
					<li className="flex items-start gap-4" key={person._id ?? key}>
						{person.image && (
							<Img
								className="size-20 shrink-0 rounded-full object-cover"
								image={person.image}
								width={160}
								alt={person.image?.alt ?? person.name ?? ''}
							/>
						)}
						<div>
							<p className="font-semibold">{person.name}</p>
							{person.title && <p className="text-sm opacity-70">{person.title}</p>}
							<div className="mt-2 grid gap-1 text-sm">
								{person.email && <a href={`mailto:${person.email}`}>{person.email}</a>}
								{person.phone && <a href={`tel:${person.phone.replace(/\s+/g, '')}`}>{person.phone}</a>}
							</div>
						</div>
					</li>
				))}
			</ul>
		</Module>
	)
}
