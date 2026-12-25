const storageKey = 'hynexcloud-preview-session'
let memory: string | null | undefined

/** The fallback is only used in development, embedded previews, or on Arena's preview host. */
export function previewSessionMode() {
  if (typeof window === 'undefined') return false
  try {
    return import.meta.env?.DEV === true || window.self !== window.top || window.location.hostname.endsWith('.e2b.app')
  } catch {
    return true
  }
}

export function previewSessionToken(): string | null {
  if (!previewSessionMode()) return null
  if (memory === undefined) {
    try { memory = window.sessionStorage.getItem(storageKey) } catch { memory = null }
  }
  return memory
}

export function rememberPreviewSession(token?: string) {
  if (!previewSessionMode() || !token) return
  memory = token
  try { window.sessionStorage.setItem(storageKey, token) } catch { /* Keep the in-memory session if storage is blocked. */ }
}

export function clearPreviewSession() {
  memory = null
  try { if (typeof window !== 'undefined') window.sessionStorage.removeItem(storageKey) } catch { /* Storage may be blocked. */ }
}

export function previewSessionHeaders(): Record<string, string> {
  const token = previewSessionToken()
  return token ? { 'X-Hynexcloud-Session': token } : {}
}
