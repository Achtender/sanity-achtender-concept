import { defineArrayMember, defineField } from 'sanity'
import { TextIcon } from '@sanity/icons/Text'
import { ImageIcon } from '@sanity/icons/Image'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'text-section',
	title: 'Text section',
	type: 'object',
	icon: TextIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({ name: 'eyebrow', type: 'string', group: 'content' }),
		defineField({
			name: 'intro',
			title: 'Heading / intro',
			type: 'array',
			of: [{ type: 'block' }],
			group: 'content',
		}),
		defineField({
			name: 'columns',
			type: 'array',
			description: 'One or more text columns.',
			of: [
				defineArrayMember({
					name: 'column',
					type: 'object',
					fields: [
						defineField({
							name: 'content',
							type: 'array',
							of: [
								{ type: 'block' },
								defineArrayMember({
									type: 'image',
									icon: ImageIcon,
									options: { hotspot: true, metadata: ['lqip'] },
									fields: [defineField({ name: 'alt', type: 'string' })],
								}),
								{ type: 'custom-html' },
							],
						}),
					],
					preview: {
						select: { content: 'content' },
						prepare: ({ content }) => ({ title: getBlockText(content) || 'Column' }),
					},
				}),
			],
			group: 'content',
		}),
		defineField({
			name: 'ctas',
			title: 'Call-to-actions',
			type: 'array',
			of: [{ type: 'cta' }],
			group: 'content',
		}),
		defineField({
			name: 'images',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'image',
					options: { hotspot: true, metadata: ['lqip'] },
					fields: [defineField({ name: 'alt', type: 'string' })],
				}),
			],
			group: 'content',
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
				],
			},
			initialValue: 'none',
			group: 'options',
		}),
		defineField({
			name: 'layout',
			type: 'string',
			options: {
				list: [
					{ title: 'Stacked', value: 'stacked' },
					{ title: 'Heading left / content right', value: 'sideHeading' },
				],
				layout: 'radio',
			},
			initialValue: 'stacked',
			group: 'options',
		}),
	],
	preview: {
		select: { intro: 'intro' },
		prepare: ({ intro }) => ({ title: getBlockText(intro), subtitle: 'Text section' }),
	},
})
