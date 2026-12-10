import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'
const cfg = JSON.parse(fs.readFileSync(path.join(process.env.USERPROFILE, '.config', 'sanity', 'config.json'), 'utf8'))
const client = createClient({ projectId: 'm6270lqc', dataset: 'production', apiVersion: '2025-01-01', token: cfg.authToken, useCdn: false })
const res = await client.transaction().createIfNotExists({_id:'probe-a',_type:'page'},{_id:'probe-b',_type:'page'}).commit()
console.log('res', JSON.stringify(res).slice(0,500))
console.log(await client.fetch(`*[_id in ['probe-a','probe-b']]{_id,_type}`))
await client.delete('probe-a'); await client.delete('probe-b')
