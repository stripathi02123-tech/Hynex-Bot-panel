/** Only same-origin application paths can be followed after sign-in. */
export function safeNext(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\') || [...raw].some((c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127)) return '/'
  try {
    const decoded = decodeURIComponent(raw)
    if (decoded.startsWith('//') || decoded.includes('\\') || [...decoded].some((c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127)) return '/'
    const url = new URL(raw, 'https://hynexcloud.invalid')
    const path = url.pathname.toLowerCase()
    if (url.origin !== 'https://hynexcloud.invalid' || path === '/login' || path === '/login/' || /^\/(?:api|agent)(?:\/|$)/.test(path)) return '/'
    return url.pathname + url.search + url.hash
  } catch {
    return '/'
  }
}
