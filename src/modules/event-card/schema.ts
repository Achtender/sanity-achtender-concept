import { defineField } from 'sanity'
import { CalendarIcon } from '@sanity/icons/Calendar'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { headingField, imageField, linkField } from '@/sanity/schemaTypes/fragments/fields'

/** The "Nächstes Linsenessen" card with dates, free seats and a registration link. */
export default defineModule({
	name: 'event-card',
	title: 'Veranstaltung',
	type: 'object',
	icon: CalendarIcon,
	fields: [
		headingField({ validation: (Rule: any) => Rule.required() }),
		defineField({
			name: 'dates',
			title: 'Termine',
			description: 'Ein Termin pro Zeile, z. B. „Mittwoch, 02. Dezember 2026“.',
			type: 'text',
			rows: 3,
		}),
		defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
		defineField({
			name: 'highlight',
			title: 'Große Zahl',
			description: 'Z. B. „15“',
			type: 'string',
		}),
		defineField({ name: 'highlightText', title: 'Text zur Zahl', type: 'text', rows: 2 }),
		linkField(),
		imageField({ title: 'Illustration' }),
	],
	preview: {
		select: { title: 'heading', media: 'image' },
		prepare: ({ title, media }) => ({ title, subtitle: 'Veranstaltung', media }),
	},
})
