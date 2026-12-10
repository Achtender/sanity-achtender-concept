import type { ModuleBaseProps } from '@/modules'
import { ProjectImage, ProjectSection } from '@/modules/project-intro'
import type { ProjectReveal } from '@/sanity/types'
import { CMSLink, resolveHref, type ResolvedLink } from '@/ui/cms-link'
import { imageSizes } from '@/ui/media'
import RichText, { hasRichText } from '@/ui/rich-text'
import { SideLabel } from '@/ui/section'

export default function ProjectRevealModule({
	label,
	labelLink,
	imageOne,
	heading,
	contentOne,
	contentTwo,
	imageTwo,
	imageThree,
	context: _context,
	...props
}: Omit<ProjectReveal, '_type'> & ModuleBaseProps) {
	const hasText = hasRichText(contentOne) || hasRichText(contentTwo)
	const link = labelLink as ResolvedLink | undefined

	const sideLabel = resolveHref(link) ? (
		<CMSLink link={link} />
	) : label ? (
		<SideLabel uppercase={false}>{label}</SideLabel>
	) : null

	return (
		<ProjectSection label={sideLabel} {...props}>
			<div className="grid gap-20">
				{imageOne?.asset ? <ProjectImage image={imageOne} size={imageSizes.wide} /> : null}

				{heading || hasText ? (
					<div className="flex max-w-270 flex-col gap-6">
						{heading ? <h2 className="page-h2-small">{heading}</h2> : null}
						{hasText ? (
							<div className="grid gap-6 lg:grid-cols-2">
								{hasRichText(contentOne) ? <RichText value={contentOne} /> : <div />}
								{hasRichText(contentTwo) ? <RichText value={contentTwo} /> : <div />}
							</div>
						) : null}
					</div>
				) : null}

				{imageTwo?.asset || imageThree?.asset ? (
					<div className="page-pattern-grid">
						{imageTwo?.asset ? <ProjectImage image={imageTwo} /> : <div />}
						{imageThree?.asset ? <ProjectImage image={imageThree} /> : <div />}
					</div>
				) : null}
			</div>
		</ProjectSection>
	)
}
