import { defineField } from 'sanity'
import { ProjectsIcon } from '@sanity/icons/Projects'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { headingField, linkField, toneField } from '@/sanity/schemaTypes/fragments/fields'

const is =
	(check: (parent: any) => boolean) =>
	({ parent }: any) =>
		!check(parent ?? {})

const sources = [
	{ title: 'Projekte', value: 'projects' },
	{ title: 'Beiträge', value: 'posts' },
	{ title: 'Kunden', value: 'customers' },
]

export default defineModule({
	name: 'collection-feed',
	title: 'Übersicht (Projekte, Beiträge, Kunden)',
	type: 'object',
	icon: ProjectsIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({
			name: 'source',
			title: 'Inhalt',
			type: 'string',
			options: {
				list: sources,
				layout: 'radio',
			},
			initialValue: 'projects',
			validation: (Rule) => Rule.required(),
			group: 'content',
		}),
		defineField({
			name: 'populateBy',
			title: 'Auswahl',
			type: 'string',
			options: {
				list: [
					{ title: 'Automatisch (aktuellste / Reihenfolge)', value: 'latest' },
					{ title: 'Manuell auswählen', value: 'selection' },
					{ title: 'Nur markierte Kunden', value: 'featured' },
				],
			},
			initialValue: 'latest',
			group: 'content',
		}),
		defineField({
			name: 'categories',
			title: 'Kategorien',
			description: 'Leer lassen für alle Beiträge.',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'blog.category' }] }],
			hidden: is((p) => p.source === 'posts' && p.populateBy !== 'selection'),
			group: 'content',
		}),
		defineField({
			name: 'selectedProjects',
			title: 'Projekte',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'project' }] }],
			hidden: is((p) => p.source === 'projects' && p.populateBy === 'selection'),
			group: 'content',
		}),
		defineField({
			name: 'selectedPosts',
			title: 'Beiträge',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'blog.post' }] }],
			hidden: is((p) => p.source === 'posts' && p.populateBy === 'selection'),
			group: 'content',
		}),
		defineField({
			name: 'selectedCustomers',
			title: 'Kunden',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'customer' }] }],
			hidden: is((p) => p.source === 'customers' && p.populateBy === 'selection'),
			group: 'content',
		}),
		defineField({
			name: 'limit',
			title: 'Anzahl',
			description: 'Leer lassen für alle.',
			type: 'number',
			validation: (Rule) => Rule.min(1).max(100),
			hidden: is((p) => p.populateBy !== 'selection'),
			group: 'content',
		}),
		defineField({
			name: 'headingStyle',
			title: 'Überschrift als',
			type: 'string',
			options: {
				list: [
					{ title: 'Kleines Label links', value: 'label' },
					{ title: 'Große Überschrift oben', value: 'heading' },
					{ title: 'Keine Überschrift', value: 'none' },
				],
			},
			initialValue: 'label',
			group: 'content',
		}),
		headingField({
			hidden: is((p) => p.headingStyle !== 'none'),
			group: 'content',
		}),
		linkField({
			title: 'Link „Mehr“',
			description: 'Optional, z. B. „Alle Projekte ansehen“.',
			group: 'content',
		}),
		defineField({
			name: 'layout',
			title: 'Darstellung',
			type: 'string',
			options: {
				list: [
					{ title: 'Raster', value: 'grid' },
					{ title: 'Karussell', value: 'carousel' },
					{ title: 'Raster, erster Eintrag groß', value: 'featured' },
				],
			},
			initialValue: 'grid',
			hidden: is((p) => p.source === 'posts'),
			group: 'options',
		}),
		defineField({
			name: 'imageAspect',
			title: 'Bildformat',
			type: 'string',
			options: {
				list: [
					{ title: '16:9', value: 'video' },
					{ title: 'Quadratisch', value: 'square' },
				],
			},
			initialValue: 'video',
			hidden: is((p) => p.source === 'posts'),
			group: 'options',
		}),
		defineField({
			name: 'shuffle',
			title: 'Zufällige Auswahl',
			description:
				'Zeigt bei jedem Seitenaufruf eine neue, zufällige Auswahl (die Anzahl begrenzt die Auswahl).',
			type: 'boolean',
			initialValue: false,
			hidden: is((p) => p.source !== 'posts'),
			group: 'options',
		}),
		toneField(['none', 'cream', 'mint']),
	],
	preview: {
		select: { heading: 'heading', source: 'source' },
		prepare: ({ heading, source }) => ({
			title: heading || 'Übersicht',
			subtitle: `Übersicht (${sources.find((item) => item.value === (source ?? 'projects'))?.title ?? source})`,
		}),
	},
})
