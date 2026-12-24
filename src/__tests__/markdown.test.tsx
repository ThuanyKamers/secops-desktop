import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Markdown } from '../engine/markdown'

const html = (source: string) => renderToStaticMarkup(<Markdown source={source} onLink={() => {}} />)

describe('Wiki Markdown renderer', () => {
  it('renders headings, emphasis and code', () => {
    const out = html('# Title\n\nSome **bold**, *italic* and `code`.')
    expect(out).toContain('<h1>Title</h1>')
    expect(out).toContain('<strong>bold</strong>')
    expect(out).toContain('<em>italic</em>')
    expect(out).toContain('<code>code</code>')
  })

  it('keeps links between pages in the app', () => {
    expect(html('See [the runbook](#runbook-vpn).')).toContain('href="#runbook-vpn"')
  })

  it('opens http(s) links in a new tab without leaking the referrer', () => {
    const out = html('[RFC 5737](https://www.rfc-editor.org/rfc/rfc5737)')
    expect(out).toContain('href="https://www.rfc-editor.org/rfc/rfc5737"')
    expect(out).toContain('target="_blank"')
    expect(out).toContain('rel="noreferrer"')
  })

  it('never turns javascript: or data: URLs into links', () => {
    for (const href of ['javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x']) {
      const out = html(`[click](${href})`)
      expect(out).not.toContain('<a')
      expect(out).toContain('click')
    }
  })

  it('escapes raw HTML instead of rendering it', () => {
    const out = html('<img src=x onerror=alert(1)>\n\n```\n<script>alert(1)</script>\n```')
    expect(out).not.toContain('<img')
    expect(out).not.toContain('<script>')
    expect(out).toContain('&lt;script&gt;')
  })
})
