import { defineField } from 'sanity'
import { UlistIcon } from '@sanity/icons/Ulist'
import { count, getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'link-list',
	title: 'Link list',
	type: 'object',
	icon: UlistIcon,
	groups: [{ name: 'content', default: true }],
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
			name: 'links',
			type: 'array',
			of: [{ type: 'link' }],
			validation: (Rule) => Rule.min(1),
			group: 'content',
		}),
	],
	preview: {
		select: {
			intro: 'intro',
			links: 'links',
		},
		prepare: ({ intro, links }) => ({
			title: getBlockText(intro),
			subtitle: `Link list (${count(links, 'link')})`,
		}),
	},
})
