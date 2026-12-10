import { defineField } from 'sanity'
import { ImageIcon } from '@sanity/icons/Image'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	imageField,
	linksField,
	richTextField,
	toneField,
} from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'media-text',
	title: 'Text mit Bild',
	type: 'object',
	icon: ImageIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		headingField({ group: 'content' }),
		richTextField({ group: 'content' }),
		linksField({ max: 4, group: 'content' }),
		imageField({ group: 'content' }),
		defineField({
			name: 'imagePosition',
			title: 'Bildposition',
			type: 'string',
			options: {
				list: [
					{ title: 'Rechts', value: 'end' },
					{ title: 'Links', value: 'start' },
				],
				layout: 'radio',
			},
			initialValue: 'end',
			group: 'options',
		}),
		toneField(),
	],
	preview: {
		select: { title: 'heading', media: 'image' },
		prepare: ({ title, media }) => ({
			title: title || 'Text mit Bild',
			subtitle: 'Text mit Bild',
			media,
		}),
	},
})
