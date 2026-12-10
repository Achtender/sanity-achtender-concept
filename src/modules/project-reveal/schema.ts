import { defineField } from 'sanity'
import { DocumentsIcon } from '@sanity/icons/Documents'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	imageField,
	linkField,
	richTextField,
} from '@/sanity/schemaTypes/fragments/fields'

/** Large image, heading, two text columns and two images. */
export default defineModule({
	name: 'project-reveal',
	title: 'Projekt: Ergebnis',
	type: 'object',
	icon: DocumentsIcon,
	fields: [
		defineField({
			name: 'label',
			title: 'Label',
			description: 'Kleine Beschriftung links.',
			type: 'string',
		}),
		linkField({
			name: 'labelLink',
			title: 'Stattdessen einen Link zeigen (z. B. zur Website)',
		}),
		imageField({ name: 'imageOne', title: 'Großes Bild' }),
		headingField(),
		richTextField({ name: 'contentOne', title: 'Text links' }),
		richTextField({ name: 'contentTwo', title: 'Text rechts' }),
		imageField({ name: 'imageTwo', title: 'Bild unten 1' }),
		imageField({ name: 'imageThree', title: 'Bild unten 2' }),
	],
	preview: {
		select: { title: 'heading', media: 'imageOne' },
		prepare: ({ title, media }) => ({
			title: title || 'Ergebnis',
			subtitle: 'Projekt: Ergebnis',
			media,
		}),
	},
})
