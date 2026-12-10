import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import defineModule from '@/sanity/schemaTypes/fragments/define-module'
import { blockText, richTextField } from '@/sanity/schemaTypes/fragments/fields'

/** Long, simple text such as the imprint or the privacy policy. */
export default defineModule({
	name: 'prose',
	title: 'Fließtext',
	type: 'object',
	icon: DocumentTextIcon,
	fields: [richTextField({ variant: 'article' })],
	preview: {
		select: { content: 'content' },
		prepare: ({ content }) => ({
			title: blockText(content).slice(0, 80) || 'Fließtext',
			subtitle: 'Fließtext',
		}),
	},
})
