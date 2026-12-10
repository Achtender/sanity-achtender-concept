import type { SchemaPluginOptions } from 'sanity'
// modules
import accordion from '@/modules/accordion/schema'
import callToAction from '@/modules/call-to-action/schema'
import collectionFeed from '@/modules/collection-feed/schema'
import contactPerson from '@/modules/contact-person/schema'
import eventCard from '@/modules/event-card/schema'
import featureGrid from '@/modules/feature-grid/schema'
import formBlock from '@/modules/form-block/schema'
import gallery from '@/modules/gallery/schema'
import hero from '@/modules/hero/schema'
import linkListModule from '@/modules/link-list/schema'
import mediaText from '@/modules/media-text/schema'
import pricing from '@/modules/pricing/schema'
import projectIntro from '@/modules/project-intro/schema'
import projectReveal from '@/modules/project-reveal/schema'
import prose from '@/modules/prose/schema'
import showcaseCards from '@/modules/showcase-cards/schema'
import statement from '@/modules/statement/schema'
import textBlock from '@/modules/text-block/schema'
// documents
import blogCategory from './documents/blog.category'
import blogPost from './documents/blog.post'
import customer from './documents/customer'
import form from './documents/form'
import formSubmission from './documents/form.submission'
import globalModule from './documents/global-module'
import logo from './documents/logo'
import navigation from './documents/navigation'
import page from './documents/page'
import project from './documents/project'
import projectTag from './documents/project.tag'
import redirect from './documents/redirect'
import site from './documents/site'
// objects
import link from './objects/link'
import metadata from './objects/metadata'
import moduleAttributes from './objects/module-attributes'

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
		formSubmission,
		// references
		blogCategory,
		customer,
		logo,
		navigation,
		projectTag,

		// objects
		link,
		metadata,
		moduleAttributes,

		// modules
		accordion,
		callToAction,
		collectionFeed,
		contactPerson,
		eventCard,
		featureGrid,
		formBlock,
		gallery,
		hero,
		linkListModule,
		mediaText,
		pricing,
		projectIntro,
		projectReveal,
		prose,
		showcaseCards,
		statement,
		textBlock,
	],

	templates: (templates) =>
		templates.filter(({ schemaType }) => !noCreateTypes.includes(schemaType)),
}

// singletons, and submissions (created by the form API only)
const noCreateTypes = ['site', 'form.submission']
