
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { SidebarBrand } from '../../components/brand/SidebarBrand'
import './LoginPage.css'

export function LoginPage() {
    const { user, loading, signIn } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordVisible, setPasswordVisible] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            await signIn(email.trim(), password)
        } catch (err) {
            const code =
                typeof err === 'object' && err !== null && 'code' in err
                    ? String(err.code)
                    : ''

            if (
                code === 'auth/invalid-credential' ||
                code === 'auth/user-not-found' ||
                code === 'auth/wrong-password'
            ) {
                setError('Incorrect email or password.')
            } else if (code === 'auth/too-many-requests') {
                setError('Too many attempts. Please try again later.')
            } else if (code === 'auth/network-request-failed') {
                setError('Network error. Check your internet connection.')
            } else {
                setError('Unable to sign in. Please try again.')
            }
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <main className="resoleank-auth-page">
                <p className="resoleank-auth-muted">
                    Checking authentication...
                </p>
            </main>
        )
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return (
        <main className="resoleank-auth-page">
            <section className="resoleank-auth-card">

                <div className="resoleank-auth-brand">
                    <SidebarBrand />
                </div>

                <div className="resoleank-auth-heading">
                    <h2>Welcome back</h2>
                    <p>
                        Sign in to access your pipeline monitoring dashboard.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="resoleank-auth-form"
                >
                    <div className="resoleank-auth-field">
                        <label htmlFor="auth-email">
                            Email address
                        </label>

                        <input
                            id="auth-email"
                            type="email"
                            autoComplete="username"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <div className="resoleank-auth-field">
                        <label htmlFor="auth-password">
                            Password
                        </label>

                        <div className="resoleank-password-input-wrap">
                            <input
                                id="auth-password"
                                type={passwordVisible ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="resoleank-password-toggle"
                                aria-label={
                                    passwordVisible
                                        ? 'Password visible while pressed'
                                        : 'Hold to show password'
                                }
                                aria-pressed={passwordVisible}
                                title="Press and hold to show password"
                                onPointerDown={() => setPasswordVisible(true)}
                                onPointerUp={() => setPasswordVisible(false)}
                                onPointerLeave={() => setPasswordVisible(false)}
                                onPointerCancel={() => setPasswordVisible(false)}
                                onBlur={() => setPasswordVisible(false)}
                                onKeyDown={(event) => {
                                    if (event.key === ' ' || event.key === 'Enter') {
                                        setPasswordVisible(true)
                                    }
                                }}
                                onKeyUp={(event) => {
                                    if (event.key === ' ' || event.key === 'Enter') {
                                        setPasswordVisible(false)
                                    }
                                }}
                            >
                                {passwordVisible ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="resoleank-auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="resoleank-auth-submit"
                        disabled={submitting}
                    >
                        {submitting ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                <p className="resoleank-auth-footer">
                    Secure access for authorised RESOLEANK users.
                </p>

            </section>
        </main>
    )
}
