import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const EVENT_CARD_QUERY = groq`
	_type == 'event-card' => {
		ctas[]{
			...,
			link{ ${LINK_QUERY} }
		}
	}
`
