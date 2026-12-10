import { defineField, defineType } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'

export default defineType({
	name: 'customer',
	title: 'Kunde',
	type: 'document',
	icon: UsersIcon,
	fields: [
		defineField({
			name: 'name',
			title: 'Name',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'logo',
			title: 'Logo',
			type: 'image',
			options: {
				hotspot: true,
			},
			fields: [
				defineField({
					name: 'alt',
					title: 'Alternativtext',
					type: 'string',
				}),
			],
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'location',
			title: 'Ort',
			type: 'string',
		}),
		defineField({
			name: 'url',
			type: 'url',
			title: 'Website',
		}),
		defineField({
			name: 'featured',
			title: 'Markiert (für Übersichten „Nur markierte Kunden“)',
			type: 'boolean',
			initialValue: false,
		}),
		defineField({
			name: 'order',
			title: 'Reihenfolge',
			description: 'Kleinere Zahlen stehen in Übersichten weiter vorne.',
			type: 'number',
		}),
	],
	preview: {
		select: {
			title: 'name',
			media: 'logo',
			featured: 'featured',
		},
		prepare: ({ title, media, featured }) => ({
			title,
			subtitle: featured ? 'Markiert' : undefined,
			media,
		}),
	},
	orderings: [
		{
			name: 'name',
			title: 'Name',
			by: [{ field: 'name', direction: 'asc' }],
		},
	],
})
