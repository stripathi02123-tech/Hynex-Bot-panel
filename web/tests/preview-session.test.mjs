import assert from 'node:assert/strict'
import test from 'node:test'
import { api } from '../src/lib/api.ts'
import { clearPreviewSession, previewSessionMode, previewSessionToken } from '../src/lib/preview-session.ts'

const originalFetch = globalThis.fetch
const originalWindow = globalThis.window

function browser({ embedded = true, host = 'preview.example', blocked = false } = {}) {
  const values = new Map()
  const w = { location: { hostname: host }, sessionStorage: {
    getItem: (key) => { if (blocked) throw new Error('blocked'); return values.get(key) ?? null },
    setItem: (key, value) => { if (blocked) throw new Error('blocked'); values.set(key, value) },
    removeItem: (key) => { if (blocked) throw new Error('blocked'); values.delete(key) },
  } }
  w.self = w
  w.top = embedded ? {} : w
  globalThis.window = w
  return values
}

test.afterEach(() => {
  clearPreviewSession()
  globalThis.fetch = originalFetch
  if (originalWindow === undefined) delete globalThis.window
  else globalThis.window = originalWindow
})

test('embedded login requests and stores a fallback token without exposing it as user data', async () => {
  const values = browser()
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/auth/login')) {
      assert.equal(options.headers['X-Hynexcloud-Session-Mode'], 'embedded')
      return Response.json({ id: 'user', sessionToken: 'preview-token' })
    }
    assert.equal(options.headers['X-Hynexcloud-Session'], 'preview-token')
    return Response.json({ bots: 0 })
  }
  assert.deepEqual(await api.login('admin@example.com', 'password'), { id: 'user' })
  assert.equal(values.get('hynexcloud-preview-session'), 'preview-token')
  assert.deepEqual(await api.overview(), { bots: 0 })
})

test('the Arena preview hostname is recognized even when opened in a top-level tab', () => {
  browser({ embedded: false, host: '5173-example.e2b.app' })
  assert.equal(previewSessionMode(), true)
})

test('standalone hosts do not request or store a fallback token', async () => {
  const values = browser({ embedded: false, host: 'panel.example.com' })
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.headers['X-Hynexcloud-Session-Mode'], undefined)
    return Response.json({ id: 'user', sessionToken: 'ignored' })
  }
  assert.deepEqual(await api.login('admin@example.com', 'password'), { id: 'user' })
  assert.equal(values.size, 0)
  assert.equal(previewSessionToken(), null)
})

test('blocked storage still keeps the fallback token in memory', async () => {
  browser({ blocked: true })
  globalThis.fetch = async (_url, options) => {
    if (options.headers['X-Hynexcloud-Session-Mode']) return Response.json({ id: 'user', sessionToken: 'memory-token' })
    assert.equal(options.headers['X-Hynexcloud-Session'], 'memory-token')
    return Response.json({})
  }
  await api.login('admin@example.com', 'password')
  assert.equal(previewSessionToken(), 'memory-token')
  await api.overview()
})

test('logout and an invalid session clear the fallback token', async () => {
  const values = browser()
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/auth/login')) return Response.json({ id: 'user', sessionToken: 'token' })
    if (url.endsWith('/auth/logout')) {
      assert.equal(options.headers['X-Hynexcloud-Session'], 'token')
      return new Response(null, { status: 204 })
    }
    return Response.json({ error: { code: 'unauthorized', message: 'Sign in to continue.' } }, { status: 401 })
  }
  await api.login('admin@example.com', 'password')
  await api.logout()
  assert.equal(values.size, 0)
  assert.equal(previewSessionToken(), null)
  await api.login('admin@example.com', 'password')
  await assert.rejects(api.me())
  assert.equal(previewSessionToken(), null)
})
