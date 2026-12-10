import type { NextConfig } from 'next'
import { groq } from 'next-sanity'
import { sanity } from 'next-sanity/live/cache-life'
import { BASE_URL } from './src/lib/env'
import { client } from './src/sanity/lib/client'

// Only the production domain may be indexed (not *.vercel.app or preview deployments)
const PRODUCTION_HOSTNAME = BASE_URL && new URL(BASE_URL).hostname

const nextConfig: NextConfig = {
	reactCompiler: true,

	// The site uses trailing slashes, like the previous WordPress site and the Payload prototype
	trailingSlash: true,

	cacheComponents: true,
	partialPrefetching: true,
	cacheLife: { default: sanity },

	turbopack: {
		ignoreIssue: [
			// Lightning CSS doesn't recognize newer pseudo-elements like ::scroll-button() yet
			{ path: '**/src/app.css', title: /Parsing CSS source code failed/ },
		],
	},

	images: {
		qualities: [50, 75],
		localPatterns: [{ pathname: '/api/og' }, { pathname: '/_next/static/media/**' }],
		remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
	},

	async headers() {
		if (!PRODUCTION_HOSTNAME) return []

		return [
			{
				source: '/:path*',
				missing: [
					{
						type: 'host',
						value: PRODUCTION_HOSTNAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
					},
				],
				headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
			},
		]
	},

	async rewrites() {
		return [
			{ source: '/:slug.md', destination: '/api/md/:slug' },
			{ source: '/:path*/:slug.md', destination: '/api/md/:path*/:slug' },
		]
	},

	async redirects() {
		const sanityRedirects = await client.fetch(
			groq`*[_type == 'redirect']{
				source,
				'destination': select(
					destination.type == 'internal' =>
						select(
							destination.internal->._type == 'blog.post' => '/aktuelles/' + coalesce(destination.internal->.category->slug.current, 'blog'),
							destination.internal->._type == 'project' => '/referenzen',
							''
						) + select(
							destination.internal->.metadata.slug.current == 'index' => '/',
							'/' + destination.internal->.metadata.slug.current + '/'
						),
					destination.external
				),
				'permanent': true
			}`,
		)

		// One broken redirect document must not fail the whole build: Next.js rejects
		// sources that don't start with `/` and empty destinations (e.g. a target without slug).
		const validRedirects = (
			sanityRedirects as { source?: string; destination?: string | null; permanent: boolean }[]
		).filter((redirect): redirect is { source: string; destination: string; permanent: boolean } => {
			const valid =
				typeof redirect.source === 'string' &&
				redirect.source.startsWith('/') &&
				typeof redirect.destination === 'string' &&
				redirect.destination.length > 0
			if (!valid) {
				console.warn(
					`Skipping invalid redirect from Sanity: ${JSON.stringify(redirect)}`,
				)
			}
			return valid
		})

		return [
			{ source: '/index', destination: '/', permanent: true },
			...validRedirects,
		]
	},
}

export default nextConfig
