import { NextResponse, type NextRequest } from 'next/server'

/**
 * Serve Markdown to clients that explicitly ask for it via content negotiation.
 *
 * We intentionally do NOT rewrite based on user-agent sniffing. The markdown
 * route only serves pages that have a curated `markdown` field, so blind
 * rewrites would return 404s to AI crawlers for most of the site (including
 * projects and category pages). Crawlers get the full HTML; the markdown
 * copies are discoverable via `alternates` link tags and `/llms.txt`.
 *
 * Example:
 *   Accept: text/markdown  -> /api/md/<path>
 *
 * See src/proxy.test.ts.
 */
export function proxy(req: NextRequest) {
	const wantsMd = req.headers.get('accept')?.includes('text/markdown')
	if (!wantsMd) return

	const { pathname } = req.nextUrl
	const url = req.nextUrl.clone()
	url.pathname = `/api/md${pathname === '/' ? '/index' : pathname}`

	const res = NextResponse.rewrite(url)
	res.headers.append('Vary', 'Accept')
	return res
}

export const config = {
	// skip api, studio, _next, and anything with a file extension (incl. .md)
	matcher: ['/((?!api|admin|_next|.*\\..*).*)'],
}
