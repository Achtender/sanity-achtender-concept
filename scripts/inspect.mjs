import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createClient } from '@sanity/client'

const cfg = JSON.parse(
	fs.readFileSync(path.join(os.homedir(), '.config/sanity/config.json'), 'utf8'),
)
const client = createClient({
	projectId: 'm6270lqc',
	dataset: 'production',
	apiVersion: '2025-01-01',
	token: cfg.authToken,
	useCdn: false,
})

const result = await client.fetch(`*[_type == 'page' && metadata.slug.current == 'agentur'][0]{
	modules[_type == 'image-gallery']{
		-key,
		rows[]{
			-key,
			images[]{
				-key,
				_type,
				alt
			}
		}
	}
}`)
console.log(JSON.stringify(result, null, 1)?.slice(0, 2000))
