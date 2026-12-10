import { defineArrayMember, defineField } from 'sanity'
import { TfiLayoutGrid3Alt } from 'react-icons/tfi'
import { count } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'showcase-cards',
	title: 'Showcase cards',
	type: 'object',
	icon: TfiLayoutGrid3Alt,
	groups: [
		{ name: 'content', default: true },
		{ name: 'items' },
		{ name: 'options' },
	],
	fields: [
		defineField({
			name: 'heading',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'intro',
			type: 'text',
			rows: 3,
			group: 'content',
		}),
		defineField({
			name: 'items',
			type: 'array',
			description: 'Three cards in a row; two or four in two columns.',
			validation: (Rule) => Rule.min(2).max(4),
			of: [
				defineArrayMember({
					name: 'card',
					type: 'object',
					fields: [
						defineField({
							name: 'visual',
							type: 'image',
							options: {
								hotspot: true,
								metadata: ['lqip'],
							},
							fields: [
								defineField({
									name: 'alt',
									type: 'string',
								}),
							],
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'title',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'text',
							type: 'text',
							rows: 3,
						}),
						defineField({
							name: 'cta',
							title: 'Call-to-action',
							type: 'cta',
						}),
					],
					preview: {
						select: {
							title: 'title',
							subtitle: 'text',
							media: 'visual',
						},
					},
				}),
			],
			group: 'items',
		}),
		defineField({
			name: 'panelTone',
			title: 'Visual panel color',
			type: 'string',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Grey', value: 'muted' },
					{ title: 'Cream', value: 'cream' },
					{ title: 'Mint', value: 'mint' },
				],
			},
			initialValue: 'muted',
			group: 'options',
		}),
		defineField({
			name: 'tone',
			type: 'string',
			options: {
				layout: 'radio',
				list: [
					{ title: 'White', value: 'none' },
					{ title: 'Cream', value: 'cream' },
					{ title: 'Mint', value: 'mint' },
					{ title: 'Dark', value: 'dark' },
				],
			},
			initialValue: 'none',
			group: 'options',
		}),
	],
	preview: {
		select: {
			heading: 'heading',
			items: 'items',
		},
		prepare: ({ heading, items }) => ({
			title: heading || 'Showcase cards',
			subtitle: count(items, 'card'),
		}),
	},
})
