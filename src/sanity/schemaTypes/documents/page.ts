import { defineField, defineType } from 'sanity'
import { EditIcon } from '@sanity/icons/Edit'
import { ErrorScreenIcon } from '@sanity/icons/ErrorScreen'
import { HomeIcon } from '@sanity/icons/Home'
import { SearchIcon } from '@sanity/icons/Search'
import { VscEyeClosed } from 'react-icons/vsc'
import modules from '../fragments/modules'

export default defineType({
	name: 'page',
	title: 'Seite',
	type: 'document',
	groups: [
		{ name: 'content', title: 'Inhalt', default: true },
		{ name: 'markdown', title: 'Markdown' },
		{ name: 'metadata', title: 'URL & SEO' },
	],
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			description:
				'Erscheint in der Breadcrumb-Navigation und als Standard-Linktext. Den Titel für Suchmaschinen und den URL-Pfad im Tab „URL & SEO“ pflegen.',
			type: 'string',
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			...modules(),
			group: 'content',
		}),
		defineField({
			name: 'showProjectCta',
			title: 'Projektanfrage über dem Fußbereich zeigen',
			description: 'Der schwarze Abschnitt „Bereit für den nächsten Schritt?“ am Seitenende.',
			type: 'boolean',
			initialValue: true,
			group: 'content',
		}),
		defineField({
			name: 'markdown',
			title: 'Markdown-Version',
			type: 'code',
			description:
				'Textfassung der Seite für KI-Assistenten, abrufbar unter <pfad>.md. Leer lassen, wenn es keine Markdown-Version geben soll.',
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
			slug: 'metadata.slug.current',
			noIndex: 'metadata.noIndex',
		},
		prepare: ({ title, slug, noIndex }) => ({
			title,
			subtitle: slug ? `/${slug === 'index' ? '' : slug}` : 'Kein URL-Pfad',
			media:
				(slug === 'index' && HomeIcon) ||
				(slug === '404' && ErrorScreenIcon) ||
				(slug === 'search' && SearchIcon) ||
				(slug === 'blog' && EditIcon) ||
				(noIndex && VscEyeClosed),
		}),
	},
	orderings: [
		{
			name: 'title',
			title: 'Titel',
			by: [{ field: 'title', direction: 'asc' }],
		},
	],
})
