'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase/client'
import { useAuth } from '@/components/providers/auth-provider'
import { UrgeLog } from '@/types/firestore'
import { Calendar } from 'lucide-react'

export function CleanDaysCard() {
    const { user } = useAuth()
    const [cleanDays, setCleanDays] = useState(0)
    const [totalDays, setTotalDays] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (!user) return

        const userId = user.uid
        let cancelled = false

        async function calculateCleanDays() {
            setLoading(true)
            setError(false)

            try {
                const now = new Date()
                const startOfMonth = new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    1
                )

                const daysElapsed = now.getDate()

                const urgesRef = collection(db, 'urge_logs')

                const q = query(
                    urgesRef,
                    where('userId', '==', userId),
                    where('createdAt', '>=', Timestamp.fromDate(startOfMonth)),
                    where('createdAt', '<=', Timestamp.fromDate(now)),
                    where('actedOut', '==', true)
                )

                const snapshot = await getDocs(q)

                const relapses = snapshot.docs.map(
                    doc => doc.data() as UrgeLog
                )

                const relapseDays = new Set(
                    relapses.map(
                        log => log.createdAt.toDate().toDateString()
                    )
                )

                if (!cancelled) {
                    setTotalDays(daysElapsed)
                    setCleanDays(
                        Math.max(0, daysElapsed - relapseDays.size)
                    )
                }

            } catch (error) {
                console.error('Error calculating clean days:', error)

                if (!cancelled) {
                    setError(true)
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        calculateCleanDays()

        return () => {
            cancelled = true
        }
    }, [user])

    if (loading) {
        return (
            <Card className="h-full p-6 bg-slate-900/40 backdrop-blur-xl border-white/5 animate-pulse">
                <div className="h-4 w-24 bg-slate-800 rounded mb-4" />
                <div className="h-8 w-16 bg-slate-800 rounded mb-2" />
            </Card>
        )
    }

    const percentage = totalDays > 0
        ? Math.round((cleanDays / totalDays) * 100)
        : 0

    return (
        <Card className="h-full p-6 bg-slate-900/40 backdrop-blur-xl border border-white/10 flex flex-col justify-between">

            <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">
                    Clean Days
                </h3>
                <Calendar className="h-5 w-5 text-indigo-400" />
            </div>

            {error ? (
                <p className="text-sm text-slate-400">
                    Unable to load clean days.
                </p>
            ) : (
                <div>
                    <div className="flex items-baseline gap-2 mb-4">
                        <span className="text-3xl font-bold text-white">
                            {cleanDays}
                        </span>
                        <span className="text-sm text-slate-500">
                            / {totalDays}
                        </span>
                    </div>

                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>

                    <p className="text-xs text-slate-400 mt-2 text-right">
                        {percentage}% without logged relapse
                    </p>
                </div>
            )}
        </Card>
    )
}
