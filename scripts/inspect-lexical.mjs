import fs from 'node:fs'
const posts = JSON.parse(fs.readFileSync('scripts/.data/posts.json', 'utf8'))
let internal = null
let upload = null
function scan(n) {
	if (!n || typeof n !== 'object') return
	if (n.type === 'link' && !internal) internal = n
	if (n.type === 'upload' && !upload) upload = n
	for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(scan) : scan(v)
}
posts.forEach((p) => scan(p.content))
console.log('INTERNAL', JSON.stringify(internal, (k, v) => (k === 'children' ? '[children]' : v), 1).slice(0, 1200))
console.log('UPLOAD', JSON.stringify(upload, (k, v) => (k === 'sizes' ? '[sizes]' : v), 1).slice(0, 900))
const formats = new Set()
function scan2(n) {
	if (!n || typeof n !== 'object') return
	if (typeof n.format === 'number') formats.add(n.format)
	for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(scan2) : scan2(v)
}
posts.forEach((p) => scan2(p.content))
console.log('FORMATS', [...formats])
const styles = new Set()
function scan3(n) {
	if (!n || typeof n !== 'object') return
	if (n.type === 'heading') styles.add(n.tag + '|' + n.textStyle)
	if (n.type === 'list') styles.add('list:' + n.tag + '/' + n.listType)
	if (n.type === 'quote') styles.add('quote')
	if (n.type === 'horizontalrule') styles.add('hr')
	for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(scan3) : scan3(v)
}
posts.forEach((p) => scan3(p.content))
console.log('STYLES', [...styles])
