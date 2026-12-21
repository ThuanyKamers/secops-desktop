# Security policy

SecOps Desktop is a training game, but it has real players, real accounts and a real database, so security reports are welcome and taken seriously.

## Supported versions

Only the live site built from the `main` branch is supported. Fixes are not back-ported to older commits.

## Reporting a vulnerability

Please report privately, not in a public issue, chat or forum post:

1. Open the repository's **Security** tab.
2. Click **Report a vulnerability** and describe the problem.

Useful details: what you did, what you expected, what happened instead, the browser and operating system, and whether a player account was needed. A short proof of concept helps, but please do not attach real players' data.

You can expect a first answer within 7 days. When a fix ships, the report is credited in the pull request unless you ask to stay anonymous.

## Scope

In scope:

- The published site and its code in this repository.
- The Row Level Security rules, triggers and storage policies in [`supabase/migrations`](supabase/migrations).
- The GitHub Actions workflows in [`.github/workflows`](.github/workflows).

Out of scope:

- The fictional company, logs, IP addresses and "attacks" inside the missions. They are made up on purpose (documentation IP ranges from RFC 5737, the `orbitae.example` domain).
- Submitting a perfect mission score through the API. This is a known, accepted limit: missions are graded in the browser, and the server caps every score at the mission's real maximum (see [Secure development](README.md#secure-development)).
- Missing headers that GitHub Pages cannot send, such as `frame-ancestors`.
- Denial of service, spam or social engineering against the maintainer or players.

## Rules for testing

- Use only your own test accounts. Do not read, change or delete other players' data.
- Do not run automated scanners that flood the site, the chat or the forum.
- Stop and report as soon as you can show the problem.

Testing in good faith within these rules will not lead to any complaint from the maintainer.

## What already protects the project

See [Secure development](README.md#secure-development) in the README: CodeQL on every change, a protected `main` branch, SHA-pinned Actions, Dependabot, a Content Security Policy and database security tests that run in CI.
