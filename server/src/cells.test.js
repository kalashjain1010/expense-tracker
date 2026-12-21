import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_AMOUNT, MAX_TEXT, parseAmount, textCell } from './cells.js'

test('parseAmount accepts blanks, numbers and formatted rupees', () => {
  assert.equal(parseAmount(''), 0)
  assert.equal(parseAmount(null), 0)
  assert.equal(parseAmount(250), 250)
  assert.equal(parseAmount('₹1,250.50'), 1250.5)
  assert.equal(parseAmount('12.345'), 12.35)
})

test('parseAmount rejects negative, huge and non-numeric values', () => {
  assert.throws(() => parseAmount(-1), /between 0/)
  assert.throws(() => parseAmount(MAX_AMOUNT + 1), /between 0/)
  assert.throws(() => parseAmount('abc', 'Food'), /^Error: Food must be/)
  assert.throws(() => parseAmount(Infinity), /between 0/)
})

test('textCell neutralises formula prefixes', () => {
  assert.equal(textCell('=IMPORTXML("https://x.example","//a")'), `'=IMPORTXML("https://x.example","//a")`)
  assert.equal(textCell('+91 98765'), `'+91 98765`)
  assert.equal(textCell('-500 refund'), `'-500 refund`)
  assert.equal(textCell('@here'), `'@here`)
  assert.equal(textCell('Zomato – 250'), 'Zomato – 250')
})

test('textCell trims, flattens newlines and caps length', () => {
  assert.equal(textCell('  lunch\n+ metro  '), 'lunch + metro')
  assert.equal(textCell(null), '')
  assert.equal(textCell('x'.repeat(MAX_TEXT + 50)).length, MAX_TEXT)
})
