import { defineField } from 'sanity'
import { TfiLayoutMediaLeft } from 'react-icons/tfi'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'media-text',
	title: 'Media & text',
	type: 'object',
	icon: TfiLayoutMediaLeft,
	groups: [
		{ name: 'content', default: true },
		{ name: 'image' },
		{ name: 'options' },
	],
	fields: [
		defineField({
			name: 'eyebrow',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'content',
			type: 'array',
			of: [{ type: 'block' }, { type: 'custom-html' }],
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
			name: 'image',
			type: 'image',
			options: {
				hotspot: true,
				metadata: ['lqip'],
			},
			fieldsets: [{ name: 'options', options: { columns: 2 } }],
			fields: [
				defineField({
					name: 'alt',
					type: 'string',
					fieldset: 'options',
				}),
				defineField({
					name: 'onRight',
					description: 'Show image on the right (desktop)',
					type: 'boolean',
					initialValue: false,
					fieldset: 'options',
				}),
			],
			group: 'image',
			validation: (Rule) => Rule.required(),
		}),
	],
	preview: {
		select: {
			content: 'content',
			image: 'image',
		},
		prepare: ({ content, image }) => ({
			title: getBlockText(content),
			subtitle: 'Media & text',
			media: image,
		}),
	},
})
