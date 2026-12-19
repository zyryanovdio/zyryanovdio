import { DatabaseSync } from 'node:sqlite'

type Lead = Readonly<{ project: string; topic: string }>
type Receipt = { status: 201 | 200; id: number } | { status: 409 }

export function createInbox(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY,
    project TEXT NOT NULL,
    request_key TEXT NOT NULL,
    topic TEXT NOT NULL,
    UNIQUE (project, request_key)
  ) STRICT`)

  const insert = db.prepare(`
    INSERT INTO leads (project, request_key, topic) VALUES (?, ?, ?)
    ON CONFLICT (project, request_key) DO NOTHING RETURNING id
  `)
  const find = db.prepare('SELECT id, topic FROM leads WHERE project = ? AND request_key = ?')

  return function submit(key: string, lead: Lead): Receipt {
    if (![key, lead.project, lead.topic].every(value => value.trim().length > 0)) {
      throw new TypeError('Expected a non-empty key, project and topic')
    }

    // The unique constraint decides which writer created the immutable receipt.
    const row = insert.get(lead.project, key, lead.topic)
    if (row) return { status: 201, id: Number(row.id) }

    const previous = find.get(lead.project, key)
    if (!previous) throw new Error('Missing receipt after a conflicting insert')
    if (previous.topic !== lead.topic) return { status: 409 }
    return { status: 200, id: Number(previous.id) }
  }
}
