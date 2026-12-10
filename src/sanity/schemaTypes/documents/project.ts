import { defineArrayMember, defineField, defineType } from 'sanity'
import { CaseIcon } from '@sanity/icons/Case'
import { VscInspect } from 'react-icons/vsc'
import { count } from '@/lib/utils'
import modules from '../fragments/modules'

export default defineType({
	name: 'project',
	title: 'Project',
	type: 'document',
	icon: CaseIcon,
	groups: [
		{ name: 'content', default: true },
		{ name: 'options' },
		{ name: 'metadata' },
	],
	fields: [
		defineField({
			name: 'title',
			type: 'string',
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'excerpt',
			type: 'text',
			rows: 4,
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'coverImage',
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
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			...modules({
				of: [
					defineArrayMember({
						name: 'ctas',
						title: 'Call-to-actions',
						type: 'object',
						icon: VscInspect,
						fields: [
							defineField({
								name: 'ctas',
								title: 'Call-to-actions',
								type: 'array',
								of: [{ type: 'cta' }],
							}),
						],
						preview: {
							select: { ctas: 'ctas' },
							prepare: ({ ctas }) => ({
								title: count(ctas, 'CTA'),
								subtitle: 'Call-to-actions',
							}),
						},
					}),
				],
			}),
			group: 'content',
		}),
		defineField({
			name: 'customer',
			type: 'reference',
			to: [{ type: 'customer' }],
			group: 'options',
		}),
		defineField({
			name: 'tags',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'project.tag' }] }],
			group: 'options',
		}),
		defineField({
			name: 'publishDate',
			type: 'date',
			group: 'options',
		}),
		defineField({
			name: 'metadata',
			type: 'metadata',
			group: 'metadata',
		}),
	],
	preview: {
		select: {
			title: 'title',
			subtitle: 'customer.name',
			media: 'coverImage',
		},
	},
	orderings: [
		{
			name: 'publishDate',
			title: 'Publish date',
			by: [{ field: 'publishDate', direction: 'desc' }],
		},
		{
			name: 'title',
			title: 'Title',
			by: [{ field: 'title', direction: 'asc' }],
		},
	],
})
