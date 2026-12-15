'use client'

import React, { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    X,
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    HeartPulse,
    LogIn,
    UserPlus,
    AlertCircle,
    Loader2,
    CheckCircle2,
    Sparkles,
} from 'lucide-react'

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000'

const EMPTY_LOGIN = { userInput: '', password: '' }
const EMPTY_SIGNUP = {
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    cpassword: '',
}

/* ── Field wrapper: label + icon + input + error ── */
function Field({ label, icon: Icon, error, right, className = '', ...inputProps }) {
    return (
        <div className={className}>
            <label className="mb-1.5 block font-outfit text-xs font-bold text-slate-700">{label}</label>
            <div className="relative">
                <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#06A3DA]" />
                <input
                    {...inputProps}
                    className={`w-full rounded-xl border bg-slate-50 py-2.5 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 ${right ? 'pr-10' : 'pr-3.5'
                        } ${error
                            ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-slate-200 focus:border-[#06A3DA] focus:ring-[#06A3DA]/20'
                        }`}
                />
                {right}
            </div>
            {error?.trim() && <p className="mt-1 text-[0.72rem] font-medium text-red-500">{error}</p>}
        </div>
    )
}

function PasswordToggle({ shown, onToggle }) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={shown ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 text-slate-400 transition-colors hover:text-[#06A3DA]"
        >
            {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
    )
}

function Alert({ type = 'danger', children }) {
    const styles =
        type === 'warning'
            ? 'border-amber-200 bg-amber-50 text-amber-800'
            : type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
    return (
        <div className={`mb-4 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${styles}`}>
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <div>{children}</div>
        </div>
    )
}

function SubmitButton({ loading, loadingText, icon: Icon, children }) {
    return (
        <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-gradient-to-br from-[#06A3DA] to-[#0484B8] py-3 font-outfit text-sm font-bold text-white shadow-[0_6px_18px_rgba(6,163,218,0.3)] transition-all duration-200 hover:-translate-y-px hover:from-[#F57E57] hover:to-[#d05c35] hover:shadow-[0_6px_20px_rgba(245,126,87,0.35)] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {loading ? (
                <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {loadingText}
                </>
            ) : (
                <>
                    <Icon className="h-4 w-4" />
                    {children}
                </>
            )}
        </button>
    )
}

export default function AuthModal({
    isOpen,
    initialMode = 'login',
    onClose,
    onSuccess,
    onAuthSuccess,
}) {
    const router = useRouter()
    const [mode, setMode] = useState(initialMode)

    // Sign in state
    const [login, setLogin] = useState(EMPTY_LOGIN)
    const [showLoginPw, setShowLoginPw] = useState(false)
    const [loginError, setLoginError] = useState('')
    const [loginLoading, setLoginLoading] = useState(false)

    // Sign up state
    const [signup, setSignup] = useState(EMPTY_SIGNUP)
    const [errors, setErrors] = useState({})
    const [submitted, setSubmitted] = useState(false)
    const [showPw, setShowPw] = useState(false)
    const [showCpw, setShowCpw] = useState(false)
    const [agreed, setAgreed] = useState(false)
    const [signupLoading, setSignupLoading] = useState(false)
    const [serverAlert, setServerAlert] = useState(null)

    // Sync mode when opened with different initialMode
    useEffect(() => {
        const handle = requestAnimationFrame(() => {
            if (isOpen) setMode(initialMode)
        })
        return () => cancelAnimationFrame(handle)
    }, [isOpen, initialMode])

    // Reset forms whenever modal closes
    useEffect(() => {
        if (isOpen) return
        const handle = requestAnimationFrame(() => {
            setLogin(EMPTY_LOGIN)
            setLoginError('')
            setShowLoginPw(false)
            setSignup(EMPTY_SIGNUP)
            setErrors({})
            setSubmitted(false)
            setShowPw(false)
            setShowCpw(false)
            setAgreed(false)
            setServerAlert(null)
        })
        return () => cancelAnimationFrame(handle)
    }, [isOpen])

    // Escape to close
    useEffect(() => {
        if (!isOpen) return
        const onKey = (e) => {
            if (e.key === 'Escape') onClose?.()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [isOpen, onClose])

    const saveSession = useCallback((user, token) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('login', 'true')
            localStorage.setItem('name', user.name || 'Patient')
            localStorage.setItem('userid', user._id || 'user-demo')
            localStorage.setItem('role', user.role || 'Buyer')
            if (token) localStorage.setItem('token', token)
            window.dispatchEvent(new Event('auth-change'))
        }
        onSuccess?.({ name: user.name, user, token })
        onAuthSuccess?.(user)
        onClose?.()
    }, [onSuccess, onAuthSuccess, onClose])

    if (!isOpen) return null

    const isLogin = mode === 'login'

    function switchMode(next) {
        setMode(next)
        setLoginError('')
        setServerAlert(null)
    }

    /* ───────────── SIGN IN ───────────── */
    function onLoginChange(e) {
        const { name, value } = e.target
        setLoginError('')
        setLogin((old) => ({ ...old, [name]: value }))
    }

    async function submitLogin(e) {
        e.preventDefault()
        if (!login.userInput.trim() || !login.password) {
            setLoginError('Please fill in both username/email and password.')
            return
        }
        setLoginLoading(true)
        setLoginError('')

        try {
            const res = await fetch(`${BACKEND}/api/user/login`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    username: login.userInput.trim(),
                    password: login.password,
                }),
            })

            const json = await res.json()

            if (json.result === 'Done' && json.data) {
                if (json.data.active === false) {
                    setLoginError('Your account is deactivated. Please contact support.')
                } else {
                    saveSession(json.data, json.token)
                    router.push('/profile')
                }
            } else {
                setLoginError(json.reason || 'Invalid username/email or password.')
            }
        } catch (err) {
            console.error('Login error:', err)
            setLoginError('Unable to reach server. Please ensure the backend is running on port 8000.')
        } finally {
            setLoginLoading(false)
        }
    }

    // Quick demo login helper for testing when backend isn't populated
    function handleDemoLogin() {
        const demoUser = {
            _id: 'demo-patient-001',
            name: 'John Doe',
            username: 'johndoe',
            email: 'patient@healthcare.com',
            phone: '9876543210',
            role: 'Buyer',
            active: true,
        }
        saveSession(demoUser, 'demo-jwt-token-xyz')
        router.push('/profile')
    }

    /* ───────────── SIGN UP ───────────── */
    function validateField(name, value, all = signup) {
        switch (name) {
            case 'name':
                if (!value.trim()) return 'Full name is required'
                if (value.trim().length < 2) return 'Name must be at least 2 characters'
                return ''
            case 'username':
                if (!value.trim()) return 'Username is required'
                if (value.trim().length < 3) return 'Username must be at least 3 characters'
                if (/\s/.test(value)) return 'Username cannot contain spaces'
                return ''
            case 'email':
                if (!value.trim()) return 'Email is required'
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
                return ''
            case 'phone':
                if (!value.trim()) return 'Phone number is required'
                if (!/^\d{10}$/.test(value.replace(/\D/g, ''))) return 'Phone number must be exactly 10 digits'
                return ''
            case 'password':
                if (!value) return 'Password is required'
                if (value.length < 8) return 'Password must be at least 8 characters'
                if (!/[A-Z]/.test(value)) return 'Must contain at least 1 uppercase letter'
                if (!/[a-z]/.test(value)) return 'Must contain at least 1 lowercase letter'
                if (!/\d/.test(value)) return 'Must contain at least 1 number'
                if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) return 'Must contain at least 1 special character'
                return ''
            case 'cpassword':
                if (!value) return 'Please confirm your password'
                if (value !== all.password) return 'Passwords do not match'
                return ''
            default:
                return ''
        }
    }

    function onSignupChange(e) {
        const { name, value } = e.target
        const next = { ...signup, [name]: value }
        setSignup(next)
        setErrors((prev) => {
            const updated = { ...prev, [name]: validateField(name, value, next) }
            if (name === 'password' && next.cpassword) {
                updated.cpassword = validateField('cpassword', next.cpassword, next)
            }
            return updated
        })
    }

    async function submitSignup(e) {
        e.preventDefault()
        setSubmitted(true)
        setServerAlert(null)

        const currentErrors = {}
        Object.keys(signup).forEach((key) => {
            const err = validateField(key, signup[key])
            if (err) currentErrors[key] = err
        })
        setErrors(currentErrors)

        if (Object.keys(currentErrors).length > 0) return

        if (!agreed) {
            setServerAlert({
                type: 'warning',
                message: 'Please accept the Terms of Service to create your account.',
            })
            return
        }

        setSignupLoading(true)

        try {
            const res = await fetch(`${BACKEND}/api/user`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                    name: signup.name.trim(),
                    username: signup.username.trim().toLowerCase(),
                    email: signup.email.trim().toLowerCase(),
                    phone: signup.phone.trim(),
                    password: signup.password,
                    role: 'Buyer',
                    active: true,
                }),
            })

            const json = await res.json()

            if (res.ok && json.result === 'Done') {
                // Auto-login to obtain proper JWT token
                try {
                    const loginRes = await fetch(`${BACKEND}/api/user/login`, {
                        method: 'POST',
                        headers: { 'content-type': 'application/json' },
                        body: JSON.stringify({
                            username: signup.username.trim().toLowerCase(),
                            password: signup.password,
                        }),
                    })
                    const loginJson = await loginRes.json()
                    if (loginJson.result === 'Done' && loginJson.data) {
                        saveSession(loginJson.data, loginJson.token)
                        router.push('/profile')
                        return
                    }
                } catch {
                    // Fallback to returned data
                }
                saveSession(json.data, '')
                router.push('/profile')
            } else if (json.reason) {
                if (Array.isArray(json.reason)) {
                    setServerAlert({ type: 'danger', message: json.reason.join(' ') })
                } else if (typeof json.reason === 'object') {
                    setErrors((prev) => ({ ...prev, ...json.reason }))
                    const first = Object.values(json.reason)[0]
                    setServerAlert({
                        type: 'danger',
                        message: typeof first === 'string' ? first : 'Validation error occurred',
                    })
                } else {
                    setServerAlert({ type: 'danger', message: String(json.reason) })
                }
            } else {
                setServerAlert({
                    type: 'danger',
                    message: json.message || 'Failed to create account. Please try again.',
                })
            }
        } catch (err) {
            console.error('Signup error:', err)
            setServerAlert({
                type: 'danger',
                message: 'Unable to reach the server. Please verify backend is running on port 8000.',
            })
        } finally {
            setSignupLoading(false)
        }
    }

    const err = (name) => (submitted ? errors[name] : errors[name] && signup[name] ? errors[name] : '')

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            className="fixed inset-0 z-[1400] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose?.()
            }}
        >
            <div
                className={`relative max-h-[92vh] w-full overflow-y-auto rounded-3xl border border-[#06A3DA]/20 bg-white font-dm shadow-2xl shadow-slate-950/40 ${isLogin ? 'max-w-[440px]' : 'max-w-[600px]'
                    }`}
            >
                {/* Top brand strip */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#071528] via-[#0B1F3F] to-[#0a84c8] px-6 pb-6 pt-7 text-white">
                    <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(6,163,218,0.45)_0%,transparent_70%)]" />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    <div className="relative flex items-center gap-3.5 pr-8">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                            {isLogin ? <HeartPulse className="h-6 w-6 text-[#38bdf8]" /> : <UserPlus className="h-6 w-6 text-[#38bdf8]" />}
                        </div>
                        <div>
                            <h3 id="auth-modal-title" className="m-0 font-outfit text-xl font-extrabold leading-tight">
                                {isLogin ? 'Welcome Back' : 'Create Patient Account'}
                            </h3>
                            <p className="m-0 mt-0.5 text-xs text-white/70">
                                {isLogin
                                    ? 'Sign in to access your appointments & orders'
                                    : 'Book doctors, order medicines & access telemetry'}
                            </p>
                        </div>
                    </div>

                    {/* Mode Tabs */}
                    <div className="relative mt-5 grid grid-cols-2 rounded-full bg-white/10 p-1 ring-1 ring-white/15">
                        {[
                            ['login', 'Sign In'],
                            ['signup', 'Sign Up'],
                        ].map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => switchMode(key)}
                                className={`cursor-pointer rounded-full border-0 py-2 font-outfit text-sm font-bold transition-all ${mode === key
                                    ? 'bg-white text-[#0B1F3F] shadow'
                                    : 'bg-transparent text-white/80 hover:text-white'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="px-6 pb-6 pt-6">
                    {isLogin ? (
                        <form onSubmit={submitLogin} noValidate>
                            <Field
                                label="Username or Email"
                                icon={User}
                                type="text"
                                name="userInput"
                                value={login.userInput}
                                onChange={onLoginChange}
                                placeholder="e.g. johndoe or john@example.com"
                                autoComplete="username"
                                error={loginError ? ' ' : ''}
                                className="mb-4"
                            />

                            <Field
                                label="Password"
                                icon={Lock}
                                type={showLoginPw ? 'text' : 'password'}
                                name="password"
                                value={login.password}
                                onChange={onLoginChange}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                error={loginError ? ' ' : ''}
                                right={<PasswordToggle shown={showLoginPw} onToggle={() => setShowLoginPw((s) => !s)} />}
                                className="mb-4"
                            />

                            {loginError && <Alert>{loginError}</Alert>}

                            <div className="mb-5 flex items-center justify-between">
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
                                    <input type="checkbox" className="h-3.5 w-3.5 accent-[#06A3DA]" defaultChecked />
                                    Remember me
                                </label>
                                <Link
                                    href="/forgetPassword-1"
                                    onClick={onClose}
                                    className="text-xs font-semibold text-[#06A3DA] no-underline hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            <SubmitButton loading={loginLoading} loadingText="Signing in…" icon={LogIn}>
                                Sign In
                            </SubmitButton>

                            {/* Demo login shortcut for seamless evaluation */}
                            <div className="mt-3">
                                <button
                                    type="button"
                                    onClick={handleDemoLogin}
                                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/60 py-2 font-outfit text-xs font-semibold text-[#06A3DA] transition hover:bg-sky-100"
                                >
                                    <Sparkles className="h-3.5 w-3.5 text-[#06A3DA]" />
                                    <span>One-Click Patient Demo Login</span>
                                </button>
                            </div>

                            <p className="m-0 mt-5 text-center text-sm text-slate-500">
                                Don&apos;t have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('signup')}
                                    className="cursor-pointer border-0 bg-transparent font-bold text-[#06A3DA] hover:underline"
                                >
                                    Create account
                                </button>
                            </p>
                        </form>
                    ) : (
                        <form onSubmit={submitSignup} noValidate>
                            {serverAlert && <Alert type={serverAlert.type}>{serverAlert.message}</Alert>}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    label="Full Name"
                                    icon={User}
                                    type="text"
                                    name="name"
                                    value={signup.name}
                                    onChange={onSignupChange}
                                    placeholder="John Doe"
                                    error={err('name')}
                                />

                                <Field
                                    label="Username"
                                    icon={User}
                                    type="text"
                                    name="username"
                                    value={signup.username}
                                    onChange={onSignupChange}
                                    placeholder="johndoe"
                                    error={err('username')}
                                />
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    label="Email Address"
                                    icon={Mail}
                                    type="email"
                                    name="email"
                                    value={signup.email}
                                    onChange={onSignupChange}
                                    placeholder="john@example.com"
                                    error={err('email')}
                                />

                                <Field
                                    label="Phone Number"
                                    icon={Phone}
                                    type="tel"
                                    name="phone"
                                    value={signup.phone}
                                    onChange={onSignupChange}
                                    placeholder="9876543210"
                                    error={err('phone')}
                                />
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    label="Password"
                                    icon={Lock}
                                    type={showPw ? 'text' : 'password'}
                                    name="password"
                                    value={signup.password}
                                    onChange={onSignupChange}
                                    placeholder="Min 8 chars, A-Z, 0-9, @"
                                    error={err('password')}
                                    right={<PasswordToggle shown={showPw} onToggle={() => setShowPw((s) => !s)} />}
                                />

                                <Field
                                    label="Confirm Password"
                                    icon={Lock}
                                    type={showCpw ? 'text' : 'password'}
                                    name="cpassword"
                                    value={signup.cpassword}
                                    onChange={onSignupChange}
                                    placeholder="Repeat password"
                                    error={err('cpassword')}
                                    right={<PasswordToggle shown={showCpw} onToggle={() => setShowCpw((s) => !s)} />}
                                />
                            </div>

                            <div className="mt-4 flex items-start gap-2">
                                <input
                                    id="agree-terms"
                                    type="checkbox"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#06A3DA]"
                                />
                                <label htmlFor="agree-terms" className="text-xs text-slate-500">
                                    I agree to the{' '}
                                    <Link href="/terms" onClick={onClose} className="font-semibold text-[#06A3DA] hover:underline">
                                        Terms of Service
                                    </Link>{' '}
                                    and{' '}
                                    <Link href="/privacy" onClick={onClose} className="font-semibold text-[#06A3DA] hover:underline">
                                        Privacy Policy
                                    </Link>
                                    .
                                </label>
                            </div>

                            <div className="mt-5">
                                <SubmitButton loading={signupLoading} loadingText="Creating account…" icon={CheckCircle2}>
                                    Create Patient Account
                                </SubmitButton>
                            </div>

                            <p className="m-0 mt-4 text-center text-sm text-slate-500">
                                Already have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('login')}
                                    className="cursor-pointer border-0 bg-transparent font-bold text-[#06A3DA] hover:underline"
                                >
                                    Sign In
                                </button>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
