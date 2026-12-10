import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const SHOWCASE_CARDS_QUERY = groq`
	_type == 'showcase-cards' => {
		items[]{
			...,
			cta{
				...,
				link{ ${LINK_QUERY} }
			}
		}
	}
`
