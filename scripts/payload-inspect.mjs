const BASE = 'https://payload-achtender-concept.vercel.app'

const paths = [
	'/api/globals/header',
	'/api/globals/footer',
	'/api/globals/settings',
	'/api/projects?limit=1&depth=0',
	'/api/posts?limit=1&depth=0',
	'/api/categories?limit=100',
	'/api/media?limit=3&depth=0',
]

for (const p of paths) {
	const r = await fetch(BASE + p)
	const j = await r.json()
	console.log('\n===', p, r.status, '===')
	if (p.includes('limit=100')) {
		console.log(JSON.stringify(j, null, 1).slice(0, 4000))
	} else if (p.includes('?limit=1')) {
		const d = Array.isArray(j) ? j : j.docs
		console.log(JSON.stringify(d?.[0], null, 1).slice(0, 6000))
	} else {
		console.log(JSON.stringify(j, null, 1).slice(0, 6000))
	}
}
