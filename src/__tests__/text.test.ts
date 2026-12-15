import { describe, expect, it } from 'vitest'
import { cleanBody, errorCode, LIMITS } from '../core/community'
import { stripHidden } from '../core/text'

describe('hidden characters', () => {
  it('removes zero-width and direction-flipping characters, like the database refuses them', () => {
    expect(stripHidden('Thu​any')).toBe('Thuany')
    expect(stripHidden('‮ynauht')).toBe('ynauht')
    expect(stripHidden('a⁦b⁩c﻿')).toBe('abc')
  })

  it('keeps tabs, new lines, accents and emoji made with joiners', () => {
    expect(stripHidden('olá\tcódigo\n👩‍💻')).toBe('olá\tcódigo\n👩‍💻')
  })

  it('refuses posts that are only invisible characters', () => {
    expect(cleanBody('​​‮', LIMITS.chat)).toBeNull()
    expect(cleanBody('oi​', LIMITS.chat)).toBe('oi')
  })

  it('explains the server refusal to the player', () => {
    expect(errorCode({ message: 'invalid_text' })).toBe('invalid_text')
  })
})
