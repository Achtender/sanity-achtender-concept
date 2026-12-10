import { defineArrayMember, defineField } from 'sanity'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	linkField,
	richTextField,
} from '@/sanity/schemaTypes/fragments/fields'

const points = (name: string, title: string) =>
	defineField({ name, title, type: 'array', of: [defineArrayMember({ type: 'string' })] })

export default defineModule({
	name: 'pricing',
	title: 'Preistabelle',
	type: 'object',
	icon: CreditCardIcon,
	fields: [
		headingField(),
		defineField({
			name: 'plans',
			title: 'Pakete',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'plan',
					title: 'Paket',
					type: 'object',
					fields: [
						defineField({
							name: 'name',
							title: 'Name',
							type: 'string',
							validation: (Rule) => Rule.required(),
						}),
						defineField({
							name: 'label',
							title: 'Untertitel',
							description: 'Z. B. „Sicher und stabil“',
							type: 'string',
						}),
						defineField({ name: 'description', title: 'Beschreibung', type: 'text', rows: 3 }),
						defineField({
							name: 'priceMonthly',
							title: 'Preis pro Monat',
							description: 'Z. B. „€ 49“',
							type: 'string',
						}),
						defineField({
							name: 'priceYearly',
							title: 'Preis pro Jahr',
							description: 'Z. B. „€ 490“',
							type: 'string',
						}),
						points('included', 'Enthalten'),
						points('excluded', 'Nicht enthalten'),
						linkField(),
					],
					preview: { select: { title: 'name', subtitle: 'priceMonthly' } },
				}),
			],
			validation: (Rule) => Rule.min(1).max(5),
		}),
		richTextField({ name: 'note', title: 'Hinweis unter der Tabelle', variant: 'simple' }),
	],
	preview: {
		select: { title: 'heading' },
		prepare: ({ title }) => ({ title: title || 'Preistabelle', subtitle: 'Preistabelle' }),
	},
})
