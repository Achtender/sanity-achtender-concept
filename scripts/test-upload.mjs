import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'

const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE, '.config', 'sanity', 'config.json'), 'utf8'))
const client = createClient({ projectId: 'm6270lqc', dataset: 'production', apiVersion: '2025-01-01', token: cfg.authToken, useCdn: false })

const url = 'https://payload-achtender-concept.vercel.app/api/media/file/PWT_00-Titelbild-300x169.avif/'
const res = await fetch(url)
console.log('fetch', res.status, res.headers.get('content-type'))
const buf = Buffer.from(await res.arrayBuffer())
const asset = await client.assets.upload('image', buf, { filename: 'test-pwt.avif', contentType: 'image/avif' })
console.log(asset)
await client.delete(asset._id)
