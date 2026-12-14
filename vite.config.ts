import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const SUPABASE = 'secdwzevrkspozkaehgt.supabase.co'

// Content Security Policy for the published site. GitHub Pages cannot send HTTP headers,
// so it goes in a <meta> tag. Scripts may only come from the site itself, and the page may
// only talk to this project's Supabase: an injected script or a tracking pixel is blocked.
// (frame-ancestors only works as a header, so it is not listed.)
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://${SUPABASE}`,
  "font-src 'self' data:",
  `connect-src 'self' https://${SUPABASE} wss://${SUPABASE}`,
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

// Only in the build: the dev server injects inline scripts for hot reload.
// Placed right after <meta charset>, before any script, so it covers everything the page loads.
const csp = (): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: (html) => {
    const tags =
      `\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />` +
      '\n    <meta name="referrer" content="strict-origin-when-cross-origin" />'
    const charset = '<meta charset="UTF-8" />'
    if (!html.includes(charset)) throw new Error('csp-meta: <meta charset="UTF-8" /> not found in index.html')
    return html.replace(charset, charset + tags)
  },
})

// base './' makes the build work on GitHub Pages under any repository name
export default defineConfig({
  base: './',
  plugins: [react(), csp()],
  test: { environment: 'node' },
})
