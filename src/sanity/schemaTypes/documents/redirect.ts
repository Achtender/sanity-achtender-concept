import { defineField, defineType, type ValidationContext } from 'sanity'
import { PiFlowArrow } from 'react-icons/pi'
import { apiVersion } from '@/sanity/env'
import resolveSlug from '@/sanity/lib/resolve-slug'

// Next.js only accepts paths as redirect sources (absolute URLs fail `next build`)
const regex = /^\/\S*$/

/** URL path of the published and the draft version of a link target. */
const targetSlugs = (context: ValidationContext, id: string) =>
	context.getClient({ apiVersion }).fetch<{ published?: string; draft?: string }>(
		`{
			'published': *[_id == $id][0].metadata.slug.current,
			'draft': *[_id == 'drafts.' + $id][0].metadata.slug.current
		}`,
		{ id },
	)

export default defineType({
	name: 'redirect',
	title: 'Weiterleitung',
	icon: PiFlowArrow,
	type: 'document',
	fields: [
		defineField({
			name: 'source',
			title: 'Von (alter Pfad)',
			description:
				'Alte Adresse, die weitergeleitet werden soll. Platzhalter wie „:slug“ sind möglich. Weiterleitungen werden beim Build der Website übernommen und sind erst nach dem nächsten Deployment aktiv.',
			placeholder: 'z. B. /alter-pfad, /alter-blog/:slug',
			type: 'string',
			validation: (Rule) => [
				Rule.required(),
				Rule.regex(regex).error(
					'Muss ein Pfad sein, der mit „/“ beginnt, ohne Leerzeichen und ohne Domain, z. B. „/alter-pfad“.',
				),
				Rule.custom(async (source, context) => {
					if (!source) return true
					const id = (context.document?._id ?? '').replace(/^drafts\./, '')
					const duplicate = await context
						.getClient({ apiVersion })
						.fetch<string | null>(
							`*[_type == 'redirect' && source == $source && !(_id in [$id, 'drafts.' + $id])][0]._id`,
							{ source, id },
						)
					return duplicate ? 'Für diesen Pfad gibt es bereits eine Weiterleitung.' : true
				}),
			],
		}),
		defineField({
			name: 'destination',
			title: 'Nach (Ziel)',
			description: 'Seite, Beitrag, Projekt oder URL, auf die weitergeleitet wird.',
			type: 'link',
			validation: (Rule) => [
				Rule.required(),
				Rule.custom(async (link: any, context) => {
					if (!link) return true
					if (link.type === 'file') {
						return 'Eine Datei kann kein Weiterleitungsziel sein. Bitte „Interne Seite“ oder „Eigene URL“ wählen.'
					}
					if (link.type === 'external') {
						return link.external ? true : 'Bitte eine URL angeben.'
					}

					// internal: the target needs a URL path, otherwise the redirect is skipped
					const ref = link.internal?._ref
					if (!ref) return 'Bitte ein Ziel auswählen.'
					const target = await targetSlugs(context, ref)
					return target.published || target.draft ? true : 'Das Ziel hat keinen URL-Pfad.'
				}),
				Rule.custom(async (link: any, context) => {
					const ref = link?.type === 'internal' && link.internal?._ref
					if (!ref) return true
					const target = await targetSlugs(context, ref)
					return target.draft && !target.published
						? 'Das Ziel ist noch nicht veröffentlicht – die Weiterleitung greift erst danach.'
						: true
				}).warning(),
			],
		}),
	],
	preview: {
		select: {
			title: 'source',
			_type: 'destination.internal._type',
			internal: 'destination.internal.metadata.slug.current',
			params: 'destination.params',
			external: 'destination.external',
		},
		prepare: ({ title, _type, internal, params, external }) => ({
			title,
			subtitle:
				(external || internal) &&
				`→ ${external || resolveSlug({ _type, internal, params })}`,
		}),
	},
})
