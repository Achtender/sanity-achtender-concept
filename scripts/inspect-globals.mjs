import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'
const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE, '.config', 'sanity', 'config.json'), 'utf8'))
const client = createClient({ projectId: 'm6270lqc', dataset: 'production', apiVersion: '2025-01-01', token: cfg.authToken, useCdn: false })
const docs = await client.fetch(`*[_type == 'global-module']{..., before[]{_type}, after[]{_type}}`)
console.log(JSON.stringify(docs, null, 2))
