// Characters the database refuses in names and posts (supabase/migrations/0009_attacker_review.sql,
// has_hidden_chars): controls, zero-width characters (the emoji joiner U+200D is allowed),
// direction marks and overrides, word joiners and the byte-order mark. They can hide text
// or flip it ("‮ynauht" shows as "thuany"), so the app removes them before sending.
// oxlint-disable-next-line no-control-regex -- matching control characters is the point
const HIDDEN = /[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F­؜᠎​‌‎‏‪-‮⁠-⁤⁦-⁩﻿]/g

export function stripHidden(text: string): string {
  return text.replace(HIDDEN, '')
}
