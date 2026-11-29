export default {
  hub: {
    title: 'Mission 2: Anführungszeichen im Tracking-Feld',
    summary: 'Das Sendungsverfolgungsportal wirft Fehler. Seine Logs sind nicht im SIEM: Verbinde dich mit dem Webserver, lies das Access-Log im Terminal und finde heraus, wer dahintersteckt.',
    skills: 'SSH · Linux-Terminal · grep / awk / sort / uniq · Web-Logs · SQL-Injection · Datenabfluss',
  },
  alerts: {
    a2057: {
      title: 'HTTP-5xx-Fehlerquote über dem Schwellwert auf track.orbitae.example',
      desc: '21,4 % der Anfragen an das Sendungsverfolgungsportal (web-01) lieferten in den letzten 5 Minuten HTTP 500 (Schwellwert 5 %). Regel: APM-WEB-012. Das Anwendungslog erwähnt SQL-Fehler. Die Webserver-Logs werden noch nicht ins SIEM geschickt: Untersuche direkt auf dem Host nach Runbook RB-WEB-01.',
    },
    a2058: {
      title: 'TLS-Zertifikat läuft in 14 Tagen ab',
      desc: 'Das Zertifikat für vpn.orbitae.example läuft am 2026-03-31 ab. Das Verlängerungsticket bei der IT ist bereits offen.',
    },
    a2054: {
      title: 'Kodierter PowerShell-Befehl auf LPT-OPS-011',
      desc: 'Das EDR meldet powershell.exe -enc, gestartet von einer geplanten Aufgabe.',
    },
    a2050: {
      title: 'Massenmail von neuer Absenderdomain',
      desc: '300 E-Mails von einer bisher unbekannten Domain an customers@orbitae.example.',
    },
  },
  intel: {
    attacker: 'VPS-Adresse, gemeldet für automatisierte SQL-Injection-Scans (sqlmap) gegen Shops und Portale in den letzten 60 Tagen.',
    crawler: 'Verifizierter Suchmaschinen-Crawler. Reverse DNS passt zum Betreiber. Nicht bösartig.',
    home: 'Privater Breitbandanschluss. Keine Meldungen.',
  },
  wiki: {
    briefing: {
      title: 'Schichtbriefing: Dienstag 10:15 UTC',
      body: `# Schichtbriefing

Guten Morgen! Das Monitoring hat gerade einen **hohen** Alarm ausgelöst: Das Kundenportal **track.orbitae.example** antwortet mit Fehlern, und das Anwendungslog spricht von SQL.

Das Portal läuft auf **web-01**, und seine Logs sind **noch nicht im SIEM** (Onboarding-Ticket INFRA-1182). Du untersuchst direkt auf dem Server, wie bei jedem noch nicht angebundenen System: per **SSH** im **Terminal**.

- Runbook für diesen Alarm: [RB-WEB-01: Angriff auf Webanwendung](#rb-web-01)
- Wenig Erfahrung mit der Kommandozeile? [Terminal-Spickzettel](#terminal-guide)
- Wen du anrufst: [Eskalationsmatrix](#escalation)
- Was in den Bericht gehört: [Einen Fallbericht schreiben](#reporting)

Dein Zugang: Benutzer **analyst** auf **web-01.orbitae.example**, nur lesend. Dein SSH-Schlüssel ist bereits hinterlegt.

Team heute: **Lucas Sagás** (L2 in Bereitschaft), **Thuany Kamers** (SOC Engineer), **Davi Amorim** (L1, mit einem EDR-Alarm beschäftigt).

Fang im **SOC Dashboard** an.`,
    },
    runbook: {
      title: 'RB-WEB-01: Angriff auf Webanwendung',
      body: `# RB-WEB-01: Angriff auf Webanwendung

**Gilt für:** WAF- und APM-Alarme zu öffentlichen Webanwendungen (Fehler, Injection-Muster, Scanner).
**Ziel:** herausfinden, wer angreift, wie, ob es **funktioniert** hat, und eindämmen.

## Schritt 1: Alarm übernehmen
Weise dir im **SOC Dashboard** den Alarm zu und setze ihn auf **In Bearbeitung**.

## Schritt 2: Mit dem Server verbinden
Öffne das **Terminal** und verbinde dich per SSH:

\`\`\`
ssh analyst@web-01.orbitae.example
\`\`\`

Lies zuerst \`~/README.txt\`: Dort steht, wo die Logs liegen.

## Schritt 3: Das Webserver-Log lesen
Nginx schreibt pro Anfrage eine Zeile nach \`/var/log/nginx/access.log\`:

\`\`\`
203.0.113.9 - - [17/Mar/2026:09:12:01 +0000] "GET /track?id=ORB-1234 HTTP/1.1" 200 1873 "-" "Mozilla/5.0 ..."
\`\`\`

| Feld (awk) | Bedeutung |
|---|---|
| \`$1\` | Client-IP |
| \`$4\` | Datum und Uhrzeit (UTC) |
| \`$7\` | angefragter Pfad mit Query-String |
| \`$9\` | HTTP-Status (200 OK, 404 nicht gefunden, 500 Serverfehler) |
| \`$10\` | Antwortgröße in Bytes |
| letztes Feld in Anführungszeichen | User-Agent (Browser oder Tool) |

URLs sind kodiert: \`%27\` ist ein Anführungszeichen \`'\`, \`%20\` ein Leerzeichen, \`%2C\` ein Komma.

## Schritt 4: Den Angreifer finden
1. **Wer redet am meisten?** Zähle die Anfragen pro IP. Der lauteste ist nicht automatisch der Angreifer: Health-Checks und Suchmaschinen-Crawler machen auch Lärm.
2. **Suche nach Angriffsmustern** in den URLs: \`UNION\`, \`SELECT\`, \`%27\`, \`ORDER BY\`, \`SLEEP\`. Schau dann, welche IP sie schickt.
3. Ein einzelnes \`%27\` von einem Kunden, der seine Sendungsnummer falsch eingefügt hat, ist kein Angriff. Dutzende Payloads von einer IP schon.

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
grep -i union access.log | awk '{print $1}' | sort | uniq -c
\`\`\`

## Schritt 5: Umfang bestimmen
Notiere für die Angreifer-IP:
- **wie viele Anfragen** sie heute geschickt hat,
- **erste und letzte Anfrage** (Zeitfenster),
- das **Tool**, laut User-Agent,
- die **Seite und den Parameter**, in den injiziert wird.

## Schritt 6: Hat es funktioniert?
Die SQL-Injection war erfolgreich, wenn die injizierten Abfragen **Daten** zurückgegeben haben:
- \`500\`-Fehler bedeuten, dass die Abfrage kaputtging: Der Angreifer probiert noch.
- \`200\`-Antworten auf \`UNION SELECT\`-Payloads, vor allem deutlich **größer** als eine normale Seite (hier etwa 1,9 KB), bedeuten, dass die Datenbank geantwortet hat. Prüfe, **welche Tabelle** gelesen wurde.

Das Anwendungslog (\`/var/log/track/app.log\`) und der Code in \`/srv/track/app/\` helfen bei der Bestätigung.

## Schritt 7: Eindämmen und eskalieren
1. Prüfe die IP in **Threat Intel** und **sperre** sie in der Perimeter-**Firewall**. Sperre keine Crawler, Kunden oder internen Adressen.
2. Ändere **nichts** auf dem Server: Du hast nur Lesezugriff, und den Code zu reparieren ist Aufgabe der Entwickler.
3. Wurden Daten offengelegt, ist das ein **möglicher Datenabfluss**: Eskaliere an den **L2 in Bereitschaft**. Kunden und Rechtsabteilung müssen eventuell informiert werden.

Fülle den Fallbericht aus. Siehe [Einen Fallbericht schreiben](#reporting).`,
    },
  },
  report: {
    verdict: 'Urteil',
    choose: 'Auswählen…',
    tp: 'True Positive',
    fp: 'False Positive',
    where: 'Wo: Quell-IP des Angreifers',
    whereHint: 'z. B. 192.0.2.10',
    requests: 'Wie viele Anfragen hat diese IP heute geschickt?',
    requestsHint: 'eine Zahl, gezählt in access.log',
    tool: 'Angriffstool (laut User-Agent)',
    toolHint: 'z. B. curl, Nikto…',
    target: 'Verwundbare Seite und Parameter',
    targetHint: 'z. B. /search?q=',
    start: 'Wann: erste Anfrage des Angreifers (UTC)',
    end: 'Wann: letzte Anfrage des Angreifers (UTC)',
    timeHint: 'HH:MM:SS',
    exposed: 'Hat der Angreifer Daten erhalten?',
    exposedYes: 'Ja: Die injizierten Abfragen lieferten Daten',
    exposedNo: 'Nein: Alle Injection-Versuche sind gescheitert',
    table: 'Welche Datenbanktabelle hat der Angreifer gelesen?',
    tableHint: 'Tabellenname oder "keine"',
    summary: 'Was ist passiert und warum (Begründung, IOCs, ergriffene Maßnahmen)',
    summaryHint: 'Erkläre es so, dass der L2 den Fall in einer Minute versteht.',
    escalate: 'Eskalieren an',
    noEscalation: 'Keine Eskalation: Alarm schließen',
    toL2: 'Lucas Sagás (L2 in Bereitschaft)',
    toEngineer: 'Thuany Kamers (SOC Engineer)',
    toManager: 'Priya Nair (SOC Manager)',
  },
  grade: {
    assigned: { label: 'Du hast dir den Alarm zugewiesen, bevor du daran gearbeitet hast.', tip: 'Übernimm einen Alarm immer zuerst, damit niemand doppelt arbeitet.' },
    ssh: { label: 'Du hast dich per SSH mit web-01 verbunden.', tip: 'Im Terminal: ssh analyst@web-01.orbitae.example' },
    readLog: { label: 'Du hast das nginx-Access-Log gelesen.', tip: 'Die Beweise liegen in /var/log/nginx/access.log.' },
    count: { label: 'Du hast Anfragen im Terminal gezählt.', tip: 'Zählen statt scrollen: grep -c, wc -l oder sort | uniq -c.' },
    intel: { label: 'Du hast die Angreifer-IP in Threat Intel geprüft.', tip: 'Prüfe die Reputation eines Indikators, bevor du handelst.' },
    block: { label: 'Du hast 203.0.113.77 in der Firewall gesperrt.', tip: 'Der Angreifer konnte das Portal noch erreichen.' },
    noWrongBlock: { label: 'Du hast keine legitime IP gesperrt.', tip: 'Der Crawler (192.0.2.61) und der Kunde mit dem Tippfehler (198.51.100.140) sind keine Angreifer.' },
    verdict: { label: 'Urteil: True Positive.', tip: 'Dutzende SQL-Injection-Payloads mit sqlmap-User-Agent sind ein echter Angriff.' },
    escalate: { label: 'Du hast an den L2 in Bereitschaft eskaliert.', tip: 'Kundendaten haben die Datenbank verlassen: ein möglicher Datenabfluss, den der L2 übernehmen muss.' },
    where: { label: 'Wo: Die Angreifer-IP steht im Bericht.', tip: 'grep -i union access.log | awk \'{print $1}\' | sort | uniq -c zeigt auf 203.0.113.77.' },
    requests: { label: 'Du hast die Anfragen des Angreifers richtig gezählt (91).', tip: 'grep -c 203.0.113.77 /var/log/nginx/access.log ergibt 91.' },
    tool: { label: 'Du hast das Tool erkannt: sqlmap.', tip: 'Der User-Agent der automatisierten Anfragen ist sqlmap/1.8.3.' },
    target: { label: 'Du hast die verwundbare Seite genannt: /track, Parameter id.', tip: 'Alle Payloads gehen an /track?id=…' },
    when: { label: 'Wann: Das Zeitfenster stimmt.', tip: 'Erste Anfrage 10:02:11 (manuelles Testen im Browser), letzte 10:07:44 (sqlmap zieht Daten ab).' },
    exposed: { label: 'Du hast erkannt, dass Daten zurückkamen.', tip: 'Die Anfragen UNION SELECT … FROM public.customers bekamen HTTP 200 mit je 48 bis 61 KB, eine normale Seite hat 1,9 KB.' },
    table: { label: 'Du hast die Tabelle erkannt: customers.', tip: 'Die letzten 24 Anfragen lasen email, full_name, phone und address FROM public.customers.' },
    why: { label: 'Die Zusammenfassung erklärt den Fall.', tip: 'Schreib mindestens ein paar Sätze: was passiert ist, warum es bösartig ist, was du schon getan hast.' },
  },
}
