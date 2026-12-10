/**
 * German slug generator for the Studio's "Generate" button.
 * Sanity's default (speakingurl, English) turns "Hosting & Wartung" into
 * `hosting-and-wartung`; this produces `hosting-und-wartung`.
 */
export function slugifyDe(input: string, maxLength = 200): string {
	return (input ?? '')
		.toLowerCase()
		.replace(/&/g, ' und ')
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/€/g, ' eur ')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '') // remaining accents: é → e
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, maxLength)
		.replace(/-+$/, '')
}

/** One path segment: lowercase letters, digits and single hyphens, e.g. `ueber-uns`. */
export const SLUG_SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** One or more segments separated by `/`, e.g. `leistungen/webdesign` (pages only). */
export const SLUG_PATH = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/
