import assert from 'node:assert/strict'
import test from 'node:test'
import { panelOrigin, previewSessionCookies } from '../preview-proxy.ts'

const host = '5173-example.e2b.app'
const cookie = 'hynexcloud_session=token; Path=/; Expires=Wed, 21 Oct 2030 07:28:00 GMT; HttpOnly; SameSite=Lax'
const partitioned = 'hynexcloud_session=token; Path=/; Expires=Wed, 21 Oct 2030 07:28:00 GMT; HttpOnly; SameSite=None; Secure; Partitioned'

test('HTTPS preview session cookies are partitioned for embedded browsers', () => {
  assert.deepEqual(previewSessionCookies({ host, origin: `https://${host}` }, cookie), [partitioned])
})

test('preview cookies are also partitioned when only forwarded headers are present', () => {
  assert.deepEqual(previewSessionCookies({ host: 'localhost:5173', 'x-forwarded-host': `${host}, internal.example`, 'x-forwarded-proto': 'https, http' }, [cookie]), [partitioned])
})

test('local and non-preview cookies stay unchanged', () => {
  assert.deepEqual(previewSessionCookies({ host: 'localhost:5173', origin: 'http://localhost:5173' }, cookie), [cookie])
  assert.deepEqual(previewSessionCookies({ host: 'panel.example.com', origin: 'https://panel.example.com' }, cookie), [cookie])
  assert.deepEqual(previewSessionCookies({ host: 'localhost:5173', origin: `https://${host}`, 'sec-fetch-site': 'cross-site' }, cookie), [cookie])
})

test('explicit HTTP previews do not receive Secure cookies', () => {
  assert.deepEqual(previewSessionCookies({ host, origin: `http://${host}` }, cookie), [cookie])
  assert.deepEqual(previewSessionCookies({ host, 'x-forwarded-proto': 'http' }, cookie), [cookie])
})

test('legacy session cookies and logout deletion are rewritten but unrelated cookies are not', () => {
  const legacy = 'mechon_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax'
  const unrelated = 'preference=dark; Path=/; SameSite=Lax'
  assert.deepEqual(previewSessionCookies({ host }, [legacy, unrelated]), ['mechon_session=; Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure; Partitioned', unrelated])
})

test('cookie rewriting is idempotent and preserves an absent header', () => {
  assert.deepEqual(previewSessionCookies({ host }, partitioned), [partitioned])
  assert.equal(previewSessionCookies({ host }), undefined)
})

test('origin rewriting accepts matching hosts and same-origin preview requests, including ports', () => {
  assert.equal(panelOrigin({ origin: 'https://panel.example.com', host: 'panel.example.com' }), 'http://localhost:5173')
  assert.equal(panelOrigin({ origin: `https://${host}:5443`, 'x-forwarded-host': `${host}:5443, internal` }), 'http://localhost:5173')
  assert.equal(panelOrigin({ origin: `https://${host}:5443`, host: 'localhost:5173', 'sec-fetch-site': 'same-origin' }), 'http://localhost:5173')
})

test('foreign, invalid and cross-site origins are not rewritten', () => {
  assert.equal(panelOrigin({ origin: 'https://evil.example', host }), undefined)
  assert.equal(panelOrigin({ origin: `https://${host}`, host: 'localhost:5173', 'sec-fetch-site': 'cross-site' }), undefined)
  assert.equal(panelOrigin({ origin: 'null', host }), undefined)
  assert.equal(panelOrigin({ host }), undefined)
})
