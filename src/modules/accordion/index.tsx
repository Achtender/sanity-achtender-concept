import { stegaClean, toPlainText } from 'next-sanity'
import type { ModuleBaseProps } from '@/modules'
import type { Accordion } from '@/sanity/types'
import { CMSLinkList, type ResolvedLink } from '@/ui/cms-link'
import RichText from '@/ui/rich-text'
import { Section } from '@/ui/section'
import { AccordionList, type AccordionListItem } from './accordion-list'
import { AccordionLinkRow } from './link-row'

export default function AccordionModule({
	heading,
	intro,
	items,
	openFirst,
	structuredData,
	tone,
	context,
	...props
}: Omit<Accordion, '_type'> & ModuleBaseProps) {
	if (!items?.length) return null

	const listItems = items.map((item, index): AccordionListItem => {
		const id = item._key ?? `item-${context.index}-${index}`

		if (stegaClean(item.type) === 'link') {
			return {
				kind: 'link',
				id,
				row: (
					<AccordionLinkRow
						id={id}
						item={{ ...item, link: item.link as ResolvedLink | undefined }}
					/>
				),
			}
		}

		return {
			kind: 'text',
			id,
			title: item.title ?? '',
			meta: item.meta,
			content: (
				<>
					<RichText value={item.content} />
					<CMSLinkList
						links={item.links as ResolvedLink[]}
						className="flex flex-row flex-wrap items-start gap-3 gap-x-6"
					/>
				</>
			),
		}
	})

	// Only the entries that open are questions with an answer; links are left out.
	const questions = items.filter((item) => stegaClean(item.type) !== 'link')
	const faqJsonLd =
		structuredData && questions.length
			? {
					'@context': 'https://schema.org',
					'@type': 'FAQPage',
					mainEntity: questions.map((item) => ({
						'@type': 'Question',
						name: stegaClean(item.title),
						acceptedAnswer: {
							'@type': 'Answer',
							text: item.content ? stegaClean(toPlainText(item.content as any)) : '',
						},
					})),
				}
			: null

	return (
		<Section tone={tone} {...props}>
			<div className="wp-row">
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
					<div className="flex flex-col gap-4 lg:col-span-5 xl:col-span-4">
						{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
						{intro ? (
							<p className="max-w-xl text-base whitespace-pre-line">{intro}</p>
						) : null}
					</div>
					<div className="lg:col-span-7 xl:col-span-8">
						<AccordionList items={listItems} openFirst={openFirst} />
					</div>
				</div>
			</div>
			{faqJsonLd ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
					}}
				/>
			) : null}
		</Section>
	)
}
