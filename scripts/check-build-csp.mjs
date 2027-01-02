// Checks the built page (dist/index.html) before it is deployed:
// - the Content Security Policy <meta> tag is there, right after <meta charset>, before any script;
// - scripts may only come from the site itself (no 'unsafe-inline', 'unsafe-eval', wildcards or extra hosts);
// - plugins and objects are blocked and <base> cannot be hijacked;
// - the page has no inline <script>, which the policy would block (the site would break).
// The rules live in csp-rules.mjs and are unit-tested in src/__tests__/csp-rules.test.ts.
// Run after `npm run build`: node scripts/check-build-csp.mjs
import { readFileSync } from 'node:fs'
import { cspProblems } from './csp-rules.mjs'

const problems = cspProblems(readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'))
if (problems.length) {
  console.error('Build security check failed:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('Build security check passed: CSP present and strict, no inline scripts.')
