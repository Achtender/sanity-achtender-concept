import { defineArrayMember, defineField, defineType } from 'sanity'
import { InboxIcon } from '@sanity/icons/Inbox'

/**
 * A form submission, created by `/api/form-submit` (never by editors).
 * IDs use the `form-submission.` path, so they are not readable through the
 * public dataset API. Fields are read-only (not the whole type), so editors can
 * still delete entries — they contain personal data.
 */
export default defineType({
	name: 'form.submission',
	title: 'Formular-Eingang',
	type: 'document',
	icon: InboxIcon,
	fields: [
		defineField({
			name: 'form',
			readOnly: true,
			title: 'Formular',
			type: 'reference',
			to: [{ type: 'form' }],
			// weak: forms can still be deleted while submissions exist
			weak: true,
		}),
		defineField({
			name: 'formTitle',
			readOnly: true,
			title: 'Formular (Titel beim Absenden)',
			type: 'string',
		}),
		defineField({
			name: 'submittedAt',
			readOnly: true,
			title: 'Eingegangen am',
			type: 'datetime',
			options: { dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm' },
		}),
		defineField({
			name: 'page',
			readOnly: true,
			title: 'Gesendet von Seite',
			type: 'string',
		}),
		defineField({
			name: 'data',
			readOnly: true,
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
