import { defineField, defineType } from 'sanity'
import { TagIcon } from '@sanity/icons/Tag'

export default defineType({
	name: 'blog.category',
	title: 'Kategorie',
	type: 'document',
	icon: TagIcon,
	description:
		'Beiträge liegen unterhalb des Pfads ihrer Kategorie, z. B. /aktuelles/blog/<beitrag>/. Die Übersicht wird automatisch erzeugt.',
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'slug',
			type: 'slug',
			options: { source: 'title' },
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'archiveTitle',
			title: 'Überschrift der Übersichtsseite',
			description: 'Optional. Standard ist der Titel der Kategorie.',
			type: 'string',
		}),
		defineField({
			name: 'description',
			title: 'Beschreibung',
			description: 'Wird als Meta-Beschreibung der Übersichtsseite verwendet.',
			type: 'text',
			rows: 3,
		}),
	],
	preview: {
		select: {
			title: 'title',
			slug: 'slug.current',
		},
		prepare: ({ title, slug }) => ({ title, subtitle: `/aktuelles/${slug ?? ''}/` }),
	},
})
