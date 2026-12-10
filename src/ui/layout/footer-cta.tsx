import CallToAction from '@/modules/call-to-action'
import type { DynamicFetchOptions } from '@/sanity/lib/live'

/** The dark "Bereit für den nächsten Schritt?" band above the footer, with the texts from the site settings. */
export function FooterCta(props: DynamicFetchOptions) {
	return <CallToAction tone="dark" useDefaults showContact {...props} />
}
