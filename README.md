# SecOps Desktop

[![CodeQL](https://github.com/ThuanyKamers/secops-desktop/actions/workflows/codeql.yml/badge.svg)](https://github.com/ThuanyKamers/secops-desktop/actions/workflows/codeql.yml) [![Deploy](https://github.com/ThuanyKamers/secops-desktop/actions/workflows/deploy.yml/badge.svg)](https://github.com/ThuanyKamers/secops-desktop/actions/workflows/deploy.yml)

**A browser-based cybersecurity training game.** Pick a Windows, macOS or Linux workstation, sign in, and work real security tasks with the same kind of tools and documentation a security team uses on the job. No arrows on screen: every mission comes with a ticket, a runbook in the internal Wiki, and a graded case report at the end.

▶ **Play it:** https://thuanykamers.github.io/secops-desktop/

Available in English, Português, Español, Deutsch and Français.

![Landing page](docs/screenshots/tour/01-landing.png)

## Mission 1: Knock knock on the VPN (SOC track)

A burst of failed VPN logins triggers a high-severity alert. As the L1 analyst on shift you:

1. Take the alert in the **SOC Dashboard** and set it to *In progress*.
2. Scope the attack in the **SIEM**: 212 failed logins from one IP, password spraying followed by a focused brute force, and **one successful login**.
3. Confirm the source in **Threat Intel** (IP reputation).
4. Follow the compromised session to the finance file server.
5. Contain: block the IP on the **Firewall** and lock the account in the **Directory**.
6. Write a **5 Ws case report**, pick the verdict and escalate to the right person.

The report is graded with specific feedback on what was missed.

| SOC Dashboard | SIEM |
|---|---|
| ![SOC dashboard](docs/screenshots/tour/06-soc-dashboard.png) | ![SIEM](docs/screenshots/tour/07-siem.png) |

| Case report | Shift review |
|---|---|
| ![Case report](docs/screenshots/tour/12-report.png) | ![Result](docs/screenshots/tour/13-result.png) |

## Mission 2: Quotes in the tracking box (SOC track)

The customer tracking portal starts throwing HTTP 500 errors. Its logs are not in the SIEM yet, so the analyst works the case on the server itself:

1. Connect to the web server over **SSH** from the **Terminal** (PowerShell on Windows, zsh on macOS, bash on Arch).
2. Read the nginx `access.log` with real command-line tools: `grep`, `awk`, `sort`, `uniq -c`, `wc`, `cut`, pipes and Tab completion.
3. Tell the noise from the attack: the top talkers are a health check and a search crawler, and one customer pasted a stray quote. The SQL injection comes from a single IP running sqlmap.
4. Work out whether it worked: `UNION SELECT` requests that return HTTP 200 and 50 KB instead of 1.9 KB mean the `customers` table was dumped.
5. Block the IP on the **Firewall**, escalate the possible data breach and write the report.

![Terminal over SSH](docs/screenshots/tour/15-terminal.png)

## Skills demonstrated

Alert triage and prioritisation · SIEM investigation and log correlation · Linux command line over SSH (grep, awk, sort, uniq) · web server log analysis and SQL injection detection · IP reputation / threat intelligence · containment (firewall block, account lock) · escalation matrix · incident reporting with the 5 Ws and IOCs.

These are based on my hands-on study notes: [TryHackMe-Studies](https://github.com/ThuanyKamers/TryHackMe-Studies). All scenarios, company names, people, IPs and domains here are fictional (IPs come from the RFC 5737 documentation ranges).

## Roadmap

The game is organised in **tracks** so it can grow beyond the SOC:

- **SOC:** phishing (true and false positives), alert queue prioritisation, data exfiltration and escalation chain, suspicious process and persistence on a server (ps, ss, crontab), file hashes checked in threat intel, CVE research.
- **Penetration testing**, **digital forensics**, **cloud security**, **GRC**: coming later.

## Secure development

The project follows a small secure SDLC, so the code is held to the same standard the game teaches:

- **SAST on every change:** [CodeQL](.github/workflows/codeql.yml) scans the TypeScript code and the GitHub Actions workflows with the `security-extended` query suite on every pull request, on every push to `main` and weekly. Findings appear in the repository's Security tab and inline on the pull request.
- **Protected `main` branch:** changes only land through pull requests, and the CodeQL checks must pass before merging. Force pushes are blocked.
- **Least-privilege CI:** each workflow job requests only the permissions it needs (`contents: read` by default; `security-events: write` only for uploading scan results; `pages: write` only for deploying).
- **Tests in the pipeline:** the deploy workflow runs the unit tests before building, so a failing test never reaches the live site.
- **Dependency updates:** [Dependabot](.github/dependabot.yml) opens weekly pull requests for npm packages and GitHub Actions, and each one goes through the same checks. Actions are pinned to a full commit SHA, so a moved tag cannot change what runs in CI.
- **Content Security Policy:** the published page only runs scripts from the site itself and only talks to this project's Supabase ([`vite.config.ts`](vite.config.ts)). GitHub Pages cannot send headers, so the policy is a `<meta>` tag added at build time. [`check-build-csp.mjs`](scripts/check-build-csp.mjs) fails CI and the deploy if the built page loses the policy, loosens `script-src`, or gains an inline script.
- **Database security tested in CI:** player data lives in Supabase (Postgres) behind Row Level Security. The browser only holds the public key, so the [policies](supabase/migrations/0001_players.sql) are the security boundary: players can read and add only their own results, cannot edit or delete them, cannot touch other profiles, and the server re-checks every score against the mission's real maximum. [`rls.test.sql`](supabase/tests/rls.test.sql) attacks those rules on every pull request (forged scores, writing as another player, anonymous writes) and fails the build if any gets through.
- **Player Chat and Forum with server-side rules:** [`0006_community.sql`](supabase/migrations/0006_community.sql) lets anyone read but only signed-in players post, as themselves, into fixed rooms and categories. Length limits, per-player rate limits (chat floods, thread spam), bans and locked threads are enforced by Postgres triggers and RLS, not by the browser. Players can edit and delete only their own posts; moderators can delete any post, pin or lock threads and ban accounts. Posts are rendered as plain text, so typed HTML never runs. [`rls_community.test.sql`](supabase/tests/rls_community.test.sql) tries each abuse case in CI.
- **Database uptime check:** a [scheduled workflow](.github/workflows/supabase-keepalive.yml) reads public data from Supabase every 6 hours, with no permissions and only the public key. It keeps the free project active and fails if the database stops answering.
- **Hardening from a self-audit:** [`0008_hardening.sql`](supabase/migrations/0008_hardening.sql) stops players from back-dating results, caps API floods of attempts, blocks names that impersonate the staff, freezes banned players' profiles and locked threads. [`rls_hardening.test.sql`](supabase/tests/rls_hardening.test.sql) checks each rule.
- **Attacker-style review:** [`0009_attacker_review.sql`](supabase/migrations/0009_attacker_review.sql) closes what a second pass found by attacking the live rules: invisible and right-to-left characters that hid or reversed names and posts, look-alike staff names (Cyrillic, accents, full-width), badges added through the API without playing, rate limits that 20 parallel requests could slip past, unlimited live chat edits, and extra files in the photo bucket. [`rls_attacker.test.sql`](supabase/tests/rls_attacker.test.sql) and [`race.test.sh`](supabase/tests/race.test.sh) replay each attack in CI.
- **Known limit:** missions are graded in the browser (the site is static), so a player who calls the API directly can submit a perfect score. The server caps it at the mission's real maximum, so the ranking can be tied but never exceeded.
- **Vulnerability reporting:** [`SECURITY.md`](SECURITY.md) explains how to report a problem privately, what is in scope and the rules for testing.
- **Privacy by design:** profiles hold only a username and display name (no email in public tables), and players can delete their account and all its data from the Profile app.

## How it works

- **Stack:** React + TypeScript + Vite, Zustand for state (progress saved in the browser), i18next for translations. Static site deployed to GitHub Pages by GitHub Actions.
- **Missions are data.** Each mission lives in `src/content/missions/<id>/` and declares its alerts, logs, threat intel records, Wiki pages, report fields and grading rules. The desktop and apps are generic and render whatever the active mission provides.
- **SIEM engine:** a small in-memory query language (`field=value`, `AND`/`OR`/`NOT`, wildcards, numeric comparisons, free text, time range) in `src/engine/query.ts`.
- **Terminal:** a small read-only shell in `src/engine/shell.ts` over each mission's fake server: files with Unix permissions, pipes, `&&`, redirection into `~`, globs, Tab completion, and about 30 commands (`grep`, `awk`, `sort`, `uniq`, `cut`, `ps`, `ss`, `last`, `sha256sum`...).
- **Accessibility:** the alert queue, Directory and SIEM results work with the keyboard (Tab, then Enter or Space) through `src/apps/a11y.ts`, every form field has a label, and focus is always visible.
- **Chat and Forum:** `src/core/community.ts` talks to Supabase; the chat updates live over Supabase Realtime.
- **Progression:** XP, levels and badges are computed from mission attempts in `src/core/progress.ts`; only the best attempt per mission gives XP, so replays can't farm points. Signed-in players sync attempts to Supabase and appear in the global ranking.
- **Tests:** Vitest covers the SIEM query engine, the Terminal shell, each mission's logs and grading, XP and badge progression, the Chat and Forum helpers, the Wiki Markdown renderer (no `javascript:` links, raw HTML stays escaped), the Firewall's address checks, keyboard access to clickable rows, and checks that every language has the same translation keys (and that no `t('...')` key is missing). Lint runs with oxlint with zero warnings.

```bash
npm install
npm run dev      # local dev server
npm test         # unit tests
npm run lint     # oxlint
npm run build    # production build in dist/
```

### Adding a mission

1. Create `src/content/missions/<track>-<nn>-<name>/` with `mission.ts` and `locales/{en,pt,es,de,fr}.ts`.
2. Register it in `src/content/index.ts` and its namespace in `src/i18n/index.ts`.
3. Add it to the database catalogue with a new migration in `supabase/migrations/` (id, track, difficulty, max score, XP).
4. Add a test for its grading.

---

Built by [Thuany Kamers](https://github.com/ThuanyKamers).
