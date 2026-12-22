// Pure helpers shared by the apps (kept out of shared.tsx so that file only exports components and hooks).

export function fmtTime(iso: string) {
  return iso.slice(11, 19)
}

export function fmtDateTime(iso: string) {
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}`
}

export const isIPv4 = (s: string) =>
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(s.trim())

/**
 * Addresses that never belong to an outside attacker, so blocking them at the perimeter is a mistake:
 * RFC 1918 private ranges, loopback (127/8), "this network" (0/8), link-local (169.254/16)
 * and carrier-grade NAT shared space (100.64/10).
 */
export const isPrivateIp = (s: string) =>
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.|0\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(s.trim())
