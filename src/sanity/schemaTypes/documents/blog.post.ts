import { defineField, defineType } from 'sanity'
import { EditIcon } from '@sanity/icons/Edit'
import { imageField, richTextField } from '../fragments/fields'

export default defineType({
	name: 'blog.post',
	title: 'Beitrag',
	type: 'document',
	icon: EditIcon,
	groups: [
		{ name: 'content', title: 'Inhalt', default: true },
		{ name: 'markdown' },
		{ name: 'metadata', title: 'SEO' },
	],
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
			validation: (Rule) => Rule.required(),
			group: 'content',
		}),
		imageField({
			name: 'heroImage',
			title: 'Beitragsbild',
			description:
				'Vorschaubild in Übersichten. Wird auch beim Teilen verwendet, falls im SEO-Tab kein Bild gesetzt ist. Erscheint nicht im Beitrag selbst.',
			group: 'content',
		}),
		imageField({
			name: 'headerImage',
			title: 'Großes Bild unter dem Titel',
			description:
				'Optional. Wird nur im Beitrag groß unter der Überschrift angezeigt (16:9).',
			group: 'content',
		}),
		defineField({
			name: 'excerpt',
			title: 'Kurzbeschreibung',
			description:
				'Optional. Wird als Meta-Beschreibung verwendet, falls im SEO-Tab keine gesetzt ist.',
			type: 'text',
			rows: 3,
			group: 'content',
		}),
		richTextField({ variant: 'article', group: 'content' }),
		defineField({
			name: 'category',
			title: 'Kategorie',
			description: 'Bestimmt die URL des Beitrags, z. B. /aktuelles/blog/…',
			type: 'reference',
			to: [{ type: 'blog.category' }],
			validation: (Rule) => Rule.required(),
			group: 'content',
		}),
		defineField({
			name: 'publishDate',
			title: 'Veröffentlicht am',
			type: 'date',
			group: 'content',
		}),
		defineField({
			name: 'markdown',
			type: 'code',
			description: 'Served at <slug>.md; Leave empty to disable route generation.',
			options: {
				language: 'markdown',
				languageAlternatives: [{ title: 'Markdown', value: 'markdown' }],
			},
			group: 'markdown',
		}),
		defineField({
			name: 'metadata',
			type: 'metadata',
			group: 'metadata',
		}),
	],
	preview: {
		select: {
			title: 'title',
			subtitle: 'publishDate',
			media: 'heroImage',
		},
	},
	orderings: [
		{
			name: 'publishDate',
			title: 'Veröffentlicht',
			by: [{ field: 'publishDate', direction: 'desc' }],
		},
		{
			name: 'title',
			title: 'Titel',
			by: [{ field: 'title', direction: 'asc' }],
		},
	],
})
