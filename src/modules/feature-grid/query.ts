import { groq } from 'next-sanity'
import { LINK_QUERY } from '@/sanity/lib/fragments'

// @sanity-typegen-ignore
export const FEATURE_GRID_QUERY = groq`
	_type == 'feature-grid' => {
		items[]{
			...,
			cta{
				...,
				link{ ${LINK_QUERY} }
			}
		}
	}
`
