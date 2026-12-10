import type { MetadataRoute } from 'next'
import { dev, ROUTES } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
	if (dev) {
		return { rules: { userAgent: '*', disallow: '/' } }
	}

	const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')

	return {
		rules: {
			userAgent: '*',
			allow: '/',
			disallow: [`/${ROUTES.studio}/`, '/api/'],
		},
		sitemap: baseUrl ? `${baseUrl}/sitemap.xml` : undefined,
	}
}
