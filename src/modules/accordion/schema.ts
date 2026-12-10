import { defineArrayMember, defineField } from 'sanity'
import { UlistIcon } from '@sanity/icons/Ulist'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { count } from '@/lib/utils'
import {
	headingField,
	linkField,
	linksField,
	richTextField,
	toneField,
} from '@/sanity/schemaTypes/fragments/fields'

const isLink = ({ parent }: any) => parent?.type !== 'link'
const isText = ({ parent }: any) => parent?.type === 'link'

export default defineModule({
	name: 'accordion',
	title: 'Aufklappliste',
	type: 'object',
	icon: UlistIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		headingField({
			description: 'Z. B. „Häufige Fragen“, „Weiterlesen“, „Wissen zum Nachlesen“',
			group: 'content',
		}),
		defineField({
			name: 'intro',
			title: 'Einleitung',
			description: 'Optional, steht unter der Überschrift.',
			type: 'text',
			rows: 3,
			group: 'content',
		}),
		defineField({
			name: 'items',
			title: 'Einträge',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'item',
					title: 'Eintrag',
					type: 'object',
					fields: [
						defineField({
							name: 'type',
							title: 'Art',
							type: 'string',
							options: {
								list: [
									{ title: 'Aufklappbarer Text', value: 'text' },
									{ title: 'Link', value: 'link' },
								],
								layout: 'radio',
								direction: 'horizontal',
							},
							initialValue: 'text',
						}),
						defineField({
							name: 'title',
							title: 'Titel',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'meta',
							title: 'Zusatzinfo',
							description:
								'Optional, z. B. „Blogartikel · SEO“. Bei Dateien leer lassen: Typ und Größe werden ergänzt.',
							type: 'string',
						}),
						richTextField({ title: 'Inhalt', hidden: isText }),
						linksField({ max: 3, hidden: isText }),
						defineField({
							name: 'description',
							title: 'Beschreibung',
							description: 'Optional, ein bis zwei Sätze.',
							type: 'text',
							rows: 2,
							hidden: isLink,
						}),
						linkField({
							title: 'Ziel',
							description: 'Der Titel ist der Linktext.',
							hidden: isLink,
						}),
					],
					preview: {
						select: { title: 'title', type: 'type' },
						prepare: ({ title, type }) => ({
							title,
							subtitle: type === 'link' ? 'Link' : 'Aufklappbarer Text',
						}),
					},
				}),
			],
			validation: (Rule) => Rule.min(1),
			group: 'content',
		}),
		defineField({
			name: 'openFirst',
			title: 'Ersten Eintrag geöffnet zeigen',
			type: 'boolean',
			initialValue: false,
			group: 'options',
		}),
		defineField({
			name: 'structuredData',
			title: 'Als FAQ für Suchmaschinen auszeichnen',
			description: 'Gibt die Text-Einträge als FAQPage-Daten (schema.org) aus; Links nicht.',
			type: 'boolean',
			initialValue: false,
			group: 'options',
		}),
		toneField(['none', 'cream', 'mint']),
	],
	preview: {
		select: { heading: 'heading', items: 'items' },
		prepare: ({ heading, items }) => ({
			title: heading || count(items, 'Eintrag', 'Einträge'),
			subtitle: 'Aufklappliste',
		}),
	},
})
