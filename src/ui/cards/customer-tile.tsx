import { Media } from '@/ui/media'

export type CustomerTileData = {
	_id: string
	name?: string | null
	location?: string | null
	url?: string | null
	logo?: any
}

const focusRing =
	'group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2'

/** Customer logo; name and location appear on hover and focus. */
export function CustomerTile({ customer }: { customer: CustomerTileData }) {
	const label = customer.location
		? `${customer.name}, ${customer.location}`
		: (customer.name ?? '')

	const inner = (
		<div className="relative aspect-video w-full overflow-hidden">
			<Media
				image={customer.logo}
				alt={customer.name ?? ''}
				imgClassName="aspect-video w-full object-contain"
				size="(min-width: 1280px) 300px, (min-width: 960px) 25vw, 50vw"
				quality={50}
			/>
			<div className="absolute inset-0 flex flex-col bg-black p-4 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
				<span className="text-base leading-tight font-strong text-white">
					{customer.name}
				</span>
				{customer.location ? (
					<span className="mt-1 text-base leading-tight text-white">
						{customer.location}
					</span>
				) : null}
			</div>
		</div>
	)

	return (
		<li>
			{customer.url ? (
				<a
					href={customer.url}
					target="_blank"
					rel="noreferrer"
					aria-label={label}
					className={focusRing}
				>
					{inner}
				</a>
			) : (
				<div className="group">{inner}</div>
			)}
		</li>
	)
}
