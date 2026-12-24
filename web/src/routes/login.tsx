import { ArrowRight, Bot, Cloud, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react'
import { motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { type FormEvent, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { SlatField } from '@/components/backdrop/slat-field'
import { Logo } from '@/components/brand/logo'
import { Reveal } from '@/components/motion/reveal'
import { ThemeToggle } from '@/components/shell/theme-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useQuery } from '@tanstack/react-query'
import { ApiError, api } from '@/lib/api'
import { useLogin, useMe } from '@/lib/auth'
import { BRAND_HOME, BRAND_NAME, displayBrand } from '@/lib/brand'
import { safeNext } from '@/lib/paths'

export function LoginPage() {
  const me = useMe()
  const site = useQuery({ queryKey: ['public-settings'], queryFn: api.publicSettings, staleTime: 5 * 60_000 })
  const brand = displayBrand(site.data?.brandName)
  const login = useLogin()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const shake = useAnimationControls()
  const reduce = useReducedMotion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [reveal, setReveal] = useState(false)
  const [capsLock, setCapsLock] = useState(false)

  if (me.data) return <Navigate to={next} replace />

  const error = login.error instanceof ApiError ? login.error : login.error ? new ApiError(0, 'unknown', 'Something went wrong.') : null

  function submit(e: FormEvent) {
    e.preventDefault()
    login.mutate(
      { email, password },
      {
        onSuccess: () => navigate(next, { replace: true }),
        onError: () => {
          if (!reduce) shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.42 } })
        },
      },
    )
  }

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-50 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground focus:not-sr-only">Skip to content</a>
      <div className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_75%_65%_at_28%_55%,black_15%,transparent_85%)]">
        <SlatField />
      </div>

      <header className="relative flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Logo name={brand} />
        <ThemeToggle />
      </header>

      <main id="main-content" tabIndex={-1} className="relative mx-auto grid w-full max-w-[1180px] flex-1 items-center gap-12 px-5 pb-12 pt-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-20 lg:px-12 lg:pb-16 lg:pt-0">
        <section className="hidden lg:block" aria-label="About Hynexcloud Bot Panel">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/35 bg-brand-soft px-3 py-1.5 text-[12px] font-semibold tracking-[0.08em] text-brand-text uppercase"><Cloud className="size-4" aria-hidden /> Built for always-on bots</p>
          <h2 className="max-w-[10ch] text-display text-[clamp(2.8rem,3.8vw,4.5rem)] leading-[1.04]">Give your bots <span className="text-brand-text">room to run.</span></h2>
          <p className="mt-6 max-w-[36ch] text-[17px] leading-relaxed text-muted-foreground">Deploy, monitor and manage Discord bots from one self-hosted workspace. Your infrastructure, your rules.</p>
          <div className="mt-10 flex flex-wrap gap-3 text-[13px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-brand-text" aria-hidden /> Isolated by default</span>
            <span className="inline-flex items-center gap-2"><Bot className="size-4 text-brand-text" aria-hidden /> Made for Discord</span>
          </div>
        </section>
        <Reveal y={18} className="mx-auto w-full max-w-[440px] lg:mx-0">
          <motion.div animate={shake} className="glass rounded-[28px] border border-border px-6 py-8 sm:px-9 sm:py-10">
            <p className="mb-3 text-[12px] font-semibold tracking-[0.12em] text-brand-text uppercase">{brand === BRAND_NAME ? 'Your control center' : brand}</p>
            <h1 className="text-display text-[clamp(2.25rem,2rem+1.2vw,2.8rem)] leading-tight">Welcome back.</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">Sign in to {brand} to run your bots.</p>

            <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[13.5px] font-semibold">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={error?.code === 'bad_credentials' || undefined}
                  aria-describedby={error?.code === 'bad_credentials' ? 'login-error' : undefined}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <Label htmlFor="password" className="text-[13.5px] font-semibold">
                    Password
                  </Label>
                  {capsLock && <span className="text-[12.5px] font-medium text-orange-text">Caps Lock is on</span>}
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={reveal ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
                    className="pr-11"
                    aria-invalid={error?.code === 'bad_credentials' || undefined}
                    aria-describedby={error?.code === 'bad_credentials' ? 'login-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setReveal((r) => !r)}
                    aria-label={reveal ? 'Hide password' : 'Show password'}
                    aria-pressed={reveal}
                    className="absolute top-1/2 right-0.5 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
                  >
                    {reveal ? <EyeOff className="size-[17px]" /> : <Eye className="size-[17px]" />}
                  </button>
                </div>
              </div>

              <div aria-live="polite" aria-atomic="true" className="min-h-0">
                {error && (
                  <motion.p
                    id="login-error"
                    role="alert"
                    initial={reduce ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="rounded-[12px] bg-danger-soft px-3.5 py-2.5 text-[14px] font-medium text-danger"
                  >
                    {error.message}
                  </motion.p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={login.isPending || !email || !password}>
                {login.isPending ? (
                  <>
                    <Loader2 className="animate-spin" /> Signing in
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight strokeWidth={2.25} />
                  </>
                )}
              </Button>
            </form>
          </motion.div>
          <p className="mt-6 text-center text-[13px] text-faint-foreground">
            Forgot your password?{' '}
            {site.data?.supportUrl ? (
              <a href={site.data.supportUrl} target="_blank" rel="noreferrer" className="font-semibold text-muted-foreground hover:text-foreground">
                Contact support
              </a>
            ) : (
              "Ask your host's admin to reset it."
            )}
          </p>
        </Reveal>
      </main>

      <footer className="relative px-5 pb-6 text-center text-[12.5px] text-faint-foreground">
        Powered by{' '}
        <a href={BRAND_HOME} target="_blank" rel="noreferrer" className="font-semibold text-muted-foreground hover:text-brand-text focus-visible:text-brand-text">
          Hynexcloud Bot Panel
        </a>
      </footer>
    </div>
  )
}
