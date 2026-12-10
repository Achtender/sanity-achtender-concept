export const dev = process.env.NODE_ENV === 'development'

export const BASE_URL = dev
	? process.env.NEXT_PUBLIC_VERCEL_URL
		? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
		: 'http://localhost:3000'
	: process.env.NEXT_PUBLIC_BASE_URL!

export const ROUTES = {
	studio: 'admin',
	projects: 'referenzen',
	a11y: 'accessibility-statement',
} as const
