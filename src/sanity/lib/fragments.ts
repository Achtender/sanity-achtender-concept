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

/**
 * Path matching of `global-module` documents against the page path `$slug`
 * (without leading/trailing slash, `index` for the home page). Matches whole
 * segments: `leistungen` targets `leistungen` and `leistungen/…`, but not
 * `leistungen-extra`. A trailing slash (`leistungen/`) targets only the
 * subpages. Shared by the page query, the draft-mode banner and the Assist
 * markdown source so they always agree.
 */
// @sanity-typegen-ignore
export const GLOBAL_MODULE_EXCLUDE_QUERY = groq`
	select(
		defined(excludePaths) => count(excludePaths[
			select(
				string::split(@, '/')[-1] == '' => string::startsWith($slug, @),
				$slug == @ || string::startsWith($slug, @ + '/')
			)
		]) == 0,
		true
	)
`

// @sanity-typegen-ignore
export const GLOBAL_MODULE_PATH_QUERY = groq`
	select(
		string::split(path, '/')[-1] == '' => string::startsWith($slug, path),
		$slug == path || string::startsWith($slug, path + '/')
	)
	&& ${GLOBAL_MODULE_EXCLUDE_QUERY}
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
