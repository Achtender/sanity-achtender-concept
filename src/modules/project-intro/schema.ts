import { defineArrayMember, defineField } from 'sanity'
import { ImageIcon } from '@sanity/icons/Image'
import { TfiLayoutMediaLeftAlt } from 'react-icons/tfi'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'project-intro',
	title: 'Project: Intro',
	type: 'object',
	icon: TfiLayoutMediaLeftAlt,
	groups: [
		{ name: 'content', default: true },
		{ name: 'media' },
		{ name: 'options' },
	],
	fields: [
		defineField({
			name: 'label',
			type: 'string',
			description: 'Small label in the left column. Defaults to “Details”.',
			group: 'content',
		}),
		defineField({
			name: 'heading',
			type: 'string',
			group: 'content',
		}),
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
			group: 'content',
		}),
		defineField({
			name: 'imageOne',
			title: 'Image next to the text',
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
			content: 'content',
			media: 'imageOne',
		},
		prepare: ({ heading, content, media }) => ({
			title: heading || getBlockText(content) || 'Project intro',
			subtitle: 'Project: Intro',
			media,
		}),
	},
})
