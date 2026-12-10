import { defineField, defineType } from 'sanity'
import { ComponentIcon } from '@sanity/icons/Component'

export default defineType({
	name: 'logo',
	title: 'Logo',
	type: 'document',
	icon: ComponentIcon,
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
		}),
		defineField({
			name: 'image',
			title: 'Varianten',
			type: 'object',
			options: {
				columns: 3,
			},
			fields: [
				defineField({
					name: 'default',
					title: 'Standard',
					type: 'image',
					options: {
						hotspot: true,
					},
				}),
				defineField({
					name: 'light',
					title: 'Hell',
					description: 'Für dunkle Hintergründe',
					type: 'image',
					options: {
						hotspot: true,
					},
				}),
				defineField({
					name: 'dark',
					title: 'Dunkel',
					description: 'Für helle Hintergründe',
					type: 'image',
					options: {
						hotspot: true,
					},
				}),
			],
		}),
	],
	preview: {
		select: {
			title: 'title',
			media: 'image.default',
		},
	},
})
