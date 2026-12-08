const config = {
	plugins: {
		// Turbopack minifies production CSS; skip Tailwind's redundant optimizer,
		// whose bundled Lightning CSS warns about newer pseudo-elements
		// (::scroll-marker, ::scroll-button, :target-current).
		'@tailwindcss/postcss': { optimize: false },
	},
}

export default config
