import { defineField, defineType } from 'sanity'
import { AKTUELLES_BASE } from '@/lib/blog'
import { ROUTES } from '@/lib/env'
import { SLUG_PATH, SLUG_SEGMENT, slugifyDe } from '@/sanity/lib/slugify'
import CharacterCount from '@/sanity/ui/character-count'

export default defineType({
	name: 'metadata',
	title: 'Metadaten',
	type: 'object',
	fields: [
		defineField({
			name: 'title',
			title: 'Titel für Suchmaschinen',
			description: 'Erscheint im Browser-Tab und in den Suchergebnissen. Empfohlen: höchstens 60 Zeichen.',
			type: 'string',
			validation: (Rule) => Rule.max(60).warning(),
			components: {
				input: (props) => <CharacterCount max={60} {...props} />,
			},
		}),
		defineField({
			name: 'description',
			title: 'Beschreibung für Suchmaschinen',
			description: 'Kurzer Text unter dem Titel in den Suchergebnissen. Empfohlen: höchstens 160 Zeichen.',
			type: 'text',
			validation: (Rule) => Rule.max(160).warning(),
			components: {
				input: (props) => <CharacterCount as="textarea" max={160} {...props} />,
			},
		}),
		defineField({
			name: 'slug',
			title: 'URL-Pfad',
			description:
				'Teil der Webadresse, z. B. „ueber-uns“: Kleinbuchstaben, ohne Leerzeichen und ohne „/“ am Anfang oder Ende. Seiten können mit „/“ verschachtelt werden, z. B. „leistungen/webdesign“. Die Startseite hat den Pfad „index“.',
			type: 'slug',
			options: {
				source: (doc: any) => doc.title || doc.metadata?.title,
				slugify: (input: string) => slugifyDe(input),
			},
			validation: (Rule) => [
				Rule.required(),
				Rule.custom((slug, context) => {
					const current = slug?.current
					if (!current) return true
					if (context.document?._type === 'page') {
						return SLUG_PATH.test(current)
							? true
							: 'Nur Kleinbuchstaben, Ziffern und Bindestriche; Unterseiten mit „/“ trennen (kein „/“ am Anfang oder Ende), z. B. „leistungen/webdesign“.'
					}
					return SLUG_SEGMENT.test(current)
						? true
						: 'Nur Kleinbuchstaben, Ziffern und Bindestriche, ohne „/“ und Leerzeichen, z. B. „mein-beitrag“.'
				}),
				Rule.custom((slug, context) => {
					if (context.document?._type !== 'page') return true
					const current = slug?.current
					if (
						current &&
						new RegExp(`^(${AKTUELLES_BASE}|${ROUTES.projects})/`).test(current)
					) {
						return `Dieser Pfad ist reserviert: Adressen unter /${AKTUELLES_BASE}/ und /${ROUTES.projects}/ entstehen automatisch aus Beiträgen und Projekten. Bitte stattdessen einen Beitrag oder ein Projekt anlegen.`
					}
					return true
				}),
				Rule.custom((slug, context) => {
					if (context.document?._type !== 'page') return true
					if (slug?.current === 'index') {
						return 'Diese Seite ist die Startseite (/).'
					}
					return true
				}).info(),
			],
		}),
		defineField({
			name: 'image',
			title: 'Vorschaubild für soziale Medien',
			description:
				'Wird beim Teilen angezeigt, z. B. auf LinkedIn oder in Messengern. Ohne eigenes Bild wird das Beitrags- bzw. Projektbild verwendet, sonst das Standardbild aus den Website-Einstellungen oder ein automatisch erzeugtes Bild.',
			type: 'image',
			options: {
				hotspot: true,
				metadata: ['lqip'],
			},
		}),
		defineField({
			name: 'noIndex',
			title: 'Nicht in Suchmaschinen anzeigen',
			description: 'Setzt „noindex“: Suchmaschinen nehmen diese Seite nicht in ihre Ergebnisse auf.',
			type: 'boolean',
			initialValue: false,
		}),
	],
})
