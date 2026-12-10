import type { SchemaPluginOptions } from 'sanity'
// modules
import accordionList from '@/modules/accordion-list/schema'
import blogIndex from '@/modules/blog-index/schema'
import blogPostContent from '@/modules/blog-post-content/schema'
import blogPostList from '@/modules/blog-post-list/schema'
import breadcrumbs from '@/modules/breadcrumbs/schema'
import callout from '@/modules/callout/schema'
import cardList from '@/modules/card-list/schema'
import collectionFeed from '@/modules/collection-feed/schema'
import contactList from '@/modules/contact-list/schema'
import customHtml from '@/modules/custom-html/schema'
import eventCard from '@/modules/event-card/schema'
import featureGrid from '@/modules/feature-grid/schema'
import formModule from '@/modules/form-module/schema'
import heroCover from '@/modules/hero.cover/schema'
import heroSplit from '@/modules/hero.split/schema'
import imageGallery from '@/modules/image-gallery/schema'
import linkListModule from '@/modules/link-list/schema'
import logoList from '@/modules/logo-list/schema'
import mediaText from '@/modules/media-text/schema'
import personList from '@/modules/person-list/schema'
import pricing from '@/modules/pricing/schema'
import prose from '@/modules/prose/schema'
import projectIntro from '@/modules/project-intro/schema'
import projectReveal from '@/modules/project-reveal/schema'
import quoteList from '@/modules/quote-list/schema'
import schemaMarkup from '@/modules/schema-markup/schema'
import searchModule from '@/modules/search-module/schema'
import showcaseCards from '@/modules/showcase-cards/schema'
import statement from '@/modules/statement/schema'
import statList from '@/modules/stat-list/schema'
import stepList from '@/modules/step-list/schema'
import tabbedContent from '@/modules/tabbed-content/schema'
import textSection from '@/modules/text-section/schema'
// documents
import announcement from './documents/announcement'
import blogCategory from './documents/blog.category'
import blogPost from './documents/blog.post'
import customer from './documents/customer'
import form from './documents/form'
import globalModule from './documents/global-module'
import logo from './documents/logo'
import navigation from './documents/navigation'
import page from './documents/page'
import person from './documents/person'
import project from './documents/project'
import projectTag from './documents/project.tag'
import quote from './documents/quote'
import redirect from './documents/redirect'
import site from './documents/site'
// objects
import codeGroup from './objects/code-group'
import cta from './objects/cta'
import link from './objects/link'
import linkList from './objects/link.list'
import megamenu from './objects/megamenu'
import metadata from './objects/metadata'
import moduleAttributes from './objects/module-attributes'
import sidebar from './objects/sidebar'
import table from './objects/table'

export const schema: SchemaPluginOptions = {
	types: [
		// documents
		site,
		page,
		globalModule,
		blogPost,
		project,
		redirect,
		form,
		// references
		announcement,
		blogCategory,
		customer,
		logo,
		navigation,
		person,
		projectTag,
		quote,

		// objects
		codeGroup,
		cta,
		link,
		linkList,
		megamenu,
		metadata,
		moduleAttributes,
		sidebar,
		table,

		// modules
		accordionList,
		blogIndex,
		blogPostContent,
		blogPostList,
		breadcrumbs,
		callout,
		cardList,
		collectionFeed,
		contactList,
		customHtml,
		eventCard,
		featureGrid,
		formModule,
		heroCover,
		heroSplit,
		imageGallery,
		linkListModule,
		logoList,
		mediaText,
		personList,
		pricing,
		prose,
		projectIntro,
		projectReveal,
		quoteList,
		schemaMarkup,
		searchModule,
		showcaseCards,
		statement,
		statList,
		stepList,
		tabbedContent,
		textSection,
	],

	templates: (templates) =>
		templates.filter(({ schemaType }) => !singletonTypes.includes(schemaType)),
}

const singletonTypes = ['site']
