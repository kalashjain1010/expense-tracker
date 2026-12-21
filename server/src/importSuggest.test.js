import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alreadyImported, mergeImportIntoEntry } from './importSuggest.js'

test('alreadyImported matches a ref written by a previous import', () => {
  const first = mergeImportIntoEntry(null, {
    amount: 120,
    category: 'food',
    noteAppend: 'UPI Swiggy ₹120 (412345678901)',
  })
  const existing = { found: true, note: first.note, categories: first.categories }
  assert.equal(alreadyImported(existing, '412345678901'), true)
  assert.equal(alreadyImported(existing, '999999999999'), false)
})

test('alreadyImported ignores missing entries and short refs', () => {
  assert.equal(alreadyImported(null, '412345678901'), false)
  assert.equal(alreadyImported({ found: false, note: '(412345678901)' }, '412345678901'), false)
  assert.equal(alreadyImported({ found: true, note: 'tea (123)' }, '123'), false)
})
