import { defineArrayMember, defineField } from 'sanity'
import { StackCompactIcon } from '@sanity/icons/StackCompact'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	imageField,
	linkField,
	toneField,
} from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'showcase-cards',
	title: 'Karten mit Visual',
	type: 'object',
	icon: StackCompactIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		headingField({ group: 'content' }),
		defineField({
			name: 'intro',
			title: 'Einleitung',
			description: 'Optional, steht rechts neben der Überschrift.',
			type: 'text',
			rows: 3,
			group: 'content',
		}),
		defineField({
			name: 'items',
			title: 'Karten',
			description: 'Drei Karten stehen nebeneinander, zwei oder vier in zwei Spalten.',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'item',
					title: 'Karte',
					type: 'object',
					fields: [
						imageField({
							name: 'visual',
							title: 'Visual',
							description: 'Füllt die Fläche im Format 3:2.',
						}),
						defineField({
							name: 'title',
							title: 'Titel',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({ name: 'text', title: 'Text', type: 'text', rows: 4 }),
						linkField(),
					],
					preview: { select: { title: 'title', media: 'visual' } },
				}),
			],
			validation: (Rule) => Rule.min(2).max(4),
			group: 'content',
		}),
		defineField({
			name: 'panelTone',
			title: 'Farbe der Bildflächen',
			type: 'string',
			options: {
				list: [
					{ title: 'Grau', value: 'muted' },
					{ title: 'Creme', value: 'cream' },
					{ title: 'Mint', value: 'mint' },
				],
			},
			initialValue: 'muted',
			group: 'options',
		}),
		toneField(['none', 'cream', 'mint']),
	],
	preview: {
		select: { title: 'heading' },
		prepare: ({ title }) => ({ title: title || 'Karten', subtitle: 'Karten mit Visual' }),
	},
})
