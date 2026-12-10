import { defineArrayMember, defineField } from 'sanity'
import { BlockElementIcon } from '@sanity/icons/BlockElement'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	blockText,
	headlineField,
	richTextField,
} from '@/sanity/schemaTypes/fragments/fields'

const notHome = ({ parent }: any) => parent?.variant === 'home'
const onlyHome = ({ parent }: any) => parent?.variant !== 'home'

const variants = [
	{ title: 'Große Überschrift', value: 'display' },
	{ title: 'Kompakte Überschrift', value: 'dense' },
	{ title: 'Einleitungstext als Überschrift', value: 'excerpt' },
	{ title: 'Startseite', value: 'home' },
]

export default defineModule({
	name: 'hero',
	title: 'Seitenkopf',
	type: 'object',
	icon: BlockElementIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({
			name: 'variant',
			title: 'Darstellung',
			type: 'string',
			options: {
				list: variants,
			},
			initialValue: 'display',
			validation: (Rule) => Rule.required(),
			group: 'content',
		}),
		headlineField({ group: 'content', validation: (Rule: any) => Rule.required() }),
		defineField({
			name: 'tagline',
			title: 'Leitsatz',
			description: 'Kursiver Text unten rechts im Seitenkopf der Startseite.',
			type: 'text',
			rows: 3,
			hidden: onlyHome,
			group: 'content',
		}),
		defineField({
			name: 'textColumns',
			title: 'Textspalten',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'column',
					title: 'Spalte',
					type: 'object',
					fields: [defineField({ name: 'text', title: 'Text', type: 'text', rows: 5 })],
					preview: { select: { title: 'text' } },
				}),
			],
			validation: (Rule) => Rule.max(3),
			hidden: notHome,
			group: 'content',
		}),
		richTextField({
			name: 'aside',
			title: 'Seitenspalte',
			description: 'Z. B. Adresse und Kontaktdaten neben der Überschrift.',
			variant: 'simple',
			hidden: notHome,
			group: 'content',
		}),
		defineField({
			name: 'showProjectBadge',
			title: 'Runden „Projekt starten“-Button zeigen',
			type: 'boolean',
			initialValue: true,
			group: 'options',
		}),
		defineField({
			name: 'background',
			title: 'Hintergrund',
			type: 'string',
			options: {
				list: [
					{ title: 'Weiß', value: 'none' },
					{ title: 'Creme mit Verlauf', value: 'cream' },
					{ title: 'Mint mit Struktur', value: 'mint' },
				],
				layout: 'radio',
			},
			initialValue: 'none',
			hidden: notHome,
			group: 'options',
		}),
	],
	preview: {
		select: { title: 'title', variant: 'variant' },
		prepare: ({ title, variant }) => ({
			title: blockText(title) || 'Seitenkopf',
			subtitle: `Seitenkopf (${variants.find((item) => item.value === (variant ?? 'display'))?.title ?? variant})`,
		}),
	},
})
