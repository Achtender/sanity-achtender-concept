import { defineArrayMember, defineField } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { headingField, imageField } from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'contact-person',
	title: 'Ansprechpartner',
	type: 'object',
	icon: UsersIcon,
	fields: [
		headingField({ initialValue: 'Ansprechpartner' } as any),
		defineField({
			name: 'people',
			title: 'Personen',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'person',
					title: 'Person',
					type: 'object',
					fields: [
						defineField({
							name: 'name',
							title: 'Name',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({ name: 'role', title: 'Funktion', type: 'string' }),
						imageField({ title: 'Foto' }),
						defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
						defineField({ name: 'email', title: 'E-Mail', type: 'string' }),
					],
					preview: { select: { title: 'name', subtitle: 'role', media: 'image' } },
				}),
			],
			validation: (Rule) => Rule.min(1).max(4),
		}),
	],
	preview: {
		select: { title: 'heading' },
		prepare: ({ title }) => ({ title: title || 'Ansprechpartner', subtitle: 'Ansprechpartner' }),
	},
})
