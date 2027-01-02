import { describe, expect, it } from 'vitest'
import { cspProblems } from '../../scripts/csp-rules.mjs'

const POLICY =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://example.supabase.co; " +
  "connect-src 'self' https://example.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'"
const page = (policy = POLICY, extra = '') =>
  `<!doctype html><html><head><meta charset="UTF-8" />\n<meta http-equiv="Content-Security-Policy" content="${policy}" />` +
  `<script type="module" crossorigin src="./assets/index.js"></script>${extra}</head><body></body></html>`

describe('CSP check for the built page', () => {
  it('accepts the strict policy with only external scripts', () => {
    expect(cspProblems(page())).toEqual([])
  })

  it('rejects a page without a policy', () => {
    expect(cspProblems('<meta charset="UTF-8" /><script src="a.js"></script>')).toContain('no Content-Security-Policy <meta> tag')
  })

  it('rejects a policy placed after a script', () => {
    const html = `<meta charset="UTF-8" /><script src="a.js"></script><meta http-equiv="Content-Security-Policy" content="${POLICY}" />`
    expect(cspProblems(html).join()).toMatch(/comes before the CSP tag/)
  })

  it.each([
    ["script-src 'self' 'unsafe-inline'", /script-src/],
    ["script-src 'self' 'unsafe-eval'", /unsafe-eval/],
    ["script-src 'self' https://cdn.example.com", /script-src is/],
    ["script-src *", /allows any host/],
  ])('rejects a loosened script-src: %s', (directive, problem) => {
    expect(cspProblems(page(POLICY.replace("script-src 'self'", directive))).join()).toMatch(problem)
  })

  it('rejects any-host sources in other directives', () => {
    expect(cspProblems(page(POLICY.replace("connect-src 'self'", "connect-src 'self' https:")))).toContain('connect-src allows any host')
  })

  it('requires object-src none and base-uri self', () => {
    const loose = POLICY.replace("object-src 'none'; ", '').replace("base-uri 'self'", "base-uri *")
    const problems = cspProblems(page(loose)).join()
    expect(problems).toMatch(/missing directive object-src/)
    expect(problems).toMatch(/base-uri/)
  })

  it.each(['<script>alert(1)</script>', '<script >alert(1)</script >', '<SCRIPT type="module">x</SCRIPT>'])(
    'rejects inline scripts: %s',
    (tag) => {
      expect(cspProblems(page(POLICY, tag))).toContain('inline <script> found; the CSP would block it')
    },
  )
})
