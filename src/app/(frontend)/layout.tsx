import type { Metadata, Viewport } from 'next'
import { VisualEditing } from 'next-sanity/visual-editing'
import localFont from 'next/font/local'
import { draftMode } from 'next/headers'
import { Suspense, ViewTransition } from 'react'
import { preconnect } from 'react-dom'
import { BASE_URL, dev } from '@/lib/env'
import { SanityLive } from '@/sanity/lib/live'
import DraftModeBanner from '@/ui/draft-mode-banner'
import { DynamicSiteFooter, SiteFooter } from '@/ui/layout/site-footer'
import { DynamicSiteHeader, SiteHeader } from '@/ui/layout/site-header'
import '@/app.css'

const satoshi = localFont({
	src: [
		{ path: './fonts/Satoshi-Variable.woff2', weight: '300 900', style: 'normal' },
		{ path: './fonts/Satoshi-VariableItalic.woff2', weight: '300 900', style: 'italic' },
	],
	variable: '--font-satoshi',
	display: 'swap',
})

export const metadata: Metadata = {
	// Resolves relative metadata URLs (e.g. `alternates.canonical`) against the production domain
	metadataBase: BASE_URL ? new URL(BASE_URL) : undefined,
	title: {
		default: 'Achtender – Werbeagentur in Schwäbisch Gmünd',
		template: '%s – Achtender',
	},
	description:
		'Wir entwickeln strategische Kommunikationslösungen, ganzheitliche Markensysteme und sorgen mit kanalübergreifenden Werbekampagnen für Aufmerksamkeit',
	icons: {
		icon: [{ url: '/favicon.png', type: 'image/png' }],
		apple: [{ url: '/icon-192x192.png', type: 'image/png' }],
	},
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: '#000000',
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	preconnect('https://cdn.sanity.io')

	const { isEnabled: isDraftMode } = await draftMode()
	const showDrafts = isDraftMode || dev

	return (
		<html lang="de" className={satoshi.variable} data-scroll-behavior="smooth">
			<body>
				<a
					href="#main"
					className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-3 focus:text-base focus:font-strong focus:shadow-lg focus:outline-2 focus:outline-black"
				>
					Zum Inhalt springen
				</a>

				{showDrafts ? (
					<ViewTransition update="auto" default="none">
						<Suspense fallback={<div className="h-20" />}>
							<DynamicSiteHeader />
						</Suspense>
					</ViewTransition>
				) : (
					<SiteHeader perspective="published" stega={false} />
				)}

				<main id="main" className="wp-main" tabIndex={-1}>
					{children}
				</main>

				{showDrafts ? (
					<ViewTransition update="auto" default="none">
						<Suspense>
							<DynamicSiteFooter />
						</Suspense>
					</ViewTransition>
				) : (
					<SiteFooter perspective="published" stega={false} />
				)}

				<SanityLive includeDrafts={showDrafts} />

				{isDraftMode && (
					<>
						<VisualEditing />
						<DraftModeBanner />
					</>
				)}
			</body>
		</html>
	)
}
