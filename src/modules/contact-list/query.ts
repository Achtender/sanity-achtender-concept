import { groq } from 'next-sanity'

// @sanity-typegen-ignore
export const CONTACT_LIST_QUERY = groq`
	_type == 'contact-list' => {
		people[]->{
			_id,
			name,
			title,
			email,
			phone,
			image{
				...,
				asset->{
					...,
					metadata
				}
			}
		}
	}
`
