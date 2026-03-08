'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
import { getUserProfile } from '@/lib/firebase/firestore'

export default function AdminPage() {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [isAuthorizing, setIsAuthorizing] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        async function authorize() {
            if (loading) return
            if (!user) {
                router.push('/login')
                return
            }

            try {
                const profile = await getUserProfile(user.uid)
                const adminByEmail = user.email?.toLowerCase() === 'admin@hoperising.com'
                const adminByRole = profile?.role === 'admin'

                if (adminByEmail || adminByRole) {
                    setIsAdmin(true)
                } else {
                    router.push('/dashboard')
                }
            } catch (error) {
                console.error('Failed to authorize admin:', error)
                router.push('/dashboard')
            } finally {
                setIsAuthorizing(false)
            }
        }

        authorize()
    }, [user, loading, router])

    if (loading || isAuthorizing) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-200">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (!user || !isAdmin) return null

    return (
        <div className="p-8 space-y-8 bg-slate-950 min-h-screen text-slate-100">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>

            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-slate-400">Total Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,234</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-slate-400">Pro Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">123</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-slate-400">MRR</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">$1,476</div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
