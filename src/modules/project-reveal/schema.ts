import { defineField } from 'sanity'
import { TfiLayoutMediaCenterAlt } from 'react-icons/tfi'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'project-reveal',
	title: 'Project: Reveal',
	type: 'object',
	icon: TfiLayoutMediaCenterAlt,
	groups: [
		{ name: 'content', default: true },
		{ name: 'media' },
		{ name: 'options' },
	],
	fields: [
		defineField({
			name: 'label',
			type: 'string',
			description: 'Small label in the left column.',
			group: 'content',
		}),
		defineField({
			name: 'labelCta',
			title: 'Label link',
			description: 'Shown instead of the label, e.g. a link to the website.',
			type: 'cta',
			group: 'content',
		}),
		defineField({
			name: 'heading',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'contentOne',
			title: 'Text left',
			type: 'array',
			of: [{ type: 'block' }, { type: 'custom-html' }],
			group: 'content',
		}),
		defineField({
			name: 'contentTwo',
			title: 'Text right',
			type: 'array',
			of: [{ type: 'block' }, { type: 'custom-html' }],
			group: 'content',
		}),
		defineField({
			name: 'imageOne',
			title: 'Large image',
			type: 'image',
			options: { hotspot: true, metadata: ['lqip'] },
			fields: [defineField({ name: 'alt', type: 'string' })],
			group: 'media',
		}),
		defineField({
			name: 'imageTwo',
			title: 'Bottom image 1',
			type: 'image',
			options: { hotspot: true, metadata: ['lqip'] },
			fields: [defineField({ name: 'alt', type: 'string' })],
			group: 'media',
		}),
		defineField({
			name: 'imageThree',
			title: 'Bottom image 2',
			type: 'image',
			options: { hotspot: true, metadata: ['lqip'] },
			fields: [defineField({ name: 'alt', type: 'string' })],
			group: 'media',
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
	],
	preview: {
		select: {
			heading: 'heading',
			content: 'contentOne',
			media: 'imageOne',
		},
		prepare: ({ heading, content, media }) => ({
			title: heading || getBlockText(content) || 'Project reveal',
			subtitle: 'Project: Reveal',
			media,
		}),
	},
})
