'use client'

import { defineField, defineType } from 'sanity'
import { Box, Button, Flex, Text, TextInput } from '@sanity/ui'
import { useState } from 'react'
import { VscCheck, VscCopy } from 'react-icons/vsc'

export default defineType({
	name: 'module-attributes',
	title: 'Erweiterte Einstellungen',
	type: 'object',
	fields: [
		defineField({
			name: 'uid',
			title: 'Anker-ID',
			description:
				'Für Sprunglinks direkt zu diesem Abschnitt, z. B. „/seite/#kontakt“ (HTML-Attribut „id“).',
			type: 'string',
			validation: (Rule) =>
				Rule.regex(/^[a-zA-Z0-9-]+$/g).error(
					'Nur Buchstaben, Ziffern und Bindestriche – keine Leerzeichen oder Sonderzeichen.',
				),
			components: {
				input: ({ elementProps, path }) => {
					const moduleKey = (path[1] as any)?._key
					const [checked, setChecked] = useState(false)

					return (
						<Flex align="center" gap={1}>
							<Text muted>#</Text>

							<Box flex={1}>
								<TextInput
									{...elementProps}
									placeholder={`module-${moduleKey}`}
								/>
							</Box>

							<Button
								title="Anker kopieren"
								mode="ghost"
								icon={checked ? VscCheck : VscCopy}
								disabled={checked}
								onClick={() => {
									navigator.clipboard.writeText(
										'#' + (elementProps.value || `module-${moduleKey}`),
									)

									setChecked(true)
									setTimeout(() => setChecked(false), 1000)
								}}
							/>
						</Flex>
					)
				},
			},
		}),
		defineField({
			name: 'hidden',
			title: 'Ausblenden',
			type: 'boolean',
			description: 'Der Abschnitt bleibt gespeichert, wird auf der Website aber nicht angezeigt.',
			initialValue: false,
		}),
		defineField({
			name: 'scopedCss',
			title: 'Eigenes CSS',
			type: 'code',
			description:
				'Nur für Entwickler: CSS, das nur für diesen Abschnitt gilt. „:scope“ wählt das äußere Element des Abschnitts aus.',
			options: {
				language: 'css',
				languageAlternatives: [{ title: 'CSS', value: 'css' }],
			},
		}),
	],
})
