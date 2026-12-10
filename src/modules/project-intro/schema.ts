import { defineField } from 'sanity'
import { DocumentsIcon } from '@sanity/icons/Documents'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	imageField,
	richTextField,
} from '@/sanity/schemaTypes/fragments/fields'

/** Image next to heading and text, followed by two half-width images. */
export default defineModule({
	name: 'project-intro',
	title: 'Projekt: Einführung',
	type: 'object',
	icon: DocumentsIcon,
	fields: [
		defineField({
			name: 'label',
			title: 'Label',
			description: 'Kleine Beschriftung links. Standard: „Details“',
			type: 'string',
		}),
		imageField({ name: 'imageOne', title: 'Bild neben dem Text' }),
		headingField(),
		richTextField(),
		imageField({ name: 'imageTwo', title: 'Bild unten 1' }),
		imageField({ name: 'imageThree', title: 'Bild unten 2' }),
	],
	preview: {
		select: { title: 'heading', media: 'imageOne' },
		prepare: ({ title, media }) => ({
			title: title || 'Details',
			subtitle: 'Projekt: Einführung',
			media,
		}),
	},
})
