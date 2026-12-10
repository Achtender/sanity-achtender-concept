import { stegaClean } from 'next-sanity'
import Accordion from '@/modules/accordion'
import CallToAction from '@/modules/call-to-action'
import CollectionFeed from '@/modules/collection-feed'
import ContactPerson from '@/modules/contact-person'
import EventCard from '@/modules/event-card'
import FeatureGrid from '@/modules/feature-grid'
import FormBlock from '@/modules/form-block'
import Gallery from '@/modules/gallery'
import Hero from '@/modules/hero'
import LinkList from '@/modules/link-list'
import MediaText from '@/modules/media-text'
import Pricing from '@/modules/pricing'
import ProjectIntro from '@/modules/project-intro'
import ProjectReveal from '@/modules/project-reveal'
import Prose from '@/modules/prose'
import ShowcaseCards from '@/modules/showcase-cards'
import Statement from '@/modules/statement'
import TextBlock from '@/modules/text-block'
import type { DynamicFetchOptions } from '@/sanity/lib/live'
import type { ModuleAttributes } from '@/sanity/types'
import type { BreadcrumbItem } from '@/ui/breadcrumbs'

const MODULES_MAP = {
	accordion: Accordion,
	'call-to-action': CallToAction,
	'collection-feed': CollectionFeed,
	'contact-person': ContactPerson,
	'event-card': EventCard,
	'feature-grid': FeatureGrid,
	'form-block': FormBlock,
	gallery: Gallery,
	hero: Hero,
	'link-list': LinkList,
	'media-text': MediaText,
	pricing: Pricing,
	'project-intro': ProjectIntro,
	'project-reveal': ProjectReveal,
	prose: Prose,
	'showcase-cards': ShowcaseCards,
	statement: Statement,
	'text-block': TextBlock,
} as const

/** Context passed to every module (like `RenderBlocks` in the Payload prototype). */
export type ModuleContext = {
	/** Breadcrumbs of the current page (rendered by the hero). */
	breadcrumbs?: BreadcrumbItem[]
	/** Position of the module on the page. */
	index: number
	/** Project tags, only passed to the first module of a project. */
	projectTags?: string[]
}

/** Props every module component receives besides its own fields. */
export type ModuleBaseProps = {
	_key?: string
	_type?: string
	attributes?: ModuleAttributes
	context: ModuleContext
}

/** Modules that fetch their own data and need the perspective (see AGENTS.md). */
const NEEDS_FETCH_OPTIONS = new Set(['collection-feed', 'hero', 'call-to-action'])

export default function ModulesResolver({
	modules,
	breadcrumbs,
	projectTags,
	perspective,
	stega,
}: {
	modules?: any[] | null
	breadcrumbs?: BreadcrumbItem[]
	projectTags?: string[]
} & Partial<DynamicFetchOptions>) {
	if (!modules?.length) return null

	return (
		<>
			{modules.map((module, index) => {
				if (!module?._type) return null

				const Component = MODULES_MAP[
					module._type as keyof typeof MODULES_MAP
				] as React.ComponentType<any>
				if (!Component) return null

				const context: ModuleContext = {
					breadcrumbs,
					index,
					projectTags: index === 0 ? projectTags : undefined,
				}

				return (
					<Component
						key={`${module._key}-${index}`}
						{...module}
						context={context}
						{...(NEEDS_FETCH_OPTIONS.has(module._type) && {
							perspective: perspective ?? 'published',
							stega: stega ?? false,
						})}
					/>
				)
			})}
		</>
	)
}

/**
 * Wrapper of every module: adds the id (anchor), `data-module` and the scoped
 * CSS of the module attributes for Visual Editing.
 */
export function Module({
	as: As = 'section',
	_key,
	_type,
	attributes,
	children,
	...props
}: React.HTMLAttributes<HTMLElement> & {
	as?: React.ElementType
	_type?: string
	_key?: string
	attributes?: ModuleAttributes | null
}) {
	const id = stegaClean(attributes?.uid) || (_key ? `module-${_key}` : undefined)
	const css = stegaClean(attributes?.scopedCss?.code)

	return (
		<As id={id} data-module={_type} hidden={attributes?.hidden} {...props}>
			{css && <style>{`@scope{${css}}`}</style>}
			{children}
		</As>
	)
}
