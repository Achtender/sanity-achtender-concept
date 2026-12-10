import { defineArrayMember, defineField } from 'sanity'
import { TfiLayoutGrid2Thumb } from 'react-icons/tfi'
import { count } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'feature-grid',
	title: 'Feature grid',
	type: 'object',
	icon: TfiLayoutGrid2Thumb,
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
			of: [
				defineArrayMember({
					name: 'item',
					type: 'object',
					fields: [
						defineField({
							name: 'title',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'badge',
							type: 'string',
							description: 'e.g. “Auf Anfrage”',
						}),
						defineField({
							name: 'image',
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
						}),
						defineField({
							name: 'text',
							type: 'text',
							rows: 4,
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
							subtitle: 'badge',
							media: 'image',
						},
					},
				}),
			],
			group: 'items',
		}),
		defineField({
			name: 'style',
			type: 'string',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Plain', value: 'plain' },
					{ title: 'Cards with lines', value: 'cards' },
					{ title: 'Image cards', value: 'imageCards' },
				],
			},
			initialValue: 'plain',
			group: 'options',
		}),
		defineField({
			name: 'columns',
			type: 'string',
			options: {
				layout: 'radio',
				list: ['2', '3'],
			},
			initialValue: '3',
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
			title: heading || 'Feature grid',
			subtitle: count(items, 'item'),
		}),
	},
})
