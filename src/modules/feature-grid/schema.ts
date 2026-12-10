import { defineArrayMember, defineField } from 'sanity'
import { ThLargeIcon } from '@sanity/icons/ThLarge'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { count } from '@/lib/utils'
import {
	headingField,
	imageField,
	linkField,
	toneField,
} from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'feature-grid',
	title: 'Kachelraster',
	type: 'object',
	icon: ThLargeIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		headingField({ group: 'content' }),
		defineField({ name: 'intro', title: 'Einleitung', type: 'text', rows: 3, group: 'content' }),
		defineField({
			name: 'style',
			title: 'Stil',
			description: 'Bildkarten zeigen das Bild der Kachel; die ganze Karte ist klickbar.',
			type: 'string',
			options: {
				list: [
					{ title: 'Schlicht', value: 'plain' },
					{ title: 'Karten mit Linien', value: 'cards' },
					{ title: 'Bildkarten', value: 'imageCards' },
				],
			},
			initialValue: 'plain',
			group: 'options',
		}),
		defineField({
			name: 'columns',
			title: 'Spalten',
			type: 'string',
			options: { list: ['2', '3'], layout: 'radio' },
			initialValue: '3',
			group: 'options',
		}),
		defineField({
			name: 'items',
			title: 'Kacheln',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'item',
					title: 'Kachel',
					type: 'object',
					fields: [
						defineField({
							name: 'title',
							title: 'Titel',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'badge',
							title: 'Badge',
							description: 'Z. B. „Auf Anfrage“',
							type: 'string',
						}),
						imageField({
							description: 'Nur für Bildkarten. Ohne Bild bleibt die Karte textbasiert.',
						}),
						defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
						linkField(),
					],
					preview: { select: { title: 'title', subtitle: 'text', media: 'image' } },
				}),
			],
			validation: (Rule) => Rule.min(1),
			group: 'content',
		}),
		toneField(['none', 'cream', 'mint']),
	],
	preview: {
		select: { heading: 'heading', items: 'items' },
		prepare: ({ heading, items }) => ({
			title: heading || count(items, 'Kachel', 'Kacheln'),
			subtitle: 'Kachelraster',
		}),
	},
})
