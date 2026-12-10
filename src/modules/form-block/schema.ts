import { defineField } from 'sanity'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { headingField, richTextField } from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'form-block',
	title: 'Formular',
	type: 'object',
	icon: EnvelopeIcon,
	fields: [
		defineField({
			name: 'form',
			title: 'Formular',
			type: 'reference',
			to: [{ type: 'form' }],
			validation: (Rule) => Rule.required(),
		}),
		headingField(),
		richTextField({ name: 'intro', title: 'Einleitung', variant: 'simple' }),
		defineField({
			name: 'appearance',
			title: 'Darstellung',
			type: 'string',
			options: {
				list: [
					{ title: 'Schlicht', value: 'plain' },
					{ title: 'Karte (Mint)', value: 'card' },
				],
				layout: 'radio',
			},
			initialValue: 'plain',
		}),
	],
	preview: {
		select: { title: 'form.title', heading: 'heading' },
		prepare: ({ title, heading }) => ({
			title: heading || title || 'Formular',
			subtitle: 'Formular',
		}),
	},
})
