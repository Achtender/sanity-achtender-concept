import { defineArrayMember, defineField, defineType } from 'sanity'
import { RxInput } from 'react-icons/rx'
import { HONEYPOT_FIELD } from '@/ui/forms/config'
import { richTextField } from '../fragments/fields'

const kinds = [
	{ title: 'Text', value: 'text' },
	{ title: 'E-Mail', value: 'email' },
	{ title: 'Zahl', value: 'number' },
	{ title: 'Mehrzeiliger Text', value: 'textarea' },
	{ title: 'Auswahlliste', value: 'select' },
	{ title: 'Checkbox', value: 'checkbox' },
	{ title: 'Mehrfachauswahl', value: 'checkboxGroup' },
	{ title: 'Hinweistext', value: 'message' },
]

const isMessage = ({ parent }: any) => parent?.kind === 'message'
const hasOptions = ({ parent }: any) =>
	!['select', 'checkboxGroup'].includes(parent?.kind)

export default defineType({
	name: 'form',
	title: 'Formular',
	type: 'document',
	icon: RxInput,
	fields: [
		defineField({
			name: 'title',
			title: 'Titel',
			type: 'string',
			validation: (Rule) => Rule.required(),
		}),
		defineField({
			name: 'sendToNewsletter',
			title: 'Anmeldungen an das Newsletter-Tool senden',
			description:
				'E-Mail-Adresse und ausgewählte Optionen werden an das Newsletter-Tool übergeben, das die Bestätigungs-E-Mail (Double-Opt-in) verschickt. Diese Anmeldungen erscheinen nicht unter „Formular-Eingänge“.',
			type: 'boolean',
			initialValue: false,
			validation: (Rule) =>
				Rule.custom((enabled, context) => {
					if (!enabled) return true
					const fields = (context.document?.fields ?? []) as { kind?: string }[]
					return fields.some((field) => field.kind === 'email')
						? true
						: 'Das Formular braucht ein Feld der Art „E-Mail“.'
				}),
		}),
		defineField({
			name: 'fields',
			title: 'Felder',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'formField',
					title: 'Feld',
					type: 'object',
					fields: [
						defineField({
							name: 'kind',
							title: 'Art',
							type: 'string',
							options: { list: kinds },
							initialValue: 'text',
						}),
						defineField({
							name: 'name',
							title: 'Name (technisch)',
							description:
								'Eindeutiger Feldname für die Auswertung: Kleinbuchstaben ohne Leerzeichen, z. B. „email“.',
							type: 'string',
							hidden: isMessage,
							validation: (Rule) =>
								Rule.custom((name: string | undefined, context) => {
									const parent = context.parent as { kind?: string; _key?: string } | undefined
									if (parent?.kind === 'message') return true
									if (!name) return 'Bitte einen technischen Namen angeben.'
									if (!/^[a-z][a-z0-9_-]*$/.test(name)) {
										return 'Nur Kleinbuchstaben, Ziffern, „-“ und „_“, beginnend mit einem Buchstaben.'
									}
									if (name === HONEYPOT_FIELD) {
										return `„${HONEYPOT_FIELD}“ ist für den Spamschutz reserviert.`
									}
									const fields = (context.document?.fields ?? []) as {
										_key?: string
										kind?: string
										name?: string
									}[]
									const taken = fields.some(
										(field) =>
											field._key !== parent?._key &&
											field.kind !== 'message' &&
											field.name === name,
									)
									return taken ? 'Dieser Name wird in diesem Formular bereits verwendet.' : true
								}),
						}),
						defineField({ name: 'label', title: 'Beschriftung', type: 'string', hidden: isMessage }),
						defineField({ name: 'placeholder', title: 'Platzhalter', type: 'string', hidden: isMessage }),
						defineField({ name: 'defaultValue', title: 'Standardwert', type: 'string', hidden: isMessage }),
						defineField({ name: 'required', title: 'Pflichtfeld', type: 'boolean', hidden: isMessage }),
						defineField({
							name: 'width',
							title: 'Breite (%)',
							type: 'number',
							options: { list: [25, 33, 50, 66, 75, 100] },
							hidden: isMessage,
						}),
						defineField({
							name: 'options',
							title: 'Optionen',
							type: 'array',
							of: [
								defineArrayMember({
									name: 'option',
									type: 'object',
									fields: [
										defineField({ name: 'label', title: 'Beschriftung', type: 'string' }),
										defineField({ name: 'value', title: 'Wert', type: 'string' }),
									],
								}),
							],
							hidden: hasOptions,
						}),
						richTextField({
							name: 'message',
							title: 'Hinweistext',
							variant: 'simple',
							hidden: ({ parent }: any) => parent?.kind !== 'message',
						}),
					],
					preview: {
						select: { label: 'label', kind: 'kind', name: 'name' },
						prepare: ({ label, kind, name }) => ({
							title: label || name || 'Hinweistext',
							subtitle: kinds.find((item) => item.value === kind)?.title,
						}),
					},
				}),
			],
		}),
		defineField({
			name: 'submitButtonLabel',
			title: 'Beschriftung des Buttons',
			type: 'string',
			initialValue: 'Senden',
		}),
		richTextField({
			name: 'confirmationMessage',
			title: 'Bestätigung nach dem Absenden',
			variant: 'simple',
		}),
	],
	preview: {
		select: { title: 'title', fields: 'fields' },
		prepare: ({ title, fields }) => ({
			title,
			subtitle: `${fields?.length ?? 0} Felder`,
		}),
	},
})
