import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const PRICING_QUERY = groq`
	_type == 'pricing' => {
		plans[]{
			...,
			ctas[]{
				...,
				link{ ${LINK_QUERY} }
			}
		}
	}
`
