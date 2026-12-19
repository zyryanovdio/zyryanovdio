import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFile } from 'node:fs/promises'
import { createInbox } from './leads.ts'
import '../docs/wasm_exec.js'

declare const Go: new () => {
  importObject: WebAssembly.Imports
  run(instance: WebAssembly.Instance): Promise<void>
}
declare const submitLead: (key: string, project: string, topic: string) => {
  status: number
  id?: number
}

test('the browser binary and SQLite agree on valid requests, including retries', async t => {
  const go = new Go()
  const wasm = await readFile(new URL('../docs/inbox.wasm', import.meta.url))
  const { instance } = await WebAssembly.instantiate(wasm, go.importObject)
  void go.run(instance)

  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  const submit = createInbox(db)
  assert.deepEqual(submitLead(' ', 'shop', 'order'), { status: 400 })
  for (const [key, project, topic] of [
    ['A', 'shop', 'заказ'],
    ['A', 'shop', 'заказ'],
    ['A', 'shop', 'доставка'],
    ['A', 'shop', 'заказ'],
    ['B', 'shop', 'заказ'],
    ['A', 'other', 'заказ'],
  ]) {
    assert.deepEqual(submitLead(key, project, topic), submit(key, { project, topic }))
  }
})
