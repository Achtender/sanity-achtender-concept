import { defineField, defineType } from 'sanity'
import { EditIcon } from '@sanity/icons/Edit'
import { formatDate } from '@/lib/format-date'
import { imageField, richTextField } from '../fragments/fields'

export default defineType({
	name: 'blog.post',
	title: 'Beitrag',
	type: 'document',
	icon: EditIcon,
	groups: [
		{ name: 'content', title: 'Inhalt', default: true },
		{ name: 'markdown', title: 'Markdown' },
		{ name: 'metadata', title: 'URL & SEO' },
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
				'Vorschaubild in Übersichten. Wird auch beim Teilen verwendet, falls im Tab „URL & SEO“ kein Bild gesetzt ist. Erscheint nicht im Beitrag selbst.',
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
				'Optional. Wird als Beschreibung für Suchmaschinen verwendet, falls im Tab „URL & SEO“ keine gesetzt ist.',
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
			description: 'Bestimmt die Reihenfolge in Übersichten (neueste zuerst).',
			type: 'date',
			options: { dateFormat: 'DD.MM.YYYY' },
			group: 'content',
		}),
		defineField({
			name: 'markdown',
			title: 'Markdown-Version',
			type: 'code',
			description:
				'Textfassung des Beitrags für KI-Assistenten, abrufbar unter <pfad>.md. Leer lassen, wenn es keine Markdown-Version geben soll.',
			options: {
				language: 'markdown',
				languageAlternatives: [{ title: 'Markdown', value: 'markdown' }],
			},
			group: 'markdown',
		}),
		defineField({
			name: 'metadata',
			title: 'URL & SEO',
			type: 'metadata',
			group: 'metadata',
		}),
	],
	preview: {
		select: {
			title: 'title',
			publishDate: 'publishDate',
			category: 'category.title',
			media: 'heroImage',
		},
		prepare: ({ title, publishDate, category, media }) => ({
			title,
			subtitle: [formatDate(publishDate) || 'Ohne Datum', category].filter(Boolean).join(' · '),
			media,
		}),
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
