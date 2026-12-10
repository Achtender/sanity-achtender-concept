import { PortableText } from 'next-sanity'
import { cn, toneClassName } from '@/lib/utils'
import { Module } from '@/modules'
import CustomHTML from '@/modules/custom-html'
import type { ProjectReveal } from '@/sanity/types'
import CTAList from '@/ui/cta-list'
import ProjectSection, { ProjectImage } from '@/ui/project-section'

function richTextComponents() {
	return {
		types: {
			'custom-html': ({ value }: any) => <CustomHTML {...value} />,
		},
	}
}

export default function ({
	label,
	labelCta,
	heading,
	contentOne,
	contentTwo,
	imageOne,
	imageTwo,
	imageThree,
	tone,
	...props
}: ProjectReveal) {
	const hasText = !!contentOne?.length || !!contentTwo?.length
	const link = labelCta?.link

	return (
		<Module className={cn('py-16 md:py-20', toneClassName(tone))} {...props}>
			<ProjectSection
				label={
					link ? (
						<CTAList
							ctas={[labelCta!]}
							className="not-prose"
						/>
					) : (
						label
					)
				}
			>
				<div className="grid gap-20">
					<ProjectImage image={imageOne} width={1400} />

					{(heading || hasText) && (
						<div className="flex max-w-5xl flex-col gap-6">
							{heading && <h2 className="h3">{heading}</h2>}
							{hasText && (
								<div className="grid gap-6 lg:grid-cols-2">
									{contentOne?.length ? (
										<div className="prose">
											<PortableText
												value={contentOne}
												components={richTextComponents()}
											/>
										</div>
									) : (
										<div />
									)}
									{contentTwo?.length ? (
										<div className="prose">
											<PortableText
												value={contentTwo}
												components={richTextComponents()}
											/>
										</div>
									) : (
										<div />
									)}
								</div>
							)}
						</div>
					)}

					{(imageTwo || imageThree) && (
						<div className="page-pattern-grid">
							{imageTwo ? <ProjectImage image={imageTwo} /> : <div />}
							{imageThree ? <ProjectImage image={imageThree} /> : <div />}
						</div>
					)}
				</div>
			</ProjectSection>
		</Module>
	)
}
