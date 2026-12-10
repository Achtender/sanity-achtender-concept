import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'
const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE, '.config', 'sanity', 'config.json'), 'utf8'))
const client = createClient({ projectId: 'm6270lqc', dataset: 'production', apiVersion: '2025-01-01', token: cfg.authToken, useCdn: false })
console.log(await client.fetch(`count(*[_type == 'page'])`))
console.log(await client.fetch(`*[_type == 'page']{_id, title, 'slug': metadata.slug.current}`))
