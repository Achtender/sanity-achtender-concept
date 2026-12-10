import { defineField, defineType } from 'sanity'
import { LinkIcon } from '@sanity/icons/Link'
import resolveSlug from '@/sanity/lib/resolve-slug'

export default defineType({
	name: 'link',
	title: 'Link',
	icon: LinkIcon,
	type: 'object',
	options: {
		columns: 2,
	},
	fields: [
		defineField({
			name: 'label',
			title: 'Beschriftung',
			type: 'string',
		}),
		defineField({
			name: 'type',
			title: 'Linktyp',
			type: 'string',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Interne Seite', value: 'internal' },
					{ title: 'Eigene URL', value: 'external' },
					{ title: 'Datei', value: 'file' },
				],
			},
			initialValue: 'internal',
		}),
		defineField({
			name: 'internal',
			title: 'Ziel',
			type: 'reference',
			to: [{ type: 'page' }, { type: 'blog.post' }, { type: 'project' }],
			hidden: ({ parent }) => parent?.type !== 'internal',
		}),
		defineField({
			name: 'external',
			title: 'URL',
			description: 'Z. B. https://…, /pfad/, mailto:… oder tel:…',
			placeholder: 'https://example.com',
			type: 'url',
			validation: (Rule) =>
				Rule.uri({
					scheme: ['http', 'https', 'mailto', 'tel'],
					allowRelative: true,
				}),
			hidden: ({ parent }) => parent?.type !== 'external',
		}),
		defineField({
			name: 'file',
			title: 'Datei',
			description: 'Z. B. ein PDF zum Herunterladen.',
			type: 'file',
			hidden: ({ parent }) => parent?.type !== 'file',
		}),
		defineField({
			name: 'params',
			title: 'URL-Parameter',
			placeholder: 'z. B. #anker oder ?foo=bar',
			type: 'string',
			hidden: ({ parent }) => parent?.type !== 'internal',
		}),
		defineField({
			name: 'newTab',
			title: 'In neuem Tab öffnen',
			type: 'boolean',
		}),
	],
	preview: {
		select: {
			label: 'label',
			_type: 'internal._type',
			title: 'internal.title',
			internal: 'internal.metadata.slug.current',
			category: 'internal.category.slug.current',
			params: 'params',
			external: 'external',
		},
		prepare: ({ label, title, _type, internal, params, category, external }) => ({
			title: label || title,
			subtitle: resolveSlug({ _type, internal, params, category, external }),
		}),
	},
})
