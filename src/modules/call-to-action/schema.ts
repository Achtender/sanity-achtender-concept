import { defineField } from 'sanity'
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	headingField,
	linksField,
	richTextField,
} from '@/sanity/schemaTypes/fragments/fields'

const custom = ({ parent }: any) => parent?.useDefaults !== false

export default defineModule({
	name: 'call-to-action',
	title: 'Projektanfrage',
	type: 'object',
	icon: BulbOutlineIcon,
	fields: [
		defineField({
			name: 'tone',
			title: 'Darstellung',
			type: 'string',
			options: {
				list: [
					{ title: 'Schwarz', value: 'dark' },
					{ title: 'Hell mit Verlauf', value: 'light' },
				],
				layout: 'radio',
			},
			initialValue: 'dark',
		}),
		defineField({
			name: 'useDefaults',
			title: 'Standardtexte aus den Website-Einstellungen verwenden',
			type: 'boolean',
			initialValue: true,
		}),
		headingField({ hidden: custom }),
		richTextField({ name: 'text', variant: 'simple', hidden: custom }),
		linksField({ max: 3, hidden: custom }),
		defineField({
			name: 'showContact',
			title: 'Telefon und E-Mail anzeigen',
			type: 'boolean',
			initialValue: true,
		}),
	],
	preview: {
		select: { heading: 'heading', useDefaults: 'useDefaults', tone: 'tone' },
		prepare: ({ heading, useDefaults, tone }) => ({
			title: useDefaults !== false ? 'Standardtexte' : heading || 'Projektanfrage',
			subtitle: `Projektanfrage (${tone === 'light' ? 'hell' : 'schwarz'})`,
		}),
	},
})
