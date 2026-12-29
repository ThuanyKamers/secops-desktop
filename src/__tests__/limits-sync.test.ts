// The browser checks lengths and formats before sending, but the database is the real boundary.
// If one side changes without the other, players get confusing errors (or the UI allows less than
// the server). These tests read the SQL migrations and fail when the two drift apart.
import { describe, expect, it } from 'vitest'
import { LIMITS } from '../core/community'
import { DISPLAY_NAME_MAX, RATING_COMMENT_MAX, USERNAME_RE } from '../core/cloud'

const files = import.meta.glob('../../supabase/migrations/*.sql', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const sql = Object.keys(files).sort().map((f) => files[f]).join('\n')

/** The `check (...)` of a column declared as `<column> text ...` in a given table. */
function columnCheck(table: string, column: string): string {
  const create = new RegExp(`create table (?:if not exists )?public\\.${table}\\s*\\(([\\s\\S]*?)\\n\\);`, 'i').exec(sql)
  expect(create, `table ${table} not found`).not.toBeNull()
  const line = create![1].split('\n').find((l) => new RegExp(`^\\s*${column}\\s+text\\b`, 'i').test(l))
  expect(line, `column ${table}.${column} not found`).toBeDefined()
  return line!
}

describe('browser limits match the database rules', () => {
  it('username format', () => {
    expect(columnCheck('profiles', 'username')).toContain(`'${USERNAME_RE.source}'`)
  })

  it('display name length', () => {
    expect(columnCheck('profiles', 'display_name')).toContain(`char_length(display_name) between 1 and ${DISPLAY_NAME_MAX}`)
  })

  it('chat message length', () => {
    expect(columnCheck('chat_messages', 'body')).toContain(`char_length(body) <= ${LIMITS.chat}`)
  })

  it('forum title, thread and reply length', () => {
    const title = columnCheck('forum_threads', 'title')
    expect(title).toContain(`char_length(title) <= ${LIMITS.title}`)
    expect(title).toContain(`>= ${LIMITS.titleMin}`)
    expect(columnCheck('forum_threads', 'body')).toContain(`char_length(body) <= ${LIMITS.post}`)
    expect(columnCheck('forum_replies', 'body')).toContain(`char_length(body) <= ${LIMITS.post}`)
  })

  it('rating comment length', () => {
    expect(columnCheck('ratings', 'comment')).toContain(`char_length(comment) <= ${RATING_COMMENT_MAX}`)
  })
})
