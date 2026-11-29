import { describe, expect, it } from 'vitest'
import { soc02, SOC02_FACTS } from '../content/missions/soc-02-web-sqli/mission'
import { exec, newSession } from '../engine/shell'
import type { GameEvent } from '../core/types'

const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g')

const term = (cmd: string): GameEvent => ({ type: 'term.cmd', host: 'web-01', cmd })

describe('Mission soc-02', () => {
  const srv = soc02.data().servers![0]
  const run = (cmd: string) => exec(cmd, newSession(srv), { servers: [] }).lines.map((l) => l.replace(ANSI, ''))

  it('the access log tells the story the runbook describes', () => {
    expect(run('grep -c 203.0.113.77 /var/log/nginx/access.log')).toEqual([String(SOC02_FACTS.REQUESTS)])
    expect(SOC02_FACTS.REQUESTS).toBe(91)
    expect(SOC02_FACTS.FIRST).toBe('10:02:11')
    expect(SOC02_FACTS.LAST).toBe('10:07:44')
    // the attacker is not the top talker: the health check and the crawler are louder
    const top = run("awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head -n 3").map((l) => l.trim().split(' ')[1])
    expect(top).toEqual(['10.10.2.5', SOC02_FACTS.CRAWLER, SOC02_FACTS.ATTACKER])
    // UNION payloads come from one IP only
    expect(run("grep -i union /var/log/nginx/access.log | awk '{print $1}' | sort -u")).toEqual([SOC02_FACTS.ATTACKER])
    expect(run("grep sqlmap /var/log/nginx/access.log | grep FROM%20public.customers | awk '$9 == 200' | wc -l")).toEqual(['24'])
  })

  it('the analyst can read logs but not secrets', () => {
    expect(run('cat /srv/track/.env')[0]).toMatch(/Permission denied/)
    expect(run('head -n 1 /var/log/track/app.log')[0]).toMatch(/Booting worker/)
  })

  it('a perfect run scores 100%', () => {
    const data = soc02.data()
    data.blockedIps.push(SOC02_FACTS.ATTACKER)
    const events: GameEvent[] = [
      { type: 'alert.assign', alertId: SOC02_FACTS.ALERT_ID, to: 'you' },
      term('# login'),
      term("awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -rn"),
      { type: 'intel.lookup', indicator: SOC02_FACTS.ATTACKER, found: true },
    ]
    const report = {
      verdict: 'true_positive', attacker_ip: SOC02_FACTS.ATTACKER, requests: '91 requests', tool: 'sqlmap 1.8.3', target: '/track?id=',
      start_time: '10:02:11', end_time: '10:07:44', exposed: 'yes', table: 'public.customers', escalate_to: 'l.sagas',
      summary: 'SQL injection with sqlmap against /track?id= from 203.0.113.77. UNION queries returned HTTP 200 with large responses: customer emails, names, phones and addresses were read. IP blocked.',
    }
    const r = soc02.grade({ data, events, report, me: 'you' })
    expect(r.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual([])
    expect(r.max).toBe(22)
  })

  it('blocking the crawler is penalised and commands on the laptop do not count', () => {
    const data = soc02.data()
    data.blockedIps.push(SOC02_FACTS.CRAWLER)
    const r = soc02.grade({ data, events: [{ type: 'term.cmd', host: 'arch', cmd: 'cat access.log | wc -l' }], report: { requests: '911' }, me: 'you' })
    const ok = (id: string) => r.checks.find((c) => c.id === id)!.ok
    expect(ok('noWrongBlock')).toBe(false)
    expect(ok('readLog')).toBe(false)
    expect(ok('requests')).toBe(false)
  })
})
