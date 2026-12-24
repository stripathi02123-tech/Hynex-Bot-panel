import assert from 'node:assert/strict'
import test from 'node:test'
import { api, ApiError } from '../src/lib/api.ts'

const original = globalThis.fetch

function mockFetch(fn) {
  globalThis.fetch = fn
}

test.afterEach(() => { globalThis.fetch = original })

test('GET requests explicitly accept JSON without setting a content type', async () => {
  mockFetch(async (url, options) => {
    assert.equal(url, '/api/v1/health')
    assert.equal(options.headers.Accept, 'application/json')
    assert.equal(options.headers['Content-Type'], undefined)
    return Response.json({ status: 'ok' })
  })
  assert.deepEqual(await api.health(), { status: 'ok' })
})

test('JSON requests set the content type and serialize the body', async () => {
  mockFetch(async (_url, options) => {
    assert.equal(options.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(options.body), { email: 'test@example.com', password: 'example' })
    return Response.json({ id: 'example' })
  })
  assert.deepEqual(await api.login('test@example.com', 'example'), { id: 'example' })
})

test('multipart uploads leave the browser to set the boundary', async () => {
  mockFetch(async (_url, options) => {
    assert.equal(options.headers.Accept, 'application/json')
    assert.equal(options.headers['Content-Type'], undefined)
    assert.ok(options.body instanceof FormData)
    assert.equal(options.body.get('file').name, 'bot.zip')
    return Response.json({ id: 'deploy' })
  })
  assert.deepEqual(await api.upload('bot', new File(['example'], 'bot.zip')), { id: 'deploy' })
})

test('204 responses resolve without parsing a body', async () => {
  mockFetch(async () => new Response(null, { status: 204 }))
  assert.equal(await api.logout(), undefined)
})

test('HTML fallback responses are reported instead of returning null', async () => {
  mockFetch(async () => new Response('<!doctype html>', { status: 200, headers: { 'Content-Type': 'text/html' } }))
  await assert.rejects(api.health(), (error) => error instanceof ApiError && error.code === 'invalid_response')
})

test('structured errors retain their status, code and message', async () => {
  mockFetch(async () => Response.json({ error: { code: 'database', message: 'Unavailable' } }, { status: 503 }))
  await assert.rejects(api.health(), (error) => error instanceof ApiError && error.status === 503 && error.code === 'database' && error.message === 'Unavailable')
})
