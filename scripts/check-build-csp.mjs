// Checks the built page (dist/index.html) before it is deployed:
// - the Content Security Policy <meta> tag is there, right after <meta charset>, before any script;
// - scripts may only come from the site itself (no 'unsafe-inline', 'unsafe-eval', wildcards or extra hosts);
// - plugins and objects are blocked and <base> cannot be hijacked;
// - the page has no inline <script>, which the policy would block (the site would break).
// Run after `npm run build`: node scripts/check-build-csp.mjs
import { readFileSync } from 'node:fs'

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
const problems = []

const meta = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"\s*\/?>/i.exec(html)
if (!meta) {
  problems.push('no Content-Security-Policy <meta> tag in dist/index.html')
} else {
  const charsetAt = html.search(/<meta charset=/i)
  const firstScriptAt = html.search(/<script\b/i)
  if (meta.index < charsetAt) problems.push('the CSP tag comes before <meta charset>')
  if (firstScriptAt !== -1 && meta.index > firstScriptAt) problems.push('a <script> comes before the CSP tag, so it is not covered')

  const policy = new Map(
    meta[1].split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
      const [name, ...values] = d.split(/\s+/)
      return [name, values]
    }),
  )
  const expect = (name, values) => {
    const got = policy.get(name)
    if (!got) problems.push(`missing directive ${name}`)
    else if (got.join(' ') !== values.join(' ')) problems.push(`${name} is "${got.join(' ')}", expected "${values.join(' ')}"`)
  }
  expect('default-src', ["'self'"])
  expect('script-src', ["'self'"])
  expect('object-src', ["'none'"])
  expect('base-uri', ["'self'"])
  for (const [name, values] of policy) {
    if (values.includes('*') || values.some((v) => /^(https?:|wss?:)$/.test(v))) problems.push(`${name} allows any host`)
    if (name !== 'style-src' && values.includes("'unsafe-inline'")) problems.push(`${name} allows 'unsafe-inline'`)
    if (values.includes("'unsafe-eval'")) problems.push(`${name} allows 'unsafe-eval'`)
  }
}

// Only opening tags are inspected: every <script> must load a file with src=. No closing-tag parsing.
for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
  if (!/\bsrc\s*=/i.test(m[1])) problems.push('inline <script> found; the CSP would block it')
}

if (problems.length) {
  console.error('Build security check failed:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('Build security check passed: CSP present and strict, no inline scripts.')
