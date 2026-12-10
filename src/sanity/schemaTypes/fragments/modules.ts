import { defineField } from 'sanity'

/** Groups follow the block groups of the Payload prototype. */
const groups = [
	{ name: 'einstieg', title: 'Einstieg', of: ['hero', 'statement'] },
	{
		name: 'text',
		title: 'Text',
		of: [
			'text-block',
			'feature-grid',
			'showcase-cards',
			'media-text',
			'accordion',
			'prose',
			'link-list',
		],
	},
	{ name: 'medien', title: 'Medien', of: ['gallery'] },
	{ name: 'dynamisch', title: 'Dynamisch', of: ['collection-feed'] },
	{
		name: 'aktion',
		title: 'Aktion',
		of: ['call-to-action', 'form-block', 'contact-person', 'event-card', 'pricing'],
	},
	{ name: 'projekte', title: 'Projekte', of: ['project-intro', 'project-reveal'] },
]

export const MODULE_TYPES = groups.flatMap((group) => group.of)

export default ({ of = [] }: { of?: Array<{ type: string }> } = {}) =>
	defineField({
		name: 'modules',
		title: 'Abschnitte',
		type: 'array',
		of: [...MODULE_TYPES.map((type) => ({ type })), ...of],
		options: {
			insertMenu: {
				filter: true,
				views: [{ name: 'list' }],
				groups,
			},
		},
	})
