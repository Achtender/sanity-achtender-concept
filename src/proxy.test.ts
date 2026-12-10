// bun test src/proxy.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getRewrittenUrl, isRewrite } from 'next/experimental/testing/server'
import { NextRequest } from 'next/server'
import { proxy } from './proxy'

const UAS = {
	Googlebot:
		'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
	'Googlebot Smartphone':
		'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
	Bingbot:
		'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
	DuckDuckBot: 'DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)',
	Chrome:
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
	GPTBot:
		'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
	ClaudeBot:
		'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
	'Perplexity-User':
		'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)',
}

const run = (headers: Record<string, string>, path = '/') =>
	proxy(new NextRequest(`https://sanitypress.dev${path}`, { headers }))

for (const [name, ua] of Object.entries(UAS)) {
	test(`${name} gets HTML without markdown negotiation`, () => {
		assert.equal(run({ 'user-agent': ua }), undefined)
	})
}

test('Accept: text/markdown gets Markdown', () => {
	const res = run({ accept: 'text/markdown' }, '/docs/intro')
	assert.ok(res && isRewrite(res))
	assert.equal(getRewrittenUrl(res), 'https://sanitypress.dev/api/md/docs/intro')
	assert.equal(res.headers.get('vary'), 'Accept')
})

test('Accept: text/markdown rewrites the home page', () => {
	const res = run({ 'user-agent': UAS.Googlebot, accept: 'text/markdown' })
	assert.ok(res && isRewrite(res))
	assert.equal(getRewrittenUrl(res), 'https://sanitypress.dev/api/md/index')
	assert.equal(res.headers.get('vary'), 'Accept')
})
