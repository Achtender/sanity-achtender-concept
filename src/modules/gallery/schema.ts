import { defineArrayMember, defineField } from 'sanity'
import { ImagesIcon } from '@sanity/icons/Images'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { count } from '@/lib/utils'
import { linkField } from '@/sanity/schemaTypes/fragments/fields'

export default defineModule({
	name: 'gallery',
	title: 'Bilder',
	type: 'object',
	icon: ImagesIcon,
	fields: [
		defineField({
			name: 'layout',
			title: 'Anordnung',
			type: 'string',
			options: {
				list: [
					{ title: 'Versetzte Paare', value: 'pairs' },
					{ title: 'Ein großes Bild', value: 'single' },
					{ title: 'Drei nebeneinander', value: 'row' },
					{ title: 'Scrollbare Leiste (z. B. Website-Screenshots)', value: 'strip' },
				],
			},
			initialValue: 'pairs',
		}),
		defineField({
			name: 'label',
			title: 'Label',
			description:
				'Optional. Kleine Beschriftung links neben den Bildern, z. B. „Räume mieten“.',
			type: 'string',
		}),
		linkField({
			name: 'labelLink',
			title: 'Link unter dem Label',
			hidden: ({ parent }: any) => !parent?.label,
		}),
		defineField({
			name: 'images',
			title: 'Bilder',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'image',
					options: { hotspot: true, metadata: ['lqip'] },
					fields: [defineField({ name: 'alt', title: 'Alternativtext', type: 'string' })],
				}),
			],
			validation: (Rule) => Rule.min(1),
		}),
	],
	preview: {
		select: { label: 'label', layout: 'layout', images: 'images', media: 'images.0' },
		prepare: ({ label, layout, images, media }) => ({
			title: label || count(images, 'Bild', 'Bilder'),
			subtitle: `Bilder (${layout ?? 'pairs'})`,
			media,
		}),
	},
})
