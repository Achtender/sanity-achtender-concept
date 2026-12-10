import type { ModuleBaseProps } from '@/modules'
import type { ContactPerson } from '@/sanity/types'
import { ArrowLink } from '@/ui/arrow-link'
import { Media } from '@/ui/media'
import { Section } from '@/ui/section'

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

export default function ContactPersonModule({
	heading,
	people,
	context: _context,
	...props
}: Omit<ContactPerson, '_type'> & ModuleBaseProps) {
	if (!people?.length) return null

	return (
		<Section {...props}>
			<div className="wp-row">
				<div className="grid grid-cols-2 gap-6 md:grid-cols-12">
					<div className="col-span-2 md:col-span-4">
						{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
					</div>
					<ul className="col-span-2 grid grid-cols-1 gap-8 sm:grid-cols-2 md:col-span-8">
						{people.map((person, index) => (
							<li key={person._key ?? index} className="flex flex-col gap-4">
								{person.image?.asset ? (
									<Media
										image={person.image}
										imgClassName="aspect-square w-full max-w-sm object-cover"
										size="(min-width: 960px) 400px, 100vw"
									/>
								) : null}
								<div className="flex flex-col gap-1">
									<p className="font-heading text-xl font-bold">{person.name}</p>
									{person.role ? (
										<p className="text-base text-muted-foreground">{person.role}</p>
									) : null}
								</div>
								<div className="flex flex-col items-start gap-1">
									{person.phone ? (
										<ArrowLink href={telHref(person.phone)}>{person.phone}</ArrowLink>
									) : null}
									{person.email ? (
										<ArrowLink href={`mailto:${person.email}`}>{person.email}</ArrowLink>
									) : null}
								</div>
							</li>
						))}
					</ul>
				</div>
			</div>
		</Section>
	)
}
