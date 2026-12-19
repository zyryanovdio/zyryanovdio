import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { createInbox } from './leads.ts'

const lead = { project: 'demo', topic: 'quote' }

test('a lost response can be replayed without inserting another lead', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const submit = createInbox(db)
  assert.deepEqual(submit('A', lead), { status: 201, id: 1 })
  assert.deepEqual(submit('A', lead), { status: 200, id: 1 })
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get()?.n, 1)
})

test('reusing a key for a different payload preserves the original receipt', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const submit = createInbox(db)
  submit('A', lead)
  assert.deepEqual(submit('A', { ...lead, topic: 'other' }), { status: 409 })
  assert.deepEqual(submit('A', lead), { status: 200, id: 1 })
})

test('keys are scoped to a project, and distinct requests may have equal content', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const submit = createInbox(db)
  submit('A', lead)
  assert.deepEqual(submit('A', { ...lead, project: 'second' }), { status: 201, id: 2 })
  assert.deepEqual(submit('B', lead), { status: 201, id: 3 })
})

test('invalid input leaves no trace', t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const submit = createInbox(db)
  assert.throws(() => submit(' ', lead), TypeError)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get()?.n, 0)
})
