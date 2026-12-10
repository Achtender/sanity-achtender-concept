import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const PROJECT_REVEAL_QUERY = groq`
	_type == 'project-reveal' => {
		labelCta{
			...,
			link{ ${LINK_QUERY} }
		}
	}
`
