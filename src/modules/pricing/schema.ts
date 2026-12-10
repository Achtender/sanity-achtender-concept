import { defineArrayMember, defineField } from 'sanity'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { count, getBlockText } from '@/lib/utils'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'

export default defineModule({
	name: 'pricing',
	title: 'Pricing',
	type: 'object',
	icon: CreditCardIcon,
	groups: [{ name: 'content', default: true }],
	fields: [
		defineField({
			name: 'eyebrow',
			type: 'string',
			group: 'content',
		}),
		defineField({
			name: 'intro',
			type: 'array',
			of: [{ type: 'block' }],
			group: 'content',
		}),
		defineField({
			name: 'plans',
			type: 'array',
			group: 'content',
			of: [
				defineArrayMember({
					name: 'plan',
					type: 'object',
					fields: [
						defineField({ name: 'name', type: 'string', validation: (Rule) => Rule.required() }),
						defineField({ name: 'label', type: 'string', description: 'e.g. "Sicher und stabil"' }),
						defineField({ name: 'description', type: 'text', rows: 3 }),
						defineField({ name: 'priceMonthly', type: 'string' }),
						defineField({ name: 'priceYearly', type: 'string' }),
						defineField({ name: 'features', type: 'array', of: [{ type: 'string' }] }),
						defineField({ name: 'ctas', title: 'Call-to-actions', type: 'array', of: [{ type: 'cta' }] }),
						defineField({ name: 'highlighted', type: 'boolean', initialValue: false }),
					],
					preview: {
						select: { title: 'name', subtitle: 'priceMonthly' },
					},
				}),
			],
			validation: (Rule) => Rule.min(1),
		}),
		defineField({
			name: 'note',
			type: 'array',
			of: [{ type: 'block' }],
			group: 'content',
		}),
	],
	preview: {
		select: { intro: 'intro', plans: 'plans' },
		prepare: ({ intro, plans }) => ({
			title: getBlockText(intro),
			subtitle: `Pricing (${count(plans, 'plan')})`,
		}),
	},
})
