import { defineField, defineType } from 'sanity'
import { CaseIcon } from '@sanity/icons/Case'
import { imageField } from '../fragments/fields'
import modules from '../fragments/modules'

export default defineType({
	name: 'project',
	title: 'Projekt',
	type: 'document',
	icon: CaseIcon,
	groups: [
		{ name: 'content', title: 'Inhalt', default: true },
		{ name: 'options', title: 'Einstellungen' },
		{ name: 'metadata', title: 'URL & SEO' },
	],
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'excerpt',
			title: 'Einleitung',
			description: 'Wird groß als Überschrift des Projekts gezeigt.',
			type: 'text',
			rows: 4,
			group: 'content',
			validation: (Rule) => Rule.required(),
		}),
		imageField({
			name: 'coverImage',
			title: 'Vorschaubild',
			group: 'content',
			validation: (Rule: any) => Rule.required(),
		}),
		defineField({
			...modules(),
			group: 'content',
		}),
		defineField({
			name: 'customer',
			title: 'Kunde',
			type: 'reference',
			to: [{ type: 'customer' }],
			group: 'options',
		}),
		defineField({
			name: 'tags',
			title: 'Leistungen',
			type: 'array',
			of: [{ type: 'reference', to: [{ type: 'project.tag' }] }],
			group: 'options',
		}),
		defineField({
			name: 'order',
			title: 'Reihenfolge',
			description: 'Kleinere Zahlen stehen in Übersichten weiter vorne.',
			type: 'number',
			group: 'options',
		}),
		defineField({
			name: 'publishDate',
			title: 'Veröffentlicht am',
			type: 'date',
			options: { dateFormat: 'DD.MM.YYYY' },
			group: 'options',
		}),
		defineField({
			name: 'metadata',
			title: 'URL & SEO',
			type: 'metadata',
			group: 'metadata',
		}),
		defineField({
			name: 'markdown',
			title: 'Markdown (für KI)',
			description:
				'Textfassung des Projekts für KI-Assistenten, abrufbar unter <pfad>.md. Leer lassen, wenn es keine Markdown-Version geben soll.',
			type: 'code',
			options: { language: 'markdown' },
			group: 'metadata',
		}),
	],
	preview: {
		select: {
			title: 'title',
			subtitle: 'customer.name',
			media: 'coverImage',
		},
	},
	orderings: [
		{
			name: 'order',
			title: 'Reihenfolge',
			by: [{ field: 'order', direction: 'asc' }],
		},
		{
			name: 'title',
			title: 'Titel',
			by: [{ field: 'title', direction: 'asc' }],
		},
	],
})
