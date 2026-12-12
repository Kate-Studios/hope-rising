'use client'

import { useState, type FormEvent } from 'react'
import { auth } from '@/lib/firebase/client'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'

export function DeleteTestAccount() {
    const { user, signOut } = useAuth()
    const [confirmation, setConfirmation] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)
    const [message, setMessage] = useState('')

    if (
        process.env.NODE_ENV !== 'development' ||
        process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS !== 'true' ||
        auth.app.options.projectId !== 'demo-hoperising' ||
        !user
    ) {
        return null
    }

    const account = user

    async function handleDelete(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (confirmation !== 'DELETE' || isDeleting) return

        setIsDeleting(true)
        setMessage('')

        try {
            const token = await account.getIdToken()
            const response = await fetch('/api/account/deletion-preview', {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ confirmation }),
            })

            if (response.status === 401) {
                setMessage('Sign out and sign back in before deleting this test account.')
                return
            }

            const result = await response.json().catch(() => null)
            if (!response.ok || result?.deleted !== true) {
                setMessage('Deletion could not be confirmed. Check the test account before trying again.')
                return
            }

            await signOut()
            window.location.replace('/login')
        } catch {
            setMessage('Deletion could not be confirmed. Check the test account before trying again.')
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <Card className="glass-card border-red-500/30 bg-slate-900/40">
            <CardHeader>
                <CardTitle className="text-white">Delete test account</CardTitle>
                <CardDescription className="text-slate-400">
                    Permanently delete this emulator account and its recovery data.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleDelete} className="space-y-3">
                    <Label htmlFor="delete-test-account">Type DELETE to confirm</Label>
                    <Input
                        id="delete-test-account"
                        value={confirmation}
                        onChange={e => setConfirmation(e.target.value)}
                        autoComplete="off"
                        disabled={isDeleting}
                    />
                    {message && <p role="alert" className="text-sm text-red-300">{message}</p>}
                    <Button
                        type="submit"
                        variant="destructive"
                        disabled={confirmation !== 'DELETE' || isDeleting}
                    >
                        {isDeleting ? 'Deleting…' : 'Delete test account'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}