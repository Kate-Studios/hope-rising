'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore'
import { Calendar } from 'lucide-react'
import { useAuth } from '@/components/providers/auth-provider'
import { Card } from '@/components/ui/card'
import { db } from '@/lib/firebase/client'
import { getUserProfile } from '@/lib/firebase/firestore'
import type { UrgeLog } from '@/types/firestore'

function calendarDay(date: Date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}

type TrackingProgress = {
    userId: string
    totalDays: number | null
    daysWithoutLoggedRelapse: number
    error?: boolean
}

export function CleanDaysCard() {
    const { user } = useAuth()
    const userId = user?.uid
    const [progress, setProgress] = useState<TrackingProgress | null>(null)

    useEffect(() => {
        if (!userId) return

        const uid = userId
        let cancelled = false

        async function loadProgress() {
            try {
                const profile = await getUserProfile(uid)
                if (cancelled) return

                const startedAt = profile?.createdAt?.toDate()
                if (!startedAt || !Number.isFinite(startedAt.getTime())) {
                    setProgress({ userId: uid, totalDays: null, daysWithoutLoggedRelapse: 0 })
                    return
                }

                const now = new Date()
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
                const totalDays = Math.max(0, calendarDay(today) - calendarDay(startedAt))

                if (totalDays === 0) {
                    setProgress({ userId: uid, totalDays: 0, daysWithoutLoggedRelapse: 0 })
                    return
                }

                const relapseQuery = query(
                    collection(db, 'urge_logs'),
                    where('userId', '==', uid),
                    where('createdAt', '>=', Timestamp.fromDate(startedAt)),
                    where('createdAt', '<', Timestamp.fromDate(today)),
                    where('actedOut', '==', true)
                )
                const snapshot = await getDocs(relapseQuery)
                if (cancelled) return

                const relapseDays = new Set(
                    snapshot.docs.map(record => {
                        const log = record.data() as UrgeLog
                        return calendarDay(log.createdAt.toDate())
                    })
                )

                setProgress({
                    userId: uid,
                    totalDays,
                    daysWithoutLoggedRelapse: Math.max(0, totalDays - relapseDays.size),
                })
            } catch (error) {
                if (cancelled) return

                console.error('Error loading tracking progress:', error)
                setProgress({
                    userId: uid,
                    totalDays: null,
                    daysWithoutLoggedRelapse: 0,
                    error: true,
                })
            }
        }

        void loadProgress()

        return () => {
            cancelled = true
        }
    }, [userId])

    if (!progress || progress.userId !== userId) {
        return (
            <Card className="h-full p-6 bg-slate-900/40 backdrop-blur-xl border-white/5 animate-pulse">
                <div className="h-4 w-24 bg-slate-800 rounded mb-4" />
                <div className="h-8 w-16 bg-slate-800 rounded mb-2" />
            </Card>
        )
    }

    const { totalDays, daysWithoutLoggedRelapse, error } = progress

    return (
        <Card className="h-full p-6 bg-slate-900/40 backdrop-blur-xl border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-200">Tracking Progress</h3>
                <Calendar className="h-5 w-5 text-indigo-400" aria-hidden="true" />
            </div>

            {error ? (
                <p className="text-sm text-slate-400">Unable to load tracking progress.</p>
            ) : totalDays === null ? (
                <p className="text-sm text-slate-400">Tracking begins after account setup.</p>
            ) : totalDays === 0 ? (
                <p className="text-sm text-slate-400">Tracking started today.</p>
            ) : (
                <div>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-bold text-white">
                            {daysWithoutLoggedRelapse}
                        </span>
                        <span className="text-sm text-slate-400">of {totalDays} days</span>
                    </div>
                    <p className="text-xs text-slate-400">Days without a logged relapse</p>
                </div>
            )}
        </Card>
    )
}