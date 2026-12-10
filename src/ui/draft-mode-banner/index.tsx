import { ROUTES } from '@/lib/env'
import GlobalModules from './global-modules'

export default function DraftModeBanner() {
	return (
		<details className="fixed right-0 bottom-0 z-50 bg-amber-200/80 text-sm backdrop-blur-xs">
			<summary className="cursor-pointer px-4 py-2 font-strong uppercase">
				Entwurfsmodus
			</summary>

			<menu className="grid gap-1 p-4 pt-0">
				<li>
					<a href="/api/draft-mode/disable" className="underline">
						Entwurfsmodus beenden
					</a>
				</li>
				<li>
					<a href={`/${ROUTES.studio}`} className="underline">
						Studio öffnen
					</a>
				</li>

				<GlobalModules />
			</menu>
		</details>
	)
}
