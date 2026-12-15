export const ui = {
  boot: {
    title: 'SecOps Desktop',
    subtitle: 'Ein praxisnahes Cybersecurity-Trainingsspiel. Erledige echte Sicherheitsaufgaben an einem simulierten Arbeitsplatz, angeleitet von der gleichen Art Dokumentation, die Teams im Berufsalltag nutzen.',
    chooseOs: 'Wähle deinen Arbeitsplatz',
    language: 'Sprache',
    footer: 'Portfolio-Projekt von Thuany Kamers',
    tag: "SOC-Trainingssimulator",
    status: "Systeme online",
    feed: "Live-Bedrohungskarte",
    boot: "Starten",
    stats: { missions: "Missionen", tracks: "Karrierepfade", languages: "Sprachen" },
    os: { windows: 'Windows', macos: 'macOS', linux: 'Linux' },
  },
  seq: {
    title: "{{os}}-Arbeitsplatz startet",
    granted: "Zugriff gewährt",
    skip: "Esc zum Überspringen",
    secure: "Sichere Anmeldung",
  },
  login: {
    user: 'Security Analyst',
    signIn: 'Anmelden',
    back: 'Arbeitsplatz wechseln',
    or: "oder",
    guest: "Als Gast fortfahren",
    guestHint: "Als Gast bleibt dein Fortschritt in diesem Browser und erscheint nicht in der Rangliste.",
    switchAccount: "Anderes Konto verwenden",
  },
  apps: {
    missions: 'Trainingszentrale',
    wiki: 'Wiki',
    soc: 'SOC-Dashboard',
    siem: 'SIEM',
    intel: 'Threat Intel',
    firewall: 'Firewall',
    directory: 'Verzeichnis',
    profile: "Profil",
    notes: 'Notizen',
    terminal: 'Terminal',
    chat: "Chat",
    forum: "Forum",
    feedback: "Feedback",
  },
  window: { close: 'Schließen', minimize: 'Minimieren', maximize: 'Maximieren' },
  mac: {
    about: "Über diesen Mac",
    aboutApp: "Über {{app}}",
    quit: "{{app}} beenden",
    lock: "Bildschirm sperren",
    logOut: "Abmelden …",
    file: "Ablage",
    edit: "Bearbeiten",
    view: "Darstellung",
    window: "Fenster",
    help: "Hilfe",
    closeWindow: "Fenster schließen",
    undo: "Widerrufen",
    redo: "Wiederholen",
    cut: "Ausschneiden",
    copy: "Kopieren",
    selectAll: "Alles auswählen",
    enterFull: "Vollbildmodus aktivieren",
    exitFull: "Vollbildmodus beenden",
    minimize: "Im Dock ablegen",
    zoom: "Zoomen",
    helpWiki: "SecOps Desktop-Hilfe",
    aboutSub: "Analysten-Arbeitsplatz · Orbitae Logistics",
    aboutHost: "Host",
    aboutAgent: "Sicherheitsagent",
    aboutAgentVal: "EDR aktiv",
    aboutNet: "Netzwerk",
    cc: { title: "Kontrollzentrum", wifi: "WLAN", on: "Ein", off: "Aus", focus: "Nicht stören", display: "Display", sound: "Ton" },
  },
  linux: { launcher: "App-Starter", search: "Apps suchen …", noMatch: "Keine passende App", noWindows: "Keine Fenster" },
  taskbar: { start: 'Start', logout: 'Abmelden', language: 'Sprache', switchOs: 'System wechseln' },
  tracks: {
    soc: { name: 'Security Operations (SOC)', desc: 'Alarme triagieren, im SIEM ermitteln, Bedrohungen eindämmen und berichten.' },
    pentest: { name: 'Penetrationstests', desc: 'Schwachstellen finden und ausnutzen, bevor Angreifer es tun.' },
    forensics: { name: 'Digitale Forensik', desc: 'Beweise aus Festplatten, Arbeitsspeicher und Logs sichern.' },
    cloud: { name: 'Cloud-Sicherheit', desc: 'Identitäten, Speicher und Workloads in der Cloud absichern.' },
    grc: { name: 'Governance, Risk & Compliance', desc: 'Richtlinien, Audits und Risikobewertungen.' },
  },
  hub: {
    title: 'Trainingszentrale',
    intro: 'Willkommen bei Orbitae Logistics. Wähle eine Mission. Jede kommt so an wie echte Arbeit: ein Ticket, ein Runbook im Wiki und die Tools auf deinem Desktop.',
    comingSoon: 'Demnächst',
    start: 'Mission starten',
    restart: 'Neu starten',
    resume: 'Fortsetzen',
    abandon: 'Mission abbrechen',
    difficulty: 'Schwierigkeit',
    best: 'Beste Wertung: {{score}} %',
    active: 'Aktive Mission',
    openBriefing: 'Briefing öffnen',
    confirmRestart: 'Ein Neustart setzt diese Mission zurück. Zum Bestätigen erneut klicken.',
  },
  noMission: 'Keine aktive Mission. Starte eine in der Trainingszentrale.',
  roles: { l1: 'SOC-Analyst L1', l2: 'SOC-Analyst L2 (im Dienst)', engineer: 'SOC Engineer', manager: 'SOC-Manager', you: 'Du (L1)' },
  presence: { online: 'online', offline: 'offline' },
  severity: { critical: 'Kritisch', high: 'Hoch', medium: 'Mittel', low: 'Niedrig' },
  status: { new: 'Neu', in_progress: 'In Bearbeitung', closed: 'Geschlossen' },
  verdict: { true_positive: 'True Positive', false_positive: 'False Positive' },
  soc: {
    queue: 'Alarm-Warteschlange',
    filters: { all: 'Alle', new: 'Neu', mine: 'Mir zugewiesen', open: 'Offen' },
    cols: { id: 'ID', title: 'Alarm', severity: 'Schweregrad', status: 'Status', assignee: 'Zuständig', time: 'Zeit (UTC)' },
    unassigned: 'Nicht zugewiesen',
    you: 'Du',
    select: 'Wähle einen Alarm, um die Details zu sehen.',
    source: 'Quelle',
    verdict: 'Urteil',
    description: 'Beschreibung',
    assignToMe: 'Mir zuweisen',
    startWork: 'Auf In Bearbeitung setzen',
    writeReport: 'Bericht schreiben & schließen',
    notMine: 'Weise dir den Alarm zu, um daran zu arbeiten.',
    team: 'Team im Dienst',
    reportTitle: 'Fallbericht: {{id}}',
    submit: 'Bericht senden und Alarm schließen',
    cancel: 'Abbrechen',
    missingVerdict: 'Wähle vor dem Senden ein Urteil.',
    escalatedTo: 'Eskaliert an {{name}}',
    closedBy: 'Geschlossen mit Urteil: {{verdict}}',
  },
  siem: {
    placeholder: 'Suche, z. B. src_ip=203.0.113.45 AND outcome=failure',
    search: 'Suchen',
    from: 'Von',
    to: 'Bis',
    results_one: '{{count}} Ereignis',
    results_other: '{{count}} Ereignisse',
    fields: 'Häufigste Werte',
    noResults: 'Keine Ereignisse passen zu dieser Suche.',
    error: 'Abfragefehler: {{msg}}',
    help: 'Abfrage-Leitfaden',
    clear: 'Leeren',
    pickField: 'Klicke auf einen Wert, um ihn zur Suche hinzuzufügen.',
    examples: 'Gib eine Abfrage ein und klicke auf Suchen. Einige Beispiele:',
  },
  intel: {
    placeholder: 'IP-Adresse, Domain, URL oder Hash',
    lookup: 'Prüfen',
    score: 'Risikowert',
    malicious: 'Bösartig',
    suspicious: 'Verdächtig',
    clean: 'Keine bekannte bösartige Aktivität',
    tags: 'Tags',
    reports: 'Community-Meldungen',
    asn: 'Netz (ASN)',
    country: 'Land',
    firstSeen: 'Zuerst gesehen',
    notFound: 'Keine Threat-Intelligence-Einträge für „{{q}}“.',
    intro: 'Prüfe die Reputation eines Indikators, bevor du handelst.',
  },
  firewall: {
    title: 'Perimeter-Sperrliste (fw-core-01)',
    intro: 'Ein- und ausgehender Verkehr dieser Adressen wird am Perimeter verworfen.',
    placeholder: 'Zu sperrende IPv4-Adresse',
    block: 'Sperren',
    unblock: 'Entsperren',
    invalid: 'Gib eine gültige IPv4-Adresse ein.',
    internal: 'Das ist eine interne (private) Adresse. Eine Sperre am Perimeter bewirkt nichts und kann das Problem verdecken.',
    empty: 'Keine Adressen gesperrt.',
    since: 'Hinzugefügt',
    preexisting: 'bestehende Regel',
    now: 'gerade eben',
  },
  directory: {
    search: 'Personen suchen',
    cols: { name: 'Name', user: 'Benutzername', dept: 'Abteilung', location: 'Standort', device: 'Gerät', status: 'Konto' },
    lock: 'Konto sperren',
    unlock: 'Entsperren',
    locked: 'Gesperrt',
    active: 'Aktiv',
    details: 'Details',
    email: 'E-Mail',
    title: 'Position',
    lockNote: 'Das Sperren beendet alle Sitzungen des Benutzers (auch VPN) und verhindert neue Anmeldungen, bis die IT das Passwort zurücksetzt.',
  },
  result: {
    title: 'Schichtauswertung',
    score: 'Wertung: {{score}} / {{max}} ({{pct}} %)',
    great: 'Hervorragende Arbeit. Genau so einen Bericht will ein L2 bekommen.',
    good: 'Gute Arbeit. Prüfe die Punkte unten, um ihn zu vervollständigen.',
    low: 'Einige wichtige Schritte fehlen. Lies das Runbook noch einmal und versuche es erneut.',
    back: 'Zurück zur Trainingszentrale',
    retry: 'Mission wiederholen',
    done: 'Erledigt',
    missed: 'Verpasst',
    newBadges: "Neue Abzeichen freigeschaltet",
    profile: "Profil ansehen",
  },
  terminal: { output: 'Terminalausgabe', input: 'Befehlszeile' },
  community: {
    "mod": "Mod",
    "modHint": "Moderatorin des Spiels",
    "edited": "bearbeitet",
    "loading": "Wird geladen…",
    "loadError": "Der Server ist nicht erreichbar. Versuch es gleich noch einmal.",
    "signInToPost": "Gäste können mitlesen. Melde dich an, um zu posten.",
    "signIn": "Anmelden",
    "edit": "Bearbeiten",
    "delete": "Löschen",
    "confirmDelete": "Zum Löschen klicken",
    "ban": "Sperren",
    "unban": "Entsperren",
    "confirmBan": "Zum Sperren klicken",
    "confirmUnban": "Zum Entsperren klicken",
    "save": "Speichern",
    "cancel": "Abbrechen",
    "editPlaceholder": "Text bearbeiten",
    "charsLeft_one": "Noch {{count}} Zeichen",
    "charsLeft_other": "Noch {{count}} Zeichen",
    "errors": {
      "rate_limited": "Du postest zu schnell. Warte kurz und versuch es noch einmal.",
      "banned": "Dein Konto kann hier nicht mehr posten.",
      "thread_locked": "Dieses Thema ist geschlossen und nimmt keine Antworten mehr an.",
      "invalid_text": "Dieser Text enthält unsichtbare oder richtungsumkehrende Zeichen oder nichts Sichtbares. Bitte schreib ihn neu.",
      "not_moderator": "Das dürfen nur Moderatoren.",
      "failed": "Das hat nicht geklappt. Prüfe deine Verbindung und versuch es noch einmal."
    }
  },
  chat: {
    "rooms": "Kanäle",
    "room": {
      "general": "allgemein",
      "help": "hilfe",
      "offtopic": "off-topic"
    },
    "topic": {
      "general": "Austausch mit anderen Analysten",
      "help": "Bei einer Mission festgefahren? Frag hier, ohne die Lösung zu verraten",
      "offtopic": "Alles andere zu Security und Karriere"
    },
    "empty": "Noch keine Nachrichten. Sag Hallo.",
    "placeholder": "Nachricht an #{{room}}",
    "send": "Senden"
  },
  forum: {
    "categories": "Kategorien",
    "all": "Alle Themen",
    "allDesc": "Fragen, Tipps und Feedback der Spieler",
    "cat": {
      "general": "Allgemein",
      "help": "Hilfe",
      "missions": "Missionen",
      "feedback": "Feedback"
    },
    "catDesc": {
      "general": "Security, Tools und Karriere",
      "help": "Fragen zum Spiel und seiner Bedienung",
      "missions": "Sprich über eine Mission. Spoiler im Titel kennzeichnen",
      "feedback": "Ideen und Fehlerberichte zum Spiel"
    },
    "newThread": "Neues Thema",
    "newTitle": "Thema eröffnen",
    "back": "Zurück",
    "category": "Kategorie",
    "titleLabel": "Titel",
    "titlePlaceholder": "Deine Frage in einer Zeile",
    "titleRule": "Der Titel braucht {{min}} bis {{max}} Zeichen.",
    "bodyPlaceholder": "Beschreib, was du versucht hast und wo du hängst. Nur Text.",
    "guidelines": "Sei freundlich, bleib beim Spiel und poste nie echte Passwörter, Schlüssel oder persönliche Daten.",
    "publish": "Veröffentlichen",
    "empty": "Hier gibt es noch keine Themen. Eröffne das erste.",
    "gone": "Dieses Thema wurde gelöscht.",
    "pinned": "Angeheftet",
    "locked": "Geschlossen",
    "pin": "Anheften",
    "unpin": "Lösen",
    "lock": "Schließen",
    "unlock": "Öffnen",
    "replies_one": "{{count}} Antwort",
    "replies_other": "{{count}} Antworten",
    "reply": "Antworten",
    "replyPlaceholder": "Antwort schreiben"
  },
  notes: {
    placeholder: 'Notiere IPs, Benutzernamen, Zeiten und alles, was du findest. Notizen werden in diesem Browser gespeichert.',
    clear: 'Leeren',
    confirmClear: 'Zum Löschen aller Notizen erneut klicken.',
    saved: 'Gespeichert',
    chars: '{{count}} Zeichen',
  },
  feedback: {
    title: "SecOps Desktop bewerten",
    subtitle: "Sag mir, wie dir das Spiel gefällt. Deine Bewertung hilft mir, es besser zu machen.",
    starsLabel: "Deine Bewertung",
    pick: "Wähle 1 bis 5 Sterne",
    commentLabel: "Kommentar",
    optional: "optional",
    commentPlaceholder: "Was hat dir gefallen? Was würdest du ändern oder ergänzen?",
    private: "Nur die Autorin kann Bewertungen lesen.",
    send: "Bewertung senden",
    update: "Bewertung aktualisieren",
    sending: "Wird gesendet…",
    thanks: "Danke für deine Bewertung!",
    edit: "Bearbeiten",
    delete: "Löschen",
    confirmDelete: "Klicke erneut, um deine Bewertung zu löschen",
    tooSoon: "Du hast deine Bewertung gerade gespeichert. Warte ein paar Sekunden, bevor du sie änderst.",
    saveError: "Bewertung konnte nicht gespeichert werden. Versuche es später erneut.",
    signInText: "Melde dich an, um das Projekt zu bewerten. Eine Bewertung pro Konto, jederzeit änderbar.",
    otherSignIn: "Andere Anmeldewege",
    repoTitle: "Gefällt es dir? Gib dem Repo einen Stern",
    repoText: "Ein Stern auf GitHub hilft anderen, das Projekt zu finden.",
    repoButton: "Stern auf GitHub",
    tabRate: "Meine Bewertung",
    tabReceived: "Erhalten",
    noneYet: "Noch keine Bewertungen.",
    loadError: "Bewertungen konnten nicht geladen werden.",
    count_one: "{{count}} Bewertung",
    count_other: "{{count}} Bewertungen",
    comments_one: "{{count}} Kommentar",
    comments_other: "{{count}} Kommentare",
    filter: "Nur {{n}}-Sterne-Bewertungen zeigen",
    noComment: "Kein Kommentar",
    levels: { 1: "Nicht mein Fall", 2: "Ausbaufähig", 3: "Gut", 4: "Sehr gut", 5: "Begeistert" },
  },
  profile: {
    defaultName: "Analyst:in",
    nameLabel: "Anzeigename",
    level: "Level {{level}}",
    xpLabel: "Fortschritt zum nächsten Level",
    xpToNext: "{{xp}} / {{next}} XP",
    maxLevel: "{{xp}} XP · Höchstlevel",
    locked: "Gesperrt",
    noHistory: "Noch keine Mission abgeschlossen. Deine Versuche erscheinen hier.",
    stats: {
      xp: "XP",
      completed: "Missionen",
      avg: "Ø Punktzahl",
      badges: "Abzeichen",
    },
    tabs: {
      progress: "Fortschritt",
      badges: "Abzeichen",
      history: "Verlauf",
      ranking: "Rangliste",
    },
    cols: {
      date: "Datum",
      mission: "Mission",
      score: "Punkte",
      time: "Zeit",
    },
  },
  account: {
    loading: "Wird geladen…",
    joinTitle: "Mach mit bei der globalen Rangliste",
    joinText: "Erstelle ein kostenloses Konto, um deinen Fortschritt online zu speichern, deine XP mit anderen zu vergleichen und deine Abzeichen auf jedem Gerät zu behalten.",
    github: "Mit GitHub anmelden",
    emailPlaceholder: "du@beispiel.de",
    emailLink: "Anmeldelink per E-Mail senden",
    emailSent: "Schau in dein Postfach: Wir haben dir einen Anmeldelink geschickt.",
    privacy: "Wir speichern nur einen Benutzernamen, deine Missionsergebnisse und Abzeichen. Du kannst dein Konto jederzeit löschen.",
    username: "Benutzername",
    usernameRule: "3 bis 20 Zeichen: Kleinbuchstaben, Ziffern und _",
    usernameTaken: "Dieser Benutzername ist bereits vergeben.",
    nameReserved: "Dieser Name ist für das Spielteam reserviert. Bitte wähle einen anderen.",
    invalidName: "Dieser Name enthält unsichtbare Zeichen. Bitte wähle einen anderen.",
    authFailed: "Die Anmeldung wurde nicht abgeschlossen. Bitte versuch es erneut.",
    profileBanned: "Dein Konto kann sein Profil nicht mehr ändern.",
    usernameFree: 'Verfügbar',
    save: "Speichern",
    cancel: "Abbrechen",
    edit: "Bearbeiten",
    syncing: "Wird synchronisiert…",
    synced: "Fortschritt online gespeichert",
    signOut: "Abmelden",
    delete: "Konto löschen",
    confirmDelete: "Erneut klicken, um dein Konto und alle Daten zu löschen",
    photoChange: "Foto ändern",
    photoRemove: "Foto entfernen",
    photoHint: "PNG, JPG oder WebP bis 5 MB",
    photoUploading: "Wird hochgeladen…",
    photoSignIn: "Melde dich an, um ein Foto hinzuzufügen",
    avatarErr: {
      type: "Bitte ein PNG-, JPG-, WebP- oder GIF-Bild verwenden.",
      tooBig: "Das Bild ist zu groß. Wähle eines unter 5 MB.",
      unreadable: "Dieses Bild konnte nicht gelesen werden. Versuch eine andere Datei.",
    },
  },
  ranking: {
    signIn: "Melde dich oben im Profil an, um in der Rangliste zu erscheinen.",
    empty: "Noch hat niemand eine Mission abgeschlossen. Sei die erste Person!",
    error: "Die Rangliste konnte nicht geladen werden. Versuch es später erneut.",
    player: "Spieler:in",
  },
  charts: {
    scoreTitle: "Punktzahlen im Zeitverlauf",
    scoreSummary_one: "{{count}} Mission · Ø {{avg}} %",
    scoreSummary_other: "{{count}} Missionen · Ø {{avg}} %",
    noData: "In diesem Zeitraum noch keine Missionen.",
    range: "Zeitraum",
    scoreAria_one: "Punktediagramm: {{count}} Mission, Ø {{avg}} %. Mit den Pfeiltasten jeden Punkt lesen.",
    scoreAria_other: "Punktediagramm: {{count}} Missionen, Ø {{avg}} %. Mit den Pfeiltasten jeden Punkt lesen.",
    ranges: {
      week: "1 Woche",
      month: "1 Monat",
      year: "1 Jahr",
      all: "Gesamt",
    },
    activityTitle: "Aktivität",
    activitySummary_one: "{{count}} aktiver Tag in den letzten 6 Monaten",
    activitySummary_other: "{{count}} aktive Tage in den letzten 6 Monaten",
    attempts_zero: "Keine Mission",
    attempts_one: "{{count}} Mission",
    attempts_other: "{{count}} Missionen",
    less: "Weniger",
    more: "Mehr",
  },
  streak: {
    days_one: "{{count}} Tag in Folge",
    days_other: "{{count}} Tage in Folge",
    safe: "Du hast heute schon gespielt. Bis morgen!",
    atRisk: "Spiel heute eine Mission, um deine Serie zu halten.",
    keepGoing_one: "🔥 {{count}} Tag in Folge: Schließ heute eine Mission ab, um die Serie zu halten!",
    keepGoing_other: "🔥 {{count}} Tage in Folge: Schließ heute eine Mission ab, um die Serie zu halten!",
    start: "Schließ heute eine Mission ab, um eine Serie zu starten 🔥",
    best_one: "Längste Serie: {{count}} Tag",
    best_other: "Längste Serie: {{count}} Tage",
  },
  reward: {
    noXp: "Keine neuen XP: Schlag deine Bestleistung, um mehr zu bekommen.",
    levelUp: "Level-Aufstieg! Du bist jetzt Level {{level}}: {{title}}",
    streakUp_one: "{{count}} Tag in Folge!",
    streakUp_other: "{{count}} Tage in Folge! Morgen geht es weiter.",
    toNext: "Noch {{xp}} XP bis Level {{level}}",
    nextBadge: "Nächstes Abzeichen",
  },
  levels: {
    "0": "Trainee",
    "1": "Junior-Analyst:in",
    "2": "SOC-Analyst:in I",
    "3": "SOC-Analyst:in II",
    "4": "Senior-Analyst:in",
    "5": "Threat Hunter",
    "6": "Incident Responder",
    "7": "Detection Engineer",
    "8": "SOC Lead",
    "9": "Cyber Defender",
  },
  badges: {
    first_steps: {
      name: "Erste Schicht",
      desc: "Schließe eine Mission mit mindestens 60 % ab.",
    },
    perfect: {
      name: "Perfekter Bericht",
      desc: "Erreiche 100 % in einer Mission.",
    },
    flawless: {
      name: "Makellos",
      desc: "Erreiche 100 % beim ersten Versuch einer Mission.",
    },
    speed: {
      name: "Schnelle Reaktion",
      desc: "Erreiche 80 % oder mehr in unter 10 Minuten.",
    },
    by_the_book: {
      name: "Nach Vorschrift",
      desc: "Öffne das Runbook vor der ersten Eindämmungsmaßnahme.",
    },
    contained: {
      name: "Eingedämmt",
      desc: "Sperre Angreifer und kompromittiertes Konto in derselben Mission.",
    },
    polyglot: {
      name: "Polyglott",
      desc: "Schließe Missionen in zwei verschiedenen Sprachen ab.",
    },
    cross_platform: {
      name: "Plattformübergreifend",
      desc: "Schließe Missionen unter Windows, macOS und Linux ab.",
    },
    soc_track: {
      name: "SOC-Absolvent:in",
      desc: "Erreiche 80 % oder mehr in jeder SOC-Mission.",
    },
    streak_3: {
      name: "Im Flow",
      desc: "Spiele an 3 Tagen in Folge Missionen.",
    },
    streak_7: {
      name: "Bereitschaftswoche",
      desc: "Spiele an 7 Tagen in Folge Missionen.",
    },
  },
  wikiNav: 'Seiten',
}

export const wiki = {
  triage: {
    title: 'SOC-Handbuch: Alarm-Triage',
    body: `# Alarm-Triage

Jeder Alarm folgt demselben Zyklus: **auswählen → verstehen → ermitteln → entscheiden → berichten**.

## 1. Den richtigen Alarm wählen
1. Nimm nur **neue**, nicht zugewiesene Alarme. Arbeite nie an einem Alarm, den schon jemand aus dem Team hat.
2. Sortiere nach **Schweregrad**: kritisch, dann hoch, mittel und niedrig.
3. Bei gleichem Schweregrad zuerst den **ältesten**. Ein älterer Einbruch hatte mehr Zeit, Schaden anzurichten.

## 2. Übernehmen
Weise dir den Alarm zu und setze ihn auf **In Bearbeitung**, damit das Team weiß, dass er bearbeitet wird.

## 3. Ermitteln
Lies die Beschreibung und bestätige die Fakten im **SIEM**. Prüfe Indikatoren (IPs, Domains, Hashes) in **Threat Intel**. Schlage Personen und Geräte im **Verzeichnis** nach.

## 4. Entscheiden
- **True Positive**: Die Aktivität ist bösartig oder ein Richtlinienverstoß.
- **False Positive**: Die Aktivität ist legitim. Erkläre, *warum*.

Der Schweregrad bestimmt die Reihenfolge der Arbeit, nicht das Urteil.

## 5. Berichten und schließen
Schreibe den Fallbericht (siehe *Einen Fallbericht schreiben*) und schließe den Alarm oder eskaliere ihn.`,
  },
  siem: {
    title: 'SIEM-Abfrage-Leitfaden',
    body: `# SIEM-Abfrage-Leitfaden

Das SIEM sammelt Logs von VPN-Gateway, Firewall, Proxy, Domain Controller, Dateiservern und Mail-Gateway.

## Syntax
| Beispiel | Bedeutung |
|---|---|
| \`src_ip=203.0.113.45\` | Feld gleich Wert |
| \`user=l.*\` | \`*\` ist ein Platzhalter |
| \`source=vpn outcome=failure\` | mehrere Begriffe = AND |
| \`user=admin OR user=root\` | einer von beiden |
| \`NOT outcome=success\` | ausschließen |
| \`dst_port>1024\` | numerischer Vergleich (\`> < >= <=\`) |
| \`"payroll"\` | Freitext in jedem Feld |

## Häufige Felder
- \`source\`: vpn, firewall, proxy, auth, fileserver, email
- \`user\`, \`src_ip\`, \`dst_ip\`, \`dst_port\`
- \`outcome\` (success / failure), \`action\` (allowed / denied)
- \`assigned_ip\`: interne IP, die das VPN einer Sitzung zuweist

## Tipps
- Beginne breit (eine IP) und grenze dann ein.
- Prüfe immer, was **nach** dem Ereignis im Alarm passiert ist. War eine Anmeldung erfolgreich? Wohin ging diese Sitzung?
- Klicke unter **Häufigste Werte** auf einen Wert, um ihn zur Suche hinzuzufügen.`,
  },
  escalation: {
    title: 'Eskalationsmatrix',
    body: `# Eskalationsmatrix

Eskaliere an den **L2 im Dienst**, wenn einer dieser Punkte zutrifft:
1. Der Alarm deutet auf einen echten Einbruch hin, der tiefer untersucht werden muss.
2. Es braucht Maßnahmen über die L1-Eindämmung hinaus (Passwort-Reset, Host-Isolierung, Malware-Entfernung).
3. Jemand außerhalb des SOC muss informiert werden (Management, Kunden, Rechtsabteilung).
4. Du verstehst den Alarm nicht vollständig. Fragen ist immer besser als raten.

Eskaliere **keinen** True Positive, der von einer Kontrolle vollständig gestoppt wurde (z. B. eine von der Firewall blockierte Verbindung) und nichts weiter erfordert. Dokumentiere ihn und schließe ihn.

## Kontaktkette
| Reihenfolge | Wer | Wann |
|---|---|---|
| 1 | L2 im Dienst | immer zuerst |
| 2 | L3 / Incident Response | L2 bei kritischem Alarm 30 Min. nicht erreichbar |
| 3 | SOC Engineer | Tool-Probleme: fehlende Logs, SIEM ausgefallen |
| 4 | SOC-Manager | nach den obigen oder bei Personalthemen |

Zum Eskalieren im SOC-Dashboard wählst du die Person im Feld **Eskalieren an** des Fallberichts.`,
  },
  reporting: {
    title: 'Einen Fallbericht schreiben',
    body: `# Einen Fallbericht schreiben

Rohlogs werden nach einigen Monaten gelöscht, Alarme bleiben erhalten. **Der Bericht ist die dauerhafte Aufzeichnung**, und ihn liest der nächste Analyst zuerst.

Beantworte die fünf W:
- **Wer**: beteiligte Benutzer und Geräte.
- **Was**: was passiert ist, Schritt für Schritt.
- **Wann**: Start- und Endzeit (Zeitstempel aus den Logs, UTC).
- **Wo**: Quelle und Ziel (IPs, Hosts, URLs).
- **Warum**: die Begründung deines Urteils. Der wichtigste Teil.

Liste auch die **Indicators of Compromise (IOCs)** auf: IPs, Domains, Hashes, Konten, sowie die **bereits ergriffenen Maßnahmen** (gesperrt, Konto deaktiviert …).

Schreibe so, dass jemand, der den Alarm nicht gesehen hat, ihn in einer Minute versteht.`,
  },
  terminal: {
    title: 'Terminal-Spickzettel',
    body: `# Terminal-Spickzettel

Server, die nicht im SIEM sind, untersuchst du per **SSH** mit normalen Linux-Befehlen. Diese brauchst du am häufigsten.

## Verbinden und navigieren
| Befehl | Was er tut |
|---|---|
| \`ssh analyst@web-01.orbitae.example\` | öffnet eine Sitzung auf einem Server |
| \`pwd\` | wo bin ich? |
| \`ls -lh\` | listet Dateien mit Größe, Besitzer und Datum |
| \`cd /var/log/nginx\` | wechselt in einen Ordner (\`cd ..\` nach oben, \`cd ~\` nach Hause) |
| \`exit\` | beendet die Sitzung |

## Dateien lesen
| Befehl | Was er tut |
|---|---|
| \`cat datei\` | zeigt die ganze Datei |
| \`head -n 20 datei\` | erste 20 Zeilen |
| \`tail -n 20 datei\` | letzte 20 Zeilen |
| \`wc -l datei\` | zählt Zeilen |

## Suchen
| Befehl | Was er tut |
|---|---|
| \`grep 203.0.113.9 datei\` | Zeilen, die den Text enthalten |
| \`grep -i union datei\` | Groß- und Kleinschreibung ignorieren |
| \`grep -c muster datei\` | nur passende Zeilen zählen |
| \`grep -v healthz datei\` | Zeilen, die **nicht** passen |

\`grep -E 'UNION|SLEEP' datei\` findet eines der beiden Muster.

## Mit Pipes kombinieren
Die Pipe \`|\` gibt die Ausgabe eines Befehls an den nächsten weiter. Das ist die klassische "Top Talker"-Zeile: erstes Feld (die IP) nehmen, sortieren, Wiederholungen zählen, nach Anzahl sortieren:

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
\`\`\`

- \`awk '{print $1, $9}'\` gibt die Felder 1 und 9 aus (getrennt durch Leerzeichen).
- \`awk -F'"' '{print $6}'\` trennt an Anführungszeichen: in einem Web-Log ist Feld 6 der User-Agent.
- \`awk '$9 == 500'\` behält nur Zeilen, deren 9. Feld 500 ist.
- \`cut -d' ' -f1\` ist ein anderer Weg zum ersten Feld.
- \`sort -u\` entfernt Duplikate, \`uniq -c\` zählt sie (nach \`sort\`).

## Systemzustand
| Befehl | Was er tut |
|---|---|
| \`ps aux\` | laufende Prozesse |
| \`ss -tunap\` | Netzwerkverbindungen und offene Ports |
| \`last\` | wer sich wann und von wo angemeldet hat |
| \`crontab -l\` | geplante Jobs des aktuellen Benutzers |
| \`sha256sum datei\` | Hash einer Datei, zum Prüfen in Threat Intel |

## Tastatur
- **Tab** vervollständigt Befehle und Dateinamen.
- **Pfeil hoch / runter** blättert durch frühere Befehle.
- **Strg+L** leert den Bildschirm, **Strg+C** bricht die Zeile ab.
- \`help\` listet alle Befehle, die dieses Terminal kennt.

> Auf Produktionsservern hast du nur Lesezugriff. Schauen, zählen, Beweise in den Bericht kopieren: niemals etwas ändern.`,
  },
}
