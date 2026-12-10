import type { Metadata } from 'next'
import { ArrowLink } from '@/ui/arrow-link'

export const metadata: Metadata = {
	title: 'Seite nicht gefunden',
	robots: { index: false },
}

export default function NotFound() {
	return (
		<div className="wp-section py-20 md:py-32">
			<div className="wp-row">
				<p className="wp-hint">Fehler 404</p>
				<h1 className="page-text-display -ml-1.5">Hier gibt es nichts zu essen.</h1>
				<p className="max-w-xl text-base">
					Die Seite, die Sie suchen, existiert nicht oder wurde verschoben.
				</p>
				<ArrowLink href="/">Zur Startseite</ArrowLink>
			</div>
		</div>
	)
}
