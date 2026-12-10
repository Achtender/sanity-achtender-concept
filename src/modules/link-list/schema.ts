import { defineField } from 'sanity'
import { LinkIcon } from '@sanity/icons/Link'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { headingField, linksField, toneField } from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'link-list',
	title: 'Linkliste',
	type: 'object',
	icon: LinkIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({
			name: 'layout',
			title: 'Aufteilung',
			type: 'string',
			options: {
				list: [
					{ title: 'Überschrift oben, Links im Raster', value: 'grid' },
					{ title: 'Kleines Label links, Links untereinander', value: 'sideLabel' },
				],
			},
			initialValue: 'grid',
			group: 'content',
		}),
		headingField({ group: 'content' }),
		defineField({ name: 'intro', title: 'Einleitung', type: 'text', rows: 3, group: 'content' }),
		linksField({ group: 'content' }),
		toneField(['none', 'cream', 'mint']),
	],
	preview: {
		select: { title: 'heading' },
		prepare: ({ title }) => ({ title: title || 'Links', subtitle: 'Linkliste' }),
	},
})
