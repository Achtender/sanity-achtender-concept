import fs from 'node:fs'
import path from 'node:path'

const BASE = 'https://payload-achtender-concept.vercel.app'
const OUT = path.join(process.cwd(), 'scripts', '.data')
fs.mkdirSync(OUT, { recursive: true })

async function get(p) {
	const res = await fetch(BASE + p)
	if (!res.ok) throw new Error(`${p} -> ${res.status}`)
	return res.json()
}

const globals = ['header', 'footer', 'settings']
for (const g of globals) {
	const data = await get(`/api/globals/${g}`)
	fs.writeFileSync(path.join(OUT, `global-${g}.json`), JSON.stringify(data, null, 2))
	console.log('global', g, 'ok')
}

const collections = [
	['pages', '/api/pages?limit=200&depth=4&draft=false'],
	['projects', '/api/projects?limit=200&depth=4'],
	['posts', '/api/posts?limit=500&depth=4'],
	['categories', '/api/categories?limit=100&depth=2'],
	['media', '/api/media?limit=1000&depth=0'],
	['users', '/api/users?limit=50&depth=0'],
	['tags', '/api/tags?limit=200&depth=0'],
]

for (const [name, url] of collections) {
	try {
		const data = await get(url)
		const docs = Array.isArray(data) ? data : data.docs
		fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(docs, null, 2))
		console.log(name, docs?.length)
	} catch (e) {
		console.log('FAIL', name, e.message)
	}
}
