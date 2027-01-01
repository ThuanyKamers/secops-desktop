import { describe, expect, it } from 'vitest'
import * as en from '../i18n/locales/en'
import * as pt from '../i18n/locales/pt'
import * as es from '../i18n/locales/es'
import * as de from '../i18n/locales/de'
import * as fr from '../i18n/locales/fr'
import m_en from '../content/missions/soc-01-vpn-bruteforce/locales/en'
import m_pt from '../content/missions/soc-01-vpn-bruteforce/locales/pt'
import m_es from '../content/missions/soc-01-vpn-bruteforce/locales/es'
import m_de from '../content/missions/soc-01-vpn-bruteforce/locales/de'
import m_fr from '../content/missions/soc-01-vpn-bruteforce/locales/fr'
import m2_en from '../content/missions/soc-02-web-sqli/locales/en'
import m2_pt from '../content/missions/soc-02-web-sqli/locales/pt'
import m2_es from '../content/missions/soc-02-web-sqli/locales/es'
import m2_de from '../content/missions/soc-02-web-sqli/locales/de'
import m2_fr from '../content/missions/soc-02-web-sqli/locales/fr'

function keys(o: unknown, prefix = ''): string[] {
  if (typeof o !== 'object' || o === null) return [prefix]
  return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k)).sort()
}

function leaves(o: unknown, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  if (typeof o !== 'object' || o === null) out[prefix] = String(o)
  else for (const [k, v] of Object.entries(o)) leaves(v, prefix ? `${prefix}.${k}` : k, out)
  return out
}

describe('translations', () => {
  const sets = { pt: [pt, m_pt, m2_pt], es: [es, m_es, m2_es], de: [de, m_de, m2_de], fr: [fr, m_fr, m2_fr] } as const
  for (const [lang, [ui, mission, mission2]] of Object.entries(sets)) {
    it(`${lang} has the same keys as English`, () => {
      expect(keys(ui)).toEqual(keys(en))
      expect(keys(mission)).toEqual(keys(m_en))
      expect(keys(mission2)).toEqual(keys(m2_en))
    })
    it(`${lang} has no English sentences left untranslated`, () => {
      // A value identical to English is fine for names, commands and IDs, but not for a sentence.
      const sentence = /[a-z]{4,} [a-z]{3,} [a-z]{3,}/i
      const same = [[en, ui], [m_en, mission], [m2_en, mission2]].flatMap(([a, b]) => {
        const l = leaves(b)
        return Object.entries(leaves(a)).filter(([k, v]) => sentence.test(v) && l[k] === v).map(([k]) => k)
      })
      expect(same).toEqual([])
    })
  }
})

// Every literal key passed to t('...') in the UI must exist in English (catches keys
// deleted from every locale at once, which the parity test above cannot see).
const sources = import.meta.glob(['../**/*.tsx', '!../__tests__/**'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('UI keys used in code', () => {
  const all = new Set(keys(en.ui))
  it('all exist in English', () => {
    const missing: string[] = []
    for (const [file, src] of Object.entries(sources)) {
      for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'(\s*,\s*\{[^}]*\bns\b)?/g)) {
        if (m[2]) continue // mission namespace
        const k = m[1]
        if (!all.has(k) && !all.has(`${k}_one`) && !all.has(`${k}_other`) && ![...all].some((x) => x.startsWith(k + '.'))) missing.push(`${file}: ${k}`)
      }
    }
    expect(missing).toEqual([])
  })
})
