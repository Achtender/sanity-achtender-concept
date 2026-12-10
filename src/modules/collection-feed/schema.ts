import { defineField } from 'sanity'
import { DatabaseIcon } from '@sanity/icons/Database'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'collection-feed',
	title: 'Collection feed',
	type: 'object',
	icon: DatabaseIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({
			name: 'eyebrow',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'intro',
			type: 'array',
			of: [{ type: 'block' }],
			group: 'content',
		}),
		defineField({
			name: 'source',
			type: 'string',
			options: {
				list: [
					{ title: 'Blog posts', value: 'blog.post' },
					{ title: 'Projects', value: 'project' },
					{ title: 'Customers', value: 'customer' },
				],
				layout: 'radio',
			},
			initialValue: 'project',
			validation: (Rule) => Rule.required(),
			group: 'content',
		}),
		defineField({
			name: 'limit',
			type: 'number',
			initialValue: 6,
			validation: (Rule) => Rule.min(1).max(24),
			group: 'options',
		}),
		defineField({
			name: 'layout',
			type: 'string',
			options: {
				list: [
					{ title: 'Grid', value: 'grid' },
					{ title: 'Carousel', value: 'carousel' },
				],
				layout: 'radio',
			},
			initialValue: 'grid',
			group: 'options',
		}),
		defineField({
			name: 'ctas',
			title: 'Call-to-actions',
			type: 'array',
			of: [{ type: 'cta' }],
			group: 'content',
		}),
	],
	preview: {
		select: {
			intro: 'intro',
			source: 'source',
		},
		prepare: ({ intro, source }) => {
			const labels: Record<string, string> = {
				'blog.post': 'Blog posts',
				project: 'Projects',
				customer: 'Customers',
			}
			return {
				title: getBlockText(intro) || labels[source] || 'Collection feed',
				subtitle: `Collection feed${source ? ` (${labels[source] ?? source})` : ''}`,
			}
		},
	},
})
