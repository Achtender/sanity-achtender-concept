import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const TEXT_SECTION_QUERY = groq`
	_type == 'text-section' => {
		ctas[]{
			...,
			link{ ${LINK_QUERY} }
		}
	}
`
