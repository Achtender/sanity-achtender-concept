import { defineArrayMember, defineField, defineType } from 'sanity'
import { InboxIcon } from '@sanity/icons/Inbox'

/**
 * A form submission, created by `/api/form-submit` (never by editors).
 * Contains personal data: delete entries once they have been handled.
 */
export default defineType({
	name: 'form.submission',
	title: 'Formular-Eingang',
	type: 'document',
	icon: InboxIcon,
	readOnly: true,
	fields: [
		defineField({
			name: 'form',
			title: 'Formular',
			type: 'reference',
			to: [{ type: 'form' }],
			// weak: forms can still be deleted while submissions exist
			weak: true,
		}),
		defineField({
			name: 'formTitle',
			title: 'Formular (Titel beim Absenden)',
			type: 'string',
		}),
		defineField({
			name: 'submittedAt',
			title: 'Eingegangen am',
			type: 'datetime',
			options: { dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm' },
		}),
		defineField({
			name: 'page',
			title: 'Gesendet von Seite',
			type: 'string',
		}),
		defineField({
			name: 'data',
			title: 'Angaben',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'entry',
					title: 'Angabe',
					type: 'object',
					fields: [
						defineField({ name: 'field', title: 'Feldname', type: 'string' }),
						defineField({ name: 'label', title: 'Beschriftung', type: 'string' }),
						defineField({ name: 'value', title: 'Wert', type: 'text', rows: 2 }),
					],
					preview: {
						select: { label: 'label', field: 'field', value: 'value' },
						prepare: ({ label, field, value }) => ({
							title: value || '–',
							subtitle: label || field,
						}),
					},
				}),
			],
		}),
	],
	preview: {
		select: { formTitle: 'formTitle', submittedAt: 'submittedAt', data: 'data' },
		prepare: ({ formTitle, submittedAt, data }) => {
			const email = (data ?? []).find((entry: { field?: string }) => entry.field === 'email')?.value
			const date = submittedAt
				? new Intl.DateTimeFormat('de-DE', {
						dateStyle: 'medium',
						timeStyle: 'short',
						timeZone: 'Europe/Berlin',
					}).format(new Date(submittedAt))
				: undefined
			return {
				title: email || formTitle || 'Formular-Eingang',
				subtitle: [formTitle, date].filter(Boolean).join(' · '),
			}
		},
	},
	orderings: [
		{
			name: 'submittedAt',
			title: 'Neueste zuerst',
			by: [{ field: 'submittedAt', direction: 'desc' }],
		},
	],
})
