import type { Metadata } from 'next'
import { VisualEditing } from 'next-sanity/visual-editing'
import { draftMode } from 'next/headers'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { preconnect } from 'react-dom'
import { BASE_URL, dev, ROUTES } from '@/lib/env'
import { getDynamicFetchOptions, SanityLive } from '@/sanity/lib/live'
import Announcement from '@/ui/announcement'
import DraftModeBanner from '@/ui/draft-mode-banner'
import Footer from '@/ui/footer'
import Header from '@/ui/header'
import '@/app.css'
import '../../../public/assets/fonts/fonts.css'

// Resolves relative metadata URLs (e.g. `alternates.canonical`) against the production domain
export const metadata: Metadata = {
	metadataBase: BASE_URL ? new URL(BASE_URL) : undefined,
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	preconnect('https://cdn.sanity.io')

	// Resolved up front and rendered without <Suspense>, so header, main and
	// footer arrive together (no loading fallback or layout shift)
	const [{ isEnabled: isDraftMode }, fetchOptions] = await Promise.all([
		draftMode(),
		getDynamicFetchOptions(),
	])

	return (
		<html lang="de" data-scroll-behavior="smooth">
			<NuqsAdapter>
				<body className="bg-background text-foreground antialiased">
					<a href="#main-content" className="skip-link">
						Zum Hauptinhalt springen
					</a>
					<a href={`/${ROUTES.a11y}`} className="skip-link">
						Barrierefreiheitserklärung
					</a>

					<Announcement {...fetchOptions} />
					<Header {...fetchOptions} />

					<main id="main-content" tabIndex={-1}>
						{children}
					</main>

					<Footer {...fetchOptions} />

					<SanityLive includeDrafts={isDraftMode || dev} />

					{isDraftMode && (
						<>
							<VisualEditing />
							<DraftModeBanner />
						</>
					)}
				</body>
			</NuqsAdapter>
		</html>
	)
}
