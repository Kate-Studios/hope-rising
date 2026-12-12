'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
} from 'firebase/auth'
import { FirebaseError } from 'firebase/app'
import { auth, googleProvider } from '@/lib/firebase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

interface AuthFormProps {
    view: 'login' | 'signup'
}

function getAuthErrorMessage(code: string, view: AuthFormProps['view']) {
    switch (code) {
        case 'auth/operation-not-allowed':
            return 'This sign-in method is currently unavailable.'

        case 'auth/email-already-in-use':
            return 'Unable to create an account. Try signing in or using another email address.'

        case 'auth/invalid-email':
            return 'Please enter a valid email address.'

        case 'auth/weak-password':
            return 'Your password does not meet the password requirements.'

        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/user-disabled':
            return view === 'login'
                ? 'Invalid email or password. Please try again.'
                : 'Unable to create your account. Please check your information.'

        case 'auth/network-request-failed':
            return 'Please check your internet connection and try again.'

        case 'auth/too-many-requests':
            return 'Too many attempts. Please wait a few minutes and try again.'

        case 'auth/popup-closed-by-user':
            return 'Google sign-in was cancelled. Please try again.'

        case 'auth/popup-blocked':
            return 'Please allow pop-ups in your browser and try again.'

        case 'auth/requests-from-referer-are-blocked':
        case 'auth/unauthorized-domain':
            return 'Sign-in is temporarily unavailable. Please contact support.'

        default:
            return 'Something went wrong. Please try again.'
    }
}

export function AuthForm({ view }: AuthFormProps) {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [resetMessage, setResetMessage] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError(null)
        setResetMessage('')

        try {
            if (view === 'signup') {
                await createUserWithEmailAndPassword(auth, email, password)
            } else {
                await signInWithEmailAndPassword(auth, email, password)
            }

            router.push('/dashboard')
        } catch (err: unknown) {
            setError(
                err instanceof FirebaseError
                    ? getAuthErrorMessage(err.code, view)
                    : 'Something went wrong. Please try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    const handlePasswordReset = async () => {
        const address = email.trim()
        setError(null)
        setResetMessage('')

        if (!address) {
            setError('Enter your email address first.')
            return
        }

        const confirmation =
            'If an account can be reset with that email, you’ll receive a password reset link.'

        setIsLoading(true)

        try {
            await sendPasswordResetEmail(auth, address)
            setResetMessage(confirmation)
        } catch (err: unknown) {
            if (
                err instanceof FirebaseError &&
                (err.code === 'auth/user-not-found' || err.code === 'auth/user-disabled')
            ) {
                setResetMessage(confirmation)
            } else if (err instanceof FirebaseError && err.code === 'auth/invalid-email') {
                setError('Enter a valid email address.')
            } else {
                setError('Could not request a password reset. Please try again later.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setIsLoading(true)
        setError(null)
        setResetMessage('')

        try {
            await signInWithPopup(auth, googleProvider)
            router.push('/dashboard')
        } catch (err: unknown) {
            setError(
                err instanceof FirebaseError
                    ? getAuthErrorMessage(err.code, view)
                    : 'Something went wrong. Please try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div>
            <Card className="glass-card w-full max-w-md border-white/10 bg-slate-900/50 text-slate-100">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-indigo-400 to-purple-400">
                        {view === 'login' ? 'Welcome Back' : 'Start Your Journey'}
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                        {view === 'login'
                            ? 'Enter your credentials to access your dashboard'
                            : 'Create an account to begin your recovery'}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <div className="mb-4">
                        <Button
                            variant="outline"
                            type="button"
                            className="w-full bg-white text-slate-900 hover:bg-slate-100 border-none font-medium transition-colors"
                            onClick={handleGoogleLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                            )}
                            Sign in with Google
                        </Button>
                    </div>

                    <div className="relative mb-4">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-700" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-slate-900 px-2 text-slate-400">Or continue with</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                className="bg-slate-950/50 border-slate-800 focus:border-indigo-500"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                className="bg-slate-950/50 border-slate-800 focus:border-indigo-500"
                            />
                        </div>

                        {view === 'login' && (
                            <button
                                type="button"
                                onClick={handlePasswordReset}
                                disabled={isLoading}
                                className="text-sm text-indigo-400 hover:underline disabled:opacity-50"
                            >
                                Forgot password?
                            </button>
                        )}

                        {error && (
                            <p role="alert" className="text-sm text-red-500">{error}</p>
                        )}

                        {resetMessage && (
                            <p role="status" className="text-sm text-slate-300">{resetMessage}</p>
                        )}

                        <Button
                            type="submit"
                            className="w-full bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500"
                            disabled={isLoading}
                        >
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {view === 'login' ? 'Sign In' : 'Sign Up'}
                        </Button>
                    </form>
                </CardContent>

                <CardFooter className="justify-center">
                    <p className="text-sm text-slate-400">
                        {view === 'login' ? "Don't have an account? " : "Already have an account? "}
                        <a
                            href={view === 'login' ? '/signup' : '/login'}
                            className="text-indigo-400 hover:text-indigo-300 hover:underline"
                        >
                            {view === 'login' ? 'Sign Up' : 'Log In'}
                        </a>
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}