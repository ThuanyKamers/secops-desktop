import { describe, expect, it } from 'vitest'
import { cleanBody, errorCode, LIMITS } from '../core/community'

describe('community posts', () => {
  it('trims text and refuses empty or oversized posts, like the database', () => {
    expect(cleanBody('  hello \r\n', LIMITS.chat)).toBe('hello')
    expect(cleanBody('   \n ', LIMITS.chat)).toBeNull()
    expect(cleanBody('a'.repeat(LIMITS.chat + 1), LIMITS.chat)).toBeNull()
    expect(cleanBody('a\n\n\n\n\n\nb', LIMITS.post)).toBe('a\n\n\nb')
  })

  it('maps server rule violations to messages the player can act on', () => {
    expect(errorCode({ message: 'rate_limited' })).toBe('rate_limited')
    expect(errorCode({ message: 'thread_locked' })).toBe('thread_locked')
    expect(errorCode(new Error('banned'))).toBe('banned')
    expect(errorCode({ message: 'new row violates row-level security policy' })).toBe('failed')
  })
})
