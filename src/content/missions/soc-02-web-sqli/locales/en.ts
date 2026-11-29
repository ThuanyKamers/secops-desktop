export default {
  hub: {
    title: 'Mission 2: Quotes in the tracking box',
    summary: 'The customer tracking portal is throwing errors. Its logs are not in the SIEM, so connect to the web server, read the access log in the terminal and find out who is behind it.',
    skills: 'SSH · Linux terminal · grep / awk / sort / uniq · Web logs · SQL injection · Data exposure',
  },
  alerts: {
    a2057: {
      title: 'HTTP 5xx error rate above threshold on track.orbitae.example',
      desc: '21.4% of requests to the customer tracking portal (web-01) returned HTTP 500 in the last 5 minutes (threshold 5%). Rule: APM-WEB-012. The application log mentions SQL errors. Web server logs are not forwarded to the SIEM yet: investigate on the host following runbook RB-WEB-01.',
    },
    a2058: {
      title: 'TLS certificate expires in 14 days',
      desc: 'The certificate for vpn.orbitae.example expires on 2026-03-31. Renewal ticket already open with IT.',
    },
    a2054: {
      title: 'Encoded PowerShell command on LPT-OPS-011',
      desc: 'EDR flagged powershell.exe -enc started by a scheduled task.',
    },
    a2050: {
      title: 'Bulk email from new sender domain',
      desc: '300 emails from a newly seen domain to customers@orbitae.example.',
    },
  },
  intel: {
    attacker: 'VPS address reported for automated SQL injection scanning (sqlmap) against web shops and portals in the last 60 days.',
    crawler: 'Verified search engine crawler. Reverse DNS matches the operator. Not malicious.',
    home: 'Residential broadband address. No malicious reports.',
  },
  wiki: {
    briefing: {
      title: 'Shift briefing: Tuesday 10:15 UTC',
      body: `# Shift briefing

Morning! Monitoring just raised a **high** alert: the customer tracking portal **track.orbitae.example** is answering with errors, and the application log talks about SQL.

That portal runs on **web-01**, and its logs are **not in the SIEM yet** (onboarding ticket INFRA-1182). You will investigate directly on the server, like we do for any system that is not onboarded: over **SSH**, with the **Terminal**.

- Runbook for this alert: [RB-WEB-01: Web application attack](#rb-web-01)
- New to the command line? [Terminal cheat sheet](#terminal-guide)
- Who to call: [Escalation matrix](#escalation)
- What goes in the report: [Writing a case report](#reporting)

Your access: user **analyst** on **web-01.orbitae.example**, read only. Your SSH key is already installed.

Team today: **Lucas Sagás** (L2 on shift), **Thuany Kamers** (SOC Engineer), **Davi Amorim** (L1, busy with an EDR alert).

Start in the **SOC Dashboard**.`,
    },
    runbook: {
      title: 'RB-WEB-01: Web application attack',
      body: `# RB-WEB-01: Web application attack

**Applies to:** WAF and APM alerts on public web applications (errors, injection patterns, scanners).
**Goal:** find out who is attacking, how, whether it **worked**, and contain it.

## Step 1: Take the alert
In the **SOC Dashboard**, assign the alert to yourself and set it to **In progress**.

## Step 2: Connect to the server
Open the **Terminal** and connect with SSH:

\`\`\`
ssh analyst@web-01.orbitae.example
\`\`\`

Read \`~/README.txt\` first: it says where the logs are.

## Step 3: Read the web server log
Nginx writes one line per request to \`/var/log/nginx/access.log\`:

\`\`\`
203.0.113.9 - - [17/Mar/2026:09:12:01 +0000] "GET /track?id=ORB-1234 HTTP/1.1" 200 1873 "-" "Mozilla/5.0 ..."
\`\`\`

| Field (awk) | Meaning |
|---|---|
| \`$1\` | client IP |
| \`$4\` | date and time (UTC) |
| \`$7\` | requested path, with the query string |
| \`$9\` | HTTP status (200 OK, 404 not found, 500 server error) |
| \`$10\` | response size in bytes |
| last quoted field | User-Agent (browser or tool) |

URLs are encoded: \`%27\` is a quote \`'\`, \`%20\` a space, \`%2C\` a comma.

## Step 4: Find the attacker
1. **Who talks the most?** Count requests per IP. The top talker is not automatically the attacker: health checks and search engine crawlers are noisy too.
2. **Look for attack patterns** in the URLs: \`UNION\`, \`SELECT\`, \`%27\`, \`ORDER BY\`, \`SLEEP\`. Then see which IP sends them.
3. A single \`%27\` from a customer who pasted a tracking number badly is not an attack. Dozens of payloads from one IP are.

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
grep -i union access.log | awk '{print $1}' | sort | uniq -c
\`\`\`

## Step 5: Scope it
For the attacker IP, write down:
- **how many requests** it sent today,
- **first and last request** (time window),
- the **tool**, from the User-Agent,
- the **page and parameter** being injected.

## Step 6: Did it work?
SQL injection succeeded if injected queries returned **data**:
- \`500\` errors mean the query broke: the attacker is still guessing.
- \`200\` responses to \`UNION SELECT\` payloads, especially much **larger** than a normal page (about 1.9 KB here), mean the database answered. Check **which table** the queries read.

The application log (\`/var/log/track/app.log\`) and the code in \`/srv/track/app/\` help confirm it.

## Step 7: Contain and escalate
1. Look up the IP in **Threat Intel**, then **block** it on the perimeter **Firewall**. Do not block crawlers, customers or internal addresses.
2. Do **not** change anything on the server: you have read-only access, and fixing the code is the developers' job.
3. If data was exposed, it is a **possible data breach**: escalate to the **L2 on shift**. Customers and legal may need to be told.

Fill the case report. See [Writing a case report](#reporting).`,
    },
  },
  report: {
    verdict: 'Verdict',
    choose: 'Choose…',
    tp: 'True positive',
    fp: 'False positive',
    where: 'Where: attacker source IP',
    whereHint: 'e.g. 192.0.2.10',
    requests: 'How many requests did that IP send today?',
    requestsHint: 'a number, counted in access.log',
    tool: 'Attack tool (from the User-Agent)',
    toolHint: 'e.g. curl, Nikto…',
    target: 'Vulnerable page and parameter',
    targetHint: 'e.g. /search?q=',
    start: 'When: first request from the attacker (UTC)',
    end: 'When: last request from the attacker (UTC)',
    timeHint: 'HH:MM:SS',
    exposed: 'Did the attacker get data back?',
    exposedYes: 'Yes: injected queries returned data',
    exposedNo: 'No: every injection attempt failed',
    table: 'Which database table did the attacker read?',
    tableHint: 'table name, or "none"',
    summary: 'What happened and why (verdict reasoning, IOCs, actions taken)',
    summaryHint: 'Explain it so the L2 understands the case in one minute.',
    escalate: 'Escalate to',
    noEscalation: 'No escalation: close the alert',
    toL2: 'Lucas Sagás (L2 on shift)',
    toEngineer: 'Thuany Kamers (SOC Engineer)',
    toManager: 'Priya Nair (SOC Manager)',
  },
  grade: {
    assigned: { label: 'You assigned the alert to yourself before working on it.', tip: 'Always take ownership of an alert first, so nobody else duplicates the work.' },
    ssh: { label: 'You connected to web-01 over SSH.', tip: 'In the Terminal: ssh analyst@web-01.orbitae.example' },
    readLog: { label: 'You read the nginx access log.', tip: 'The evidence is in /var/log/nginx/access.log.' },
    count: { label: 'You counted requests in the terminal.', tip: 'Count instead of scrolling: grep -c, wc -l or sort | uniq -c.' },
    intel: { label: 'You checked the attacker IP in Threat Intel.', tip: 'Confirm an indicator\'s reputation before acting on it.' },
    block: { label: 'You blocked 203.0.113.77 on the firewall.', tip: 'The attacker could still reach the portal.' },
    noWrongBlock: { label: 'You did not block any legitimate IP.', tip: 'The crawler (192.0.2.61) and the customer with a typo (198.51.100.140) are not attackers.' },
    verdict: { label: 'Verdict: true positive.', tip: 'Dozens of SQL injection payloads from a sqlmap User-Agent are a real attack.' },
    escalate: { label: 'You escalated to the L2 on shift.', tip: 'Customer data left the database: this is a possible data breach, and the L2 must take it over.' },
    where: { label: 'Where: the attacker IP is in the report.', tip: 'grep -i union access.log | awk \'{print $1}\' | sort | uniq -c points to 203.0.113.77.' },
    requests: { label: 'You counted the attacker\'s requests correctly (91).', tip: 'grep -c 203.0.113.77 /var/log/nginx/access.log returns 91.' },
    tool: { label: 'You identified the tool: sqlmap.', tip: 'The User-Agent of the automated requests is sqlmap/1.8.3.' },
    target: { label: 'You named the vulnerable page: /track, parameter id.', tip: 'Every payload goes into /track?id=…' },
    when: { label: 'When: the time window is correct.', tip: 'First request 10:02:11 (manual probing in a browser), last 10:07:44 (sqlmap dumping data).' },
    exposed: { label: 'You saw that data was returned.', tip: 'The UNION SELECT … FROM public.customers requests got HTTP 200 with about 48 to 61 KB each, while a normal page is 1.9 KB.' },
    table: { label: 'You identified the table: customers.', tip: 'The last 24 requests read email, full_name, phone and address FROM public.customers.' },
    why: { label: 'The summary explains the case.', tip: 'Write at least a few sentences: what happened, why it is malicious, what you already did.' },
  },
}
