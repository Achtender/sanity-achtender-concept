import { defineField, defineType } from 'sanity'
import { linkField, richTextField } from '../fragments/fields'

/** Company data, navigation and defaults that are reused across the site. */
export default defineType({
	name: 'site',
	title: 'Website-Einstellungen',
	type: 'document',
	groups: [
		{ name: 'contact', title: 'Kontakt', default: true },
		{ name: 'navigation', title: 'Navigation' },
		{ name: 'projectCta', title: 'Projektanfrage' },
		{ name: 'branding', title: 'Branding' },
	],
	fields: [
		defineField({
			name: 'title',
			title: 'Titel der Website',
			type: 'string',
			validation: (Rule) => Rule.required(),
			group: 'branding',
		}),
		defineField({
			name: 'description',
			title: 'Kurzbeschreibung',
			description:
				'Ein bis zwei Sätze darüber, was Achtender macht, für wen und wo. Wird in /llms.txt als Zusammenfassung für KI-Assistenten ausgegeben.',
			type: 'text',
			rows: 3,
			group: 'branding',
		}),
		defineField({
			name: 'logo',
			type: 'logo',
			group: 'branding',
		}),
		defineField({
			name: 'ogimage',
			title: 'Vorschaubild für soziale Medien',
			type: 'image',
			options: { hotspot: true },
			group: 'branding',
		}),

		defineField({
			name: 'companyName',
			title: 'Firmenname',
			type: 'string',
			initialValue: 'Achtender GmbH',
			group: 'contact',
		}),
		defineField({ name: 'street', title: 'Straße', type: 'string', group: 'contact' }),
		defineField({ name: 'postalCode', title: 'PLZ', type: 'string', group: 'contact' }),
		defineField({ name: 'city', title: 'Ort', type: 'string', group: 'contact' }),
		defineField({
			name: 'phone',
			title: 'Telefon (Anzeige)',
			description: 'Z. B. 07171 876 22 99',
			type: 'string',
			group: 'contact',
		}),
		defineField({ name: 'email', title: 'E-Mail', type: 'string', group: 'contact' }),

		defineField({
			name: 'header',
			title: 'Hauptnavigation',
			description: 'Links in der Kopfzeile (große Bildschirme).',
			type: 'reference',
			to: [{ type: 'navigation' }],
			group: 'navigation',
		}),
		defineField({
			name: 'menu',
			title: 'Menü',
			description: 'Weitere Links im aufklappbaren Menü.',
			type: 'reference',
			to: [{ type: 'navigation' }],
			group: 'navigation',
		}),
		linkField({
			name: 'menuCta',
			title: 'Link unten im Menü',
			group: 'navigation',
		}),
		defineField({
			name: 'footer',
			title: 'Navigation im Fußbereich',
			type: 'reference',
			to: [{ type: 'navigation' }],
			group: 'navigation',
		}),
		defineField({
			name: 'bottom',
			title: 'Rechtliches',
			type: 'reference',
			to: [{ type: 'navigation' }],
			group: 'navigation',
		}),
		defineField({
			name: 'social',
			title: 'Social Media',
			type: 'reference',
			to: [{ type: 'navigation' }],
			group: 'navigation',
		}),
		defineField({
			name: 'newsletterForm',
			title: 'Newsletter-Formular',
			description:
				'Formular für die Newsletteranmeldung im Fußbereich: optionaler Text, E-Mail-Feld und optionale Themenauswahl.',
			type: 'reference',
			to: [{ type: 'form' }],
			group: 'navigation',
		}),

		defineField({
			name: 'projectCta',
			title: 'Abschnitt „Bereit für den nächsten Schritt?“',
			description:
				'Standardinhalte des schwarzen Abschnitts am Seitenende und von Projektanfrage-Abschnitten.',
			type: 'object',
			fields: [
				defineField({
					name: 'heading',
					title: 'Überschrift',
					type: 'string',
					initialValue: 'Bereit für den nächsten Schritt?',
				}),
				richTextField({ name: 'text', variant: 'simple' }),
				linkField(),
			],
			group: 'projectCta',
		}),
		linkField({
			name: 'projectBadgeLink',
			title: 'Ziel des runden „Projekt starten“-Buttons',
			group: 'projectCta',
		}),
	],
	preview: {
		prepare: () => ({ title: 'Website-Einstellungen' }),
	},
})
