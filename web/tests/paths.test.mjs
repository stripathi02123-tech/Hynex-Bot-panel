import assert from 'node:assert/strict'
import test from 'node:test'
import { safeNext } from '../src/lib/paths.ts'

for (const [input, expected] of [
  [null, '/'], ['', '/'], ['/bots', '/bots'], ['/bots/123?tab=deploys#logs', '/bots/123?tab=deploys#logs'],
  ['/login', '/'], ['/LOGIN', '/'], ['/login?next=/bots', '/'], ['/api/v1/me', '/'], ['/agent/v1/connect', '/'],
  ['//evil.example', '/'], ['/\\evil.example', '/'], ['/%2f%2fevil.example', '/'], ['/%5cevil.example', '/'],
  ['/%0a/evil', '/'], ['https://evil.example', '/'], ['/bad%zz', '/'],
]) {
  test(`safeNext(${JSON.stringify(input)})`, () => assert.equal(safeNext(input), expected))
}
