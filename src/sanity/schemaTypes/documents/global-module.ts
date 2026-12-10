import { defineArrayMember, defineField, defineType } from 'sanity'
import { CubeIcon } from '@sanity/icons/Cube'
import { count } from '@/lib/utils'
import modules from '../fragments/modules'

/** `leistungen`, `leistungen/webdesign` or `leistungen/` (subpages only) — never a leading slash. */
const EXCLUDE_PATH = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*\/?$/
const PATH = /^(\*|[a-z0-9_-]+(\/[a-z0-9_-]+)*\/?)$/

export default defineType({
	name: 'global-module',
	title: 'Globaler Abschnitt',
	type: 'document',
	icon: CubeIcon,
	fieldsets: [
		{
			name: 'path',
			title: 'Zielseiten',
			description:
				'Gilt für Seiten, nicht für Projekte. Beiträge zeigen nur die „Abschnitte danach“ eines Eintrags mit dem Pfad „aktuelles/“.',
			options: { columns: 2 },
		},
	],
	fields: [
		defineField({
			name: 'identifier',
			title: 'Bezeichnung',
			description: 'Nur zur Orientierung im Studio.',
			type: 'string',
		}),
		defineField({
			name: 'path',
			title: 'Pfad',
			description:
				'* = alle Seiten. „leistungen“ = die Seite /leistungen/ und alle ihre Unterseiten. Mit „/“ am Ende („leistungen/“) nur die Unterseiten. Ohne „/“ am Anfang.',
			type: 'string',
			placeholder: 'z. B. *, leistungen, aktuelles/',
			validation: (Rule) =>
				Rule.regex(PATH).error(
					'Nur Kleinbuchstaben, Ziffern, „-“ und „_“, Ebenen mit „/“ getrennt, ohne „/“ am Anfang – oder * für alle Seiten.',
				),
			fieldset: 'path',
		}),
		defineField({
			name: 'excludePaths',
			title: 'Ausgenommene Pfade',
			description:
				'Diese Seiten und ihre Unterseiten zeigen die Abschnitte nicht. Gleiche Schreibweise wie beim Pfad.',
			type: 'array',
			of: [
				defineArrayMember({
					type: 'string',
					title: 'Pfad',
					placeholder: 'z. B. leistungen/archiv',
					validation: (Rule) => [
						Rule.required(),
						Rule.regex(EXCLUDE_PATH).error(
							'Nur Kleinbuchstaben, Ziffern, „-“ und „_“, Ebenen mit „/“ getrennt, ohne „/“ am Anfang.',
						),
					],
				}),
			],
			fieldset: 'path',
		}),
		defineField({
			...modules(),
			name: 'before',
			title: 'Abschnitte davor',
			description: 'Erscheinen vor den Abschnitten der Seite.',
		}),
		defineField({
			...modules(),
			name: 'after',
			title: 'Abschnitte danach',
			description: 'Erscheinen nach den Abschnitten der Seite.',
		}),
	],
	preview: {
		select: {
			identifier: 'identifier',
			path: 'path',
			before: 'before',
			after: 'after',
		},
		prepare: ({ identifier, path, before, after }) => {
			const modules = count([...(before ?? []), ...(after ?? [])], 'Abschnitt', 'Abschnitte')
			return {
				title: identifier ? `${identifier} (${modules})` : modules,
				subtitle: path === '*' ? 'Alle Seiten' : path ? `/${path}` : 'Kein Pfad',
			}
		},
	},
})
