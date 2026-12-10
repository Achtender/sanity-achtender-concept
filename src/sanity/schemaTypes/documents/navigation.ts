import { defineField, defineType } from 'sanity'
import { BillIcon } from '@sanity/icons/Bill'
import { IoShareSocialOutline } from 'react-icons/io5'
import { VscLayoutMenubar, VscLayoutPanelOff, VscMap } from 'react-icons/vsc'
import { count } from '@/lib/utils'

export default defineType({
	name: 'navigation',
	title: 'Navigation',
	icon: VscMap,
	type: 'document',
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			description: 'Nur zur Orientierung im Studio. Wo die Navigation erscheint, wird in den Website-Einstellungen festgelegt.',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'items',
			title: 'Links',
			type: 'array',
			of: [{ type: 'link' }],
		}),
	],
	preview: {
		select: {
			title: 'title',
			items: 'items',
		},
		prepare: ({ title, items }) => {
			const t = (title ?? '').toLowerCase()

			return {
				title,
				subtitle: count(items, 'Link', 'Links'),
				media: /social/.test(t)
					? IoShareSocialOutline
					: /haupt|kopf|header/.test(t)
						? VscLayoutMenubar
						: /fuß|fuss|footer/.test(t)
							? VscLayoutPanelOff
							: /recht|legal/.test(t)
								? BillIcon
								: null,
			}
		},
	},
})
