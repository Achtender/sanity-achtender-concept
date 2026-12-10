import type { ModuleBaseProps } from '@/modules'
import type { ProjectIntro } from '@/sanity/types'
import { imageSizes, Media } from '@/ui/media'
import RichText from '@/ui/rich-text'
import { Section, SideLabel } from '@/ui/section'

/** Project image, cropped to 16:9 as on achtender.com. */
export const ProjectImage = ({
	image,
	size = imageSizes.half,
}: {
	image: any
	size?: string
}) => (
	<Media
		image={image}
		className="self-start overflow-hidden bg-muted"
		imgClassName="aspect-video w-full object-cover"
		size={size}
	/>
)

/** Label in the first column, content in the other eleven (layout of the project pages). */
export function ProjectSection({
	label,
	children,
	...props
}: {
	label: React.ReactNode
	children: React.ReactNode
} & Omit<ModuleBaseProps, 'context'>) {
	return (
		<Section {...props}>
			<div className="wp-row grid! grid-cols-1 lg:grid-cols-12">
				<div className="lg:col-span-1">{label}</div>
				<div className="grid min-w-0 gap-6 lg:col-span-11">{children}</div>
			</div>
		</Section>
	)
}

export default function ProjectIntroModule({
	label,
	imageOne,
	heading,
	content,
	imageTwo,
	imageThree,
	context: _context,
	...props
}: Omit<ProjectIntro, '_type'> & ModuleBaseProps) {
	return (
		<ProjectSection
			label={<SideLabel uppercase={false}>{label || 'Details'}</SideLabel>}
			{...props}
		>
			<div className="page-pattern-grid-reverse">
				{imageOne?.asset ? <ProjectImage image={imageOne} /> : <div />}
				<div className="flex flex-col gap-6">
					{heading ? <h2 className="page-h2-small">{heading}</h2> : null}
					<RichText value={content} />
				</div>
			</div>

			{imageTwo?.asset || imageThree?.asset ? (
				<div className="page-pattern-grid">
					{imageTwo?.asset ? <ProjectImage image={imageTwo} /> : <div />}
					{imageThree?.asset ? <ProjectImage image={imageThree} /> : <div />}
				</div>
			) : null}
		</ProjectSection>
	)
}
