import { groq } from 'next-sanity'

// Shared GROQ fragments — kept separate from queries.ts so module files can
// import them without circular imports.

/** Path of a page, post or project (without trailing slash). */
// @sanity-typegen-ignore
export const DOC_PATH_QUERY = groq`
	select(
		_type == 'page' && metadata.slug.current == 'index' => '/',
		_type == 'blog.post' => '/aktuelles/' + coalesce(category->slug.current, 'blog') + '/' + metadata.slug.current,
		_type == 'project' => '/referenzen/' + metadata.slug.current,
		'/' + metadata.slug.current
	)
`

// @sanity-typegen-ignore
export const LINK_QUERY = groq`
	...,
	type == 'internal' => {
		internal->{
			_type,
			title,
			'slug': ${DOC_PATH_QUERY}
		}
	},
	type == 'file' => {
		'file': file.asset->{ url, mimeType, size }
	}
`

/** Resolves the links and references of every module. */
// @sanity-typegen-ignore
export const MODULES_QUERY = groq`
	...,
	defined(link) => { link{ ${LINK_QUERY} } },
	defined(labelLink) => { labelLink{ ${LINK_QUERY} } },
	defined(links) => { links[]{ ${LINK_QUERY} } },
	_type == 'text-block' => {
		columns[]{
			...,
			links[]{ ${LINK_QUERY} }
		}
	},
	defined(items) => {
		items[]{
			...,
			defined(link) => { link{ ${LINK_QUERY} } },
			defined(links) => { links[]{ ${LINK_QUERY} } }
		}
	},
	_type == 'pricing' => {
		plans[]{
			...,
			link{ ${LINK_QUERY} }
		}
	},
	_type == 'form-block' => {
		form->
	},
	_type == 'prose' => {
		content[]{
			...,
			_type == 'link-button' => { link{ ${LINK_QUERY} } }
		}
	}
`
