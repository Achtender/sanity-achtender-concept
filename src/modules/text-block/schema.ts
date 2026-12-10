import { defineArrayMember, defineField } from 'sanity'
import { TextIcon } from '@sanity/icons/Text'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import {
	blockText,
	headingField,
	linksField,
	richTextField,
	toneField,
} from '@/sanity/schemaTypes/fragments/fields'

const layouts = [
	{ title: 'Überschrift links, Text rechts', value: 'sideHeading' },
	{ title: 'Kleines Label links, Überschrift und Text rechts', value: 'sideLabel' },
	{ title: 'Überschrift links (ein Drittel), Spalten rechts', value: 'split' },
	{ title: 'Überschrift über dem Text', value: 'stacked' },
]

export default defineModule({
	name: 'text-block',
	title: 'Text',
	type: 'object',
	icon: TextIcon,
	groups: [{ name: 'content', default: true }, { name: 'options' }],
	fields: [
		defineField({
			name: 'layout',
			title: 'Aufteilung',
			type: 'string',
			options: {
				list: layouts,
			},
			initialValue: 'sideHeading',
			group: 'content',
		}),
		defineField({
			name: 'label',
			title: 'Label',
			description: 'Kleine Großbuchstaben-Beschriftung links, z. B. „Unser Team“.',
			type: 'string',
			hidden: ({ parent }) => parent?.layout !== 'sideLabel',
			group: 'content',
		}),
		headingField({ group: 'content' }),
		defineField({
			name: 'badge',
			title: 'Hinweis-Badge',
			description: 'Z. B. „Ausbau geplant“',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'columns',
			title: 'Textspalten',
			type: 'array',
			of: [
				defineArrayMember({
					name: 'column',
					title: 'Spalte',
					type: 'object',
					fields: [richTextField(), linksField({ max: 4 })],
					preview: {
						select: { content: 'content' },
						prepare: ({ content }) => ({ title: blockText(content) || 'Spalte' }),
					},
				}),
			],
			validation: (Rule) => Rule.max(3),
			group: 'content',
		}),
		linksField({
			max: 6,
			description: 'Links unterhalb aller Spalten.',
			group: 'content',
		}),
		defineField({
			name: 'images',
			title: 'Bilder',
			description:
				'Optional: eine Zeile mit Bildern unter dem Text. Ein Bild füllt die Breite, zwei stehen nebeneinander, ab drei in einem Raster.',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'image',
					title: 'Bild',
					options: { hotspot: true, metadata: ['lqip'] },
					fields: [defineField({ name: 'alt', title: 'Alternativtext', type: 'string' })],
				}),
			],
			group: 'content',
		}),
		toneField(),
	],
	preview: {
		select: { heading: 'heading', label: 'label', layout: 'layout' },
		prepare: ({ heading, label, layout }) => ({
			title: heading || label || 'Text',
			subtitle: `Text (${layouts.find((item) => item.value === (layout ?? 'sideHeading'))?.title ?? layout})`,
		}),
	},
})
