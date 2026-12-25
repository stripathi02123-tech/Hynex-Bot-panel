type Headers = Record<string, string | string[] | undefined>

const sessionCookies = new Set(['hynexcloud_session', 'mechon_session'])

function header(value: string | string[] | undefined) {
  const first = Array.isArray(value) ? value[0] : value
  return first?.split(',')[0]?.trim()
}

function url(value?: string) {
  if (!value) return
  try { return new URL(value) } catch { return }
}

function hostname(value?: string) {
  if (!value) return
  return url(value.includes('://') ? value : `http://${value}`)?.hostname.toLowerCase().replace(/\.$/, '')
}

function isPreview(host?: string) {
  return !!host?.toLowerCase().replace(/\.$/, '').endsWith('.e2b.app')
}

/** The dev panel accepts localhost; only rewrite origins that match this request or the preview. */
export function panelOrigin(headers: Headers): string | undefined {
  const origin = url(header(headers.origin))
  if (!origin) return
  const host = header(headers.host)
  const forwarded = header(headers['x-forwarded-host'])
  const sameHost = origin.host === host || (forwarded && origin.host === forwarded)
  const preview = isPreview(origin.hostname) && header(headers['sec-fetch-site']) === 'same-origin'
  if (sameHost || preview) return 'http://localhost:5173'
}

/** Arena embeds HTTPS previews under a different top-level site. Partitioned cookies work there. */
export function previewSessionCookies(headers: Headers, cookies?: string | string[]): string[] | undefined {
  if (cookies === undefined) return
  const values = Array.isArray(cookies) ? cookies : [cookies]
  const origin = url(header(headers.origin))
  const host = header(headers.host)
  const forwarded = header(headers['x-forwarded-host'])
  const preview = [hostname(host), hostname(forwarded)].some(isPreview) ||
    (isPreview(origin?.hostname) && (origin?.host === host || origin?.host === forwarded || header(headers['sec-fetch-site']) === 'same-origin'))
  const proto = header(headers['x-forwarded-proto'])?.toLowerCase()
  if (!preview || origin?.protocol === 'http:' || proto === 'http') return values

  return values.map((cookie) => {
    const [name, ...attributes] = cookie.split(';')
    if (!sessionCookies.has(name.trim().split('=')[0])) return cookie
    const kept = attributes.map((a) => a.trim()).filter((a) => a && !/^(samesite|secure|partitioned)(?:=|$)/i.test(a))
    return [name.trim(), ...kept, 'SameSite=None', 'Secure', 'Partitioned'].join('; ')
  })
}
