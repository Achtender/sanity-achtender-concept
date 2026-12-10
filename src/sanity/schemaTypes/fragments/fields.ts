import { defineArrayMember, defineField } from 'sanity'

type FieldOptions = {
	name?: string
	title?: string
	description?: string
	group?: string
	hidden?: any
	validation?: any
	fieldset?: string
}

const tones = {
	none: { title: 'Weiß', value: 'none' },
	cream: { title: 'Creme', value: 'cream' },
	mint: { title: 'Mint', value: 'mint' },
	dark: { title: 'Schwarz', value: 'dark' },
} as const

export type Tone = keyof typeof tones

export const toneField = (allowed: Tone[] = ['none', 'cream', 'mint', 'dark']) =>
	defineField({
		name: 'tone',
		title: 'Hintergrund',
		type: 'string',
		options: { list: allowed.map((tone) => tones[tone]), layout: 'radio' },
		initialValue: 'none',
		group: 'options',
	})

export const headingField = (options: FieldOptions = {}) =>
	defineField({
		name: 'heading',
		title: 'Überschrift',
		type: 'string',
		...options,
	})

export const linkField = (options: FieldOptions = {}) =>
	defineField({
		name: 'link',
		title: 'Link',
		type: 'link',
		...options,
	})

export const linksField = (options: FieldOptions & { max?: number } = {}) => {
	const { max, ...rest } = options
	return defineField({
		name: 'links',
		title: 'Links',
		type: 'array',
		of: [defineArrayMember({ type: 'link' })],
		...(max && { validation: (Rule: any) => Rule.max(max) }),
		...rest,
	})
}

export const imageField = (options: FieldOptions = {}) =>
	defineField({
		name: 'image',
		title: 'Bild',
		type: 'image',
		options: { hotspot: true, metadata: ['lqip'] },
		fields: [defineField({ name: 'alt', title: 'Alternativtext', type: 'string' })],
		...options,
	})

const linkAnnotation = {
	name: 'link',
	title: 'Link',
	type: 'object',
	fields: [
		defineField({
			name: 'href',
			title: 'URL',
			description: 'Z. B. https://…, /pfad/, mailto:… oder tel:…',
			type: 'url',
			validation: (Rule) =>
				Rule.uri({ scheme: ['http', 'https', 'mailto', 'tel'], allowRelative: true }),
		}),
		defineField({ name: 'blank', title: 'In neuem Tab öffnen', type: 'boolean' }),
	],
}

/**
 * Rich text (Portable Text).
 * - `simple`: paragraphs, bold/italic, links
 * - `default`: + h2–h4 and lists
 * - `article`: + images and link buttons
 */
export const richTextField = ({
	variant = 'default',
	...options
}: FieldOptions & { variant?: 'simple' | 'default' | 'article' } = {}) =>
	defineField({
		name: 'content',
		title: 'Text',
		type: 'array',
		of: [
			defineArrayMember({
				type: 'block',
				styles:
					variant === 'simple'
						? [{ title: 'Absatz', value: 'normal' }]
						: [
								{ title: 'Absatz', value: 'normal' },
								{ title: 'Überschrift 2', value: 'h2' },
								{ title: 'Überschrift 3', value: 'h3' },
								{ title: 'Überschrift 4', value: 'h4' },
								{ title: 'Zitat', value: 'blockquote' },
							],
				lists:
					variant === 'simple'
						? []
						: [
								{ title: 'Aufzählung', value: 'bullet' },
								{ title: 'Nummeriert', value: 'number' },
							],
				marks: {
					decorators: [
						{ title: 'Fett', value: 'strong' },
						{ title: 'Kursiv', value: 'em' },
					],
					annotations: [linkAnnotation],
				},
			}),
			...(variant === 'article'
				? [
						defineArrayMember({
							type: 'image',
							title: 'Bild',
							options: { hotspot: true, metadata: ['lqip'] },
							fields: [
								defineField({ name: 'alt', title: 'Alternativtext', type: 'string' }),
								defineField({ name: 'caption', title: 'Bildunterschrift', type: 'string' }),
							],
						}),
						defineArrayMember({
							name: 'link-button',
							title: 'Link-Button',
							type: 'object',
							fields: [
								defineField({
									name: 'appearance',
									title: 'Darstellung',
									type: 'string',
									options: {
										list: [
											{ title: 'Link mit Pfeil', value: 'arrow' },
											{ title: 'Button', value: 'button' },
										],
									},
									initialValue: 'arrow',
								}),
								defineField({ name: 'link', title: 'Link', type: 'link' }),
							],
							preview: {
								select: { title: 'link.label' },
								prepare: ({ title }) => ({ title: title || 'Link-Button' }),
							},
						}),
					]
				: []),
		],
		...options,
	})

/** One line per block, only bold and italic (e.g. the page title in the hero). */
export const headlineField = (options: FieldOptions = {}) =>
	defineField({
		name: 'title',
		title: 'Überschrift',
		description: 'Jeder Absatz wird als eigene Zeile dargestellt. Kursiv ist möglich.',
		type: 'array',
		of: [
			defineArrayMember({
				type: 'block',
				styles: [{ title: 'Zeile', value: 'normal' }],
				lists: [],
				marks: {
					decorators: [
						{ title: 'Fett', value: 'strong' },
						{ title: 'Kursiv', value: 'em' },
					],
					annotations: [],
				},
			}),
		],
		...options,
	})

/** Plain text of a Portable Text value, for previews. */
export const blockText = (blocks?: any[]) =>
	(blocks ?? [])
		.map((block) =>
			(block?.children ?? []).map((child: any) => child?.text ?? '').join(''),
		)
		.join(' ')
		.trim()
