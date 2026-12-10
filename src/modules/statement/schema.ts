import { defineField } from 'sanity'
import { BlockquoteIcon } from '@sanity/icons/Blockquote'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { linkField } from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'statement',
	title: 'Leitgedanke',
	type: 'object',
	icon: BlockquoteIcon,
	fields: [
		defineField({
			name: 'text',
			title: 'Text',
			description: 'Großer, fett gesetzter Text, z. B. die Einleitung auf der Startseite.',
			type: 'text',
			rows: 4,
			validation: (Rule) => Rule.required(),
		}),
		linkField(),
	],
	preview: {
		select: { title: 'text' },
		prepare: ({ title }) => ({ title, subtitle: 'Leitgedanke' }),
	},
})
