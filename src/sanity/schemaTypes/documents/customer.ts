import { defineField, defineType } from 'sanity'
import { UsersIcon } from '@sanity/icons/Users'

export default defineType({
	name: 'customer',
	title: 'Customer',
	type: 'document',
	icon: UsersIcon,
	fields: [
		defineField({
			name: 'name',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'logo',
			type: 'image',
			options: {
				hotspot: true,
			},
			fields: [
				defineField({
					name: 'alt',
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
			subtitle: featured ? 'Featured' : undefined,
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
