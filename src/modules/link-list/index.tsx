import { stegaClean } from 'next-sanity'
import type { ModuleBaseProps } from '@/modules'
import type { LinkList } from '@/sanity/types'
import { CMSLink, type ResolvedLink } from '@/ui/cms-link'
import { Section, SideLabel } from '@/ui/section'

export default function LinkListModule({
	layout,
	heading,
	intro,
	links,
	tone,
	context: _context,
	...props
}: Omit<LinkList, '_type'> & ModuleBaseProps) {
	if (!links?.length) return null

	if (stegaClean(layout) === 'sideLabel') {
		return (
			<Section tone={tone} {...props}>
				<div className="wp-row grid! grid-cols-2 md:grid-cols-12">
					<div className="col-span-2">
						<SideLabel>{heading || 'Links'}</SideLabel>
					</div>
					<ul className="col-span-2 flex flex-col gap-3 md:col-span-10">
						{links.map((link, index) => (
							<li key={link._key ?? index}>
								<CMSLink link={link as ResolvedLink} />
							</li>
						))}
					</ul>
				</div>
			</Section>
		)
	}

	return (
		<Section tone={tone} {...props}>
			{heading || intro ? (
				<div className="wp-row">
					{heading ? <h2 className="page-h2-balance">{heading}</h2> : null}
					{intro ? <p className="max-w-3xl text-base whitespace-pre-line">{intro}</p> : null}
				</div>
			) : null}
			<nav className="wp-row" aria-label={heading || 'Links'}>
				<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{links.map((link, index) => (
						<li key={link._key ?? index}>
							<CMSLink
								link={link as ResolvedLink}
								className="w-fit border-b border-current pb-1"
							/>
						</li>
					))}
				</ul>
			</nav>
		</Section>
	)
}
