import { defineField } from 'sanity'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'event-card',
	title: 'Event card',
	type: 'object',
	icon: CalendarIcon,
	groups: [{ name: 'content', default: true }, { name: 'image' }],
	fields: [
		defineField({ name: 'eyebrow', type: 'string', group: 'content' }),
		defineField({
			name: 'intro',
			type: 'array',
			of: [{ type: 'block' }],
			group: 'content',
		}),
		defineField({ name: 'title', type: 'string', group: 'content' }),
		defineField({ name: 'dates', type: 'array', of: [{ type: 'string' }], group: 'content' }),
		defineField({ name: 'text', type: 'text', rows: 3, group: 'content' }),
		defineField({ name: 'highlight', type: 'string', description: 'Large number, e.g. "15"', group: 'content' }),
		defineField({ name: 'highlightText', type: 'string', description: 'Text next to the number', group: 'content' }),
		defineField({ name: 'ctas', title: 'Call-to-actions', type: 'array', of: [{ type: 'cta' }], group: 'content' }),
		defineField({
			name: 'image',
			type: 'image',
			options: { hotspot: true, metadata: ['lqip'] },
			fields: [defineField({ name: 'alt', type: 'string' })],
			group: 'image',
		}),
	],
	preview: {
		select: { title: 'title', intro: 'intro', image: 'image' },
		prepare: ({ title, intro, image }) => ({
			title: title || getBlockText(intro),
			subtitle: 'Event card',
			media: image,
		}),
	},
})
