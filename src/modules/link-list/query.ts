import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const LINK_LIST_MODULE_QUERY = groq`
	_type == 'link-list' => {
		links[]{
			${LINK_QUERY}
		}
	}
`
