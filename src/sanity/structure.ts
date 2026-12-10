import { structureTool } from 'sanity/structure'
import { CaseIcon } from '@sanity/icons/Case'
import { DocumentIcon } from '@sanity/icons/Document'
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe'
import { EmptyIcon } from '@sanity/icons/Empty'
import { InboxIcon } from '@sanity/icons/Inbox'
import { UsersIcon } from '@sanity/icons/Users'
import { apiVersion } from './env'
import { singleton } from './lib/builders'
import { pageDirectoriesListItem } from './lib/page-directories'

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export default structureTool({
	structure: (S, context) =>
		S.list()
			.title('Inhalte')
			.items([
				S.divider().title('Einstellungen'),
				singleton(S, 'site').title('Website-Einstellungen').icon(EarthGlobeIcon),
				S.documentTypeListItem('navigation').title('Navigationen'),
				S.documentTypeListItem('form').title('Formulare'),
				S.listItem()
					.id('form-submissions')
					.title('Formular-Eingänge')
					.icon(InboxIcon)
					.schemaType('form.submission')
					.child(
						S.documentTypeList('form.submission')
							.title('Formular-Eingänge')
							.defaultOrdering([{ field: 'submittedAt', direction: 'desc' }]),
					),
				S.documentTypeListItem('global-module').title('Globale Abschnitte'),
				S.documentTypeListItem('redirect').title('Weiterleitungen'),

				S.divider().title('Seiten'),
				S.documentTypeListItem('page').title('Seiten').icon(DocumentIcon),
				pageDirectoriesListItem(S, context),

				S.divider().title('Projekte'),
				S.documentTypeListItem('project').title('Projekte').icon(CaseIcon),
				S.documentTypeListItem('project.tag').title('Leistungen'),
				S.documentTypeListItem('customer').title('Kunden').icon(UsersIcon),

				S.divider().title('Aktuelles'),
				S.documentTypeListItem('blog.post').title('Beiträge'),
				S.documentTypeListItem('blog.category').title('Kategorien'),

				S.divider().title('Sonstiges'),
				S.documentTypeListItem('logo').title('Logos'),
				S.listItem()
					.title('Entwürfe')
					.icon(EmptyIcon)
					.child(
						S.documentList()
							.title('Entwürfe')
							.apiVersion(apiVersion)
							.filter('_originalId in path("drafts.**") && !(_type match "sanity.*")'),
					),
			]),
})
