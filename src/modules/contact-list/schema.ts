import { defineField } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'
import { count, getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'contact-list',
	title: 'Contact list',
	type: 'object',
	icon: UsersIcon,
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
			name: 'people',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'person' }] }],
			validation: (Rule) => Rule.min(1),
			group: 'content',
		}),
	],
	preview: {
		select: {
			intro: 'intro',
			people: 'people',
		},
		prepare: ({ intro, people }) => ({
			title: getBlockText(intro),
			subtitle: `Contact list (${count(people, 'person')})`,
		}),
	},
})
