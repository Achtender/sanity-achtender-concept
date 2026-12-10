'use client'

import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/ui/primitives/accordion'

export type AccordionListItem =
	| {
			kind: 'text'
			id: string
			title: string
			meta?: string | null
			content: React.ReactNode
	  }
	| {
			/** A link row, rendered on the server and placed between the entries that open. */
			kind: 'link'
			id: string
			row: React.ReactNode
	  }

export function AccordionList({
	items,
	openFirst,
}: {
	items: AccordionListItem[]
	openFirst?: boolean | null
}) {
	const firstText = items.find((item) => item.kind === 'text')

	return (
		<Accordion
			type="multiple"
			defaultValue={openFirst && firstText ? [firstText.id] : []}
			className="w-full border-t border-foreground"
		>
			{items.map((item) =>
				item.kind === 'link' ? (
					<div key={item.id} className="border-b border-foreground">
						{item.row}
					</div>
				) : (
					<AccordionItem
						key={item.id}
						value={item.id}
						className="border-foreground last:border-b"
					>
						<AccordionTrigger className="min-h-21 py-6">
							<span className="flex flex-col gap-1">
								<span className="page-h3">{item.title}</span>
								{item.meta ? (
									<span className="font-body text-base text-muted-foreground">
										{item.meta}
									</span>
								) : null}
							</span>
						</AccordionTrigger>
						<AccordionContent>
							<div className="flex flex-col gap-y-6">{item.content}</div>
						</AccordionContent>
					</AccordionItem>
				),
			)}
		</Accordion>
	)
}
