import { defineField, defineType } from 'sanity'
import { TagIcon } from '@sanity/icons/Tag'
import { slugifyDe } from '@/sanity/lib/slugify'

export default defineType({
	name: 'project.tag',
	title: 'Leistung',
	type: 'document',
	icon: TagIcon,
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'slug',
			title: 'Kürzel (Slug)',
			type: 'slug',
			options: { source: 'title', slugify: (input: string) => slugifyDe(input) },
			validation: (Rule) => Rule.required(),
		}),
	],
	preview: {
		select: {
			title: 'title',
		},
	},
	orderings: [
		{
			name: 'title',
			title: 'Titel',
			by: [{ field: 'title', direction: 'asc' }],
		},
	],
})
