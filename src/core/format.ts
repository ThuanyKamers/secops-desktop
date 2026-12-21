// Pure helpers shared by the apps (kept out of shared.tsx so that file only exports components and hooks).

export function fmtTime(iso: string) {
  return iso.slice(11, 19)
}

export function fmtDateTime(iso: string) {
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}`
}

export const isIPv4 = (s: string) =>
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(s.trim())

export const isPrivateIp = (s: string) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(s.trim())
