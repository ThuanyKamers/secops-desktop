import { describe, expect, it } from 'vitest'
import { fmtDateTime, fmtTime, isIPv4, isPrivateIp } from '../core/format'

describe('isIPv4 (Firewall input)', () => {
  it('accepts valid addresses, trimming spaces', () => {
    for (const ip of ['203.0.113.45', '0.0.0.0', '255.255.255.255', ' 198.51.100.7 ']) expect(isIPv4(ip)).toBe(true)
  })
  it('rejects malformed input', () => {
    for (const ip of ['256.1.1.1', '1.2.3', '1.2.3.4.5', '01.2.3.4', '1.2.3.4/24', 'a.b.c.d', '', '1.2.3.4; rm -rf /'])
      expect(isIPv4(ip)).toBe(false)
  })
})

describe('isPrivateIp (blocks internal addresses)', () => {
  it('flags RFC 1918, loopback, link-local, CGNAT and 0/8', () => {
    for (const ip of ['10.0.0.1', '192.168.1.10', '172.16.0.1', '172.31.255.255', '127.0.0.1', '0.0.0.0', '169.254.169.254', '100.64.0.1', '100.127.255.255'])
      expect(isPrivateIp(ip)).toBe(true)
  })
  it('does not flag public or documentation ranges', () => {
    for (const ip of ['203.0.113.45', '172.15.0.1', '172.32.0.1', '8.8.8.8', '11.0.0.1', '100.63.255.255', '100.128.0.1', '169.253.0.1']) expect(isPrivateIp(ip)).toBe(false)
  })
})

describe('time formatting', () => {
  it('cuts ISO timestamps for the alert queue', () => {
    expect(fmtTime('2026-11-24T03:12:45Z')).toBe('03:12:45')
    expect(fmtDateTime('2026-11-24T03:12:45Z')).toBe('2026-11-24 03:12:45')
  })
})
