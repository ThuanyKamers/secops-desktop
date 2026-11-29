import { describe, expect, it } from 'vitest'
import type { ShellHost } from '../core/types'
import { complete, exec, newSession } from '../engine/shell'
import { sha256 } from '../engine/sha256'

const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g')

const host: ShellHost = {
  hostname: 'box', user: 'analyst', groups: ['adm'], home: '/home/analyst', flavor: 'bash', now: '2026-03-17T10:00:00Z',
  files: {
    '/home/analyst/notes.txt': 'hello\n',
    '/var/log/app.log': ['1.1.1.1 GET /a 200', '2.2.2.2 GET /b 500', '1.1.1.1 GET /c 200', '3.3.3.3 GET /a 404', '1.1.1.1 GET /a 200'].join('\n') + '\n',
    '/var/log/secret.log': 'nope\n',
    '/etc/shadow': 'root:*\n',
  },
  meta: {
    '/var/log/app.log': { owner: 'www-data', group: 'adm', mode: '-rw-r-----' },
    '/var/log/secret.log': { owner: 'root', group: 'root', mode: '-rw-------' },
    '/etc/shadow': { owner: 'root', group: 'shadow', mode: '-rw-r-----' },
  },
}
const plain = (l: string[]) => l.map((x) => x.replace(ANSI, ''))
const run = (cmd: string, s = newSession(host)) => plain(exec(cmd, s, { servers: [] }).lines)

describe('shell', () => {
  it('counts top talkers with a pipeline', () => {
    expect(run("awk '{print $1}' /var/log/app.log | sort | uniq -c | sort -rn | head -n 1")).toEqual(['      3 1.1.1.1'])
    expect(run('cut -d" " -f1 /var/log/app.log | sort -u | wc -l')).toEqual(['3'])
  })

  it('greps with flags and awk filters on fields', () => {
    expect(run('grep -c 1.1.1.1 /var/log/app.log')).toEqual(['3'])
    expect(run('grep -v 200 /var/log/app.log')).toEqual(['2.2.2.2 GET /b 500', '3.3.3.3 GET /a 404'])
    expect(run("grep -E '500|404' /var/log/app.log | wc -l")).toEqual(['2'])
    expect(run("grep '500\\|404' /var/log/app.log | wc -l")).toEqual(['2'])
    expect(run("awk '$4 == 500 {print $1, $3}' /var/log/app.log")).toEqual(['2.2.2.2 /b'])
    expect(run("awk '/404/' /var/log/app.log")).toEqual(['3.3.3.3 GET /a 404'])
  })

  it('navigates and respects permissions', () => {
    const s = newSession(host)
    expect(run('cd /var/log && pwd', s)).toEqual(['/var/log'])
    expect(run('ls', s)).toEqual(['app.log  secret.log'])
    expect(run('cat app.log | head -1', s)).toEqual(['1.1.1.1 GET /a 200'])
    expect(run('cat secret.log', s)).toEqual(['cat: secret.log: Permission denied'])
    expect(run('cat /etc/shadow', s)).toEqual(['cat: /etc/shadow: Permission denied'])
    expect(run('cd ~ && cat notes.txt', s)).toEqual(['hello'])
    expect(run('cat nope', s)).toEqual(['cat: nope: No such file or directory'])
  })

  it('writes only into home or /tmp', () => {
    const s = newSession(host)
    expect(run("grep 1.1.1.1 /var/log/app.log > ips.txt && wc -l ips.txt", s)).toEqual(['3 ips.txt'])
    expect(run('echo x > /etc/passwd', s)).toEqual(['bash: /etc/passwd: Permission denied'])
    expect(run('rm ips.txt', s)[0]).toMatch(/Operation not permitted/)
  })

  it('expands globs and reports unknown commands', () => {
    expect(run('ls /var/log/*.log')).toEqual(['/var/log/app.log', '/var/log/secret.log'])
    expect(run('frobnicate')).toEqual(['bash: frobnicate: command not found'])
  })

  it('completes commands and paths', () => {
    const s = newSession(host)
    expect(complete('gre', s).line).toBe('grep ')
    expect(complete('cat /var/log/ap', s).line).toBe('cat /var/log/app.log ')
    expect(complete('cat /var/log/', s).options).toEqual(['app.log', 'secret.log'])
  })

  it('hashes like sha256sum', () => {
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
    expect(sha256('hello\n')).toBe('5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03')
    expect(run('sha256sum ~/notes.txt')).toEqual(['5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  /home/analyst/notes.txt'])
  })

  it('connects with ssh only to known servers and users', () => {
    const local: ShellHost = { ...host, hostname: 'arch', flavor: 'arch' }
    const s = newSession(local)
    expect(exec('ssh analyst@box', s, { servers: [host] }).connect?.hostname).toBe('box')
    expect(exec('ssh root@box', s, { servers: [host] }).lines[0]).toMatch(/Permission denied \(publickey\)/)
    expect(exec('ssh analyst@nowhere', s, { servers: [host] }).lines[0]).toMatch(/Could not resolve hostname nowhere/)
  })
})
