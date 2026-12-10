'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import { getRecentUrges, checkAndUpdateStreak, getTodayCheckin, upsertDailyCheckin } from '@/lib/firebase/firestore'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { UrgeChart } from '@/components/dashboard/urge-chart'
import { DailyAction } from '@/components/dashboard/daily-action'
import { RecoveryTools } from '@/components/dashboard/recovery-tools'
import { Milestones } from '@/components/dashboard/milestones'
import { WeeklyReflection } from '@/components/dashboard/weekly-reflection'
import { UrgeSurvivalModal } from '@/components/dashboard/urge-survival-modal'
import { Button } from '@/components/ui/button'
import { Zap, Moon } from 'lucide-react'

import { RecoveryStateCard } from '@/components/dashboard/recovery-state-card'
import { CleanDaysCard } from '@/components/dashboard/clean-days-card'
import { RiskTimeCard } from '@/components/dashboard/risk-time-card'
import { PanicFloatingButton } from '@/components/dashboard/panic-floating-button'

import { TodayUrgesDrawer } from '@/components/dashboard/today-urges-drawer'
import { CommitmentCard } from '@/components/dashboard/commitment-card'
import { StreakIntelligence } from '@/components/dashboard/streak-intelligence'
import { TodaysFocusStrip } from '@/components/dashboard/todays-focus-strip'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

export default function DashboardPage() {
    const { user, loading } = useAuth()
    const router = useRouter()

    // Stats State
    const [streak, setStreak] = useState(0)
    const [urgesToday, setUrgesToday] = useState(0)
    const [programDay, setProgramDay] = useState(1)
    const [chartData, setChartData] = useState<{ name: string, urges: number }[]>([])
    const [welcomeReady, setWelcomeReady] = useState(false)
    const [showSurvivalModal, setShowSurvivalModal] = useState(false)
    const [isLateNight, setIsLateNight] = useState(false)
    const [showUrgesDrawer, setShowUrgesDrawer] = useState(false)
    const [checkinMood, setCheckinMood] = useState([3])
    const [checkinEnergy, setCheckinEnergy] = useState([3])
    const [checkinRisk, setCheckinRisk] = useState<'low' | 'medium' | 'high'>('medium')
    const [checkinIntention, setCheckinIntention] = useState('')
    const [isSavingCheckin, setIsSavingCheckin] = useState(false)
    const [checkinSuccess, setCheckinSuccess] = useState(false)
    const [hasCheckinToday, setHasCheckinToday] = useState(false)
    const [loadError, setLoadError] = useState<string | null>(null)

    const buildEmptyChartData = () => {
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date()
            d.setDate(d.getDate() - (6 - i))
            return {
                name: d.toLocaleDateString('en-US', { weekday: 'short' }),
                urges: 0,
            }
        })
    }

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login')
            return
        }

        async function fetchData() {
            if (!user) return

            try {
                setLoadError(null)
                let partialLoadFailed = false

                // 1. Fetch & Update User Profile (Calculates active streak)
                try {
                    const profile = await checkAndUpdateStreak(user.uid)
                    if (profile) {
                        setStreak(profile.streak || 0)
                        setProgramDay(profile.starter7CurrentDay || 1)
                    } else {
                        // If no profile, maybe redirect to onboarding?
                        router.push('/onboarding')
                        return
                    }
                } catch (error) {
                    console.error('Error fetching streak/profile data:', error)
                    partialLoadFailed = true
                }

                // 2. Fetch Recent Urges for Chart & Today's Count
                try {
                    const urges = await getRecentUrges(user.uid, 20) // Get enough for a week's data safely

                    // Calculate Urges Today
                    const today = new Date().toDateString()
                    const todayCount = urges.filter(u => new Date(u.createdAt.toDate()).toDateString() === today).length
                    setUrgesToday(todayCount)

                    // Format for Chart (Last 7 Days)
                    const last7Days = Array.from({ length: 7 }, (_, i) => {
                        const d = new Date()
                        d.setDate(d.getDate() - (6 - i))
                        return d.toDateString()
                    })

                    const formattedChartData = last7Days.map(dateStr => {
                        const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' })
                        const count = urges.filter(u => new Date(u.createdAt.toDate()).toDateString() === dateStr).length
                        return { name: dayName, urges: count }
                    })

                    setChartData(formattedChartData)
                } catch (error) {
                    console.error('Error fetching recent urge data:', error)
                    partialLoadFailed = true
                    setUrgesToday(0)
                    setChartData(buildEmptyChartData())
                }

                // 3. Daily check-in is optional dashboard data.
                // If this read is denied or the document is missing, we should not fail the whole page.
                try {
                    const todayCheckin = await getTodayCheckin(user.uid)
                    if (todayCheckin) {
                        setCheckinMood([todayCheckin.mood])
                        setCheckinEnergy([todayCheckin.energy])
                        setCheckinRisk(todayCheckin.urgeRisk)
                        setCheckinIntention(todayCheckin.intention)
                        setHasCheckinToday(true)
                    } else {
                        setHasCheckinToday(false)
                    }
                } catch (error) {
                    console.warn('Unable to load today check-in data. Continuing with dashboard defaults.', error)
                    setHasCheckinToday(false)
                }

                if (partialLoadFailed) {
                    setLoadError('Could not load all dashboard data right now. Showing available sections.')
                }

                setWelcomeReady(true)

                // Check Time for Late Night Warning (> 23:00)
                const currentHour = new Date().getHours()
                if (currentHour >= 23 || currentHour < 5) {
                    setIsLateNight(true)
                }

            } catch (error) {
                console.error("Error fetching dashboard data:", error)
                setLoadError('Could not load all dashboard data right now. Showing available sections.')
                setWelcomeReady(true)
            }
        }

        if (user) {
            fetchData()
        }
    }, [user, loading, router])

    if (loading || !welcomeReady) {
        return <div className="p-8 text-slate-400">Loading dashboard...</div>
    }

    const handleSaveCheckin = async () => {
        if (!user || !checkinIntention.trim()) return
        setIsSavingCheckin(true)
        try {
            await upsertDailyCheckin({
                userId: user.uid,
                mood: checkinMood[0],
                energy: checkinEnergy[0],
                urgeRisk: checkinRisk,
                intention: checkinIntention.trim(),
            })
            setHasCheckinToday(true)
            setCheckinSuccess(true)
            setTimeout(() => setCheckinSuccess(false), 2000)
        } catch (error) {
            console.error('Failed to save check-in:', error)
        } finally {
            setIsSavingCheckin(false)
        }
    }

    return (
        <div className="space-y-10 max-w-7xl mx-auto pb-32">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 relative">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Dashboard</h2>
                    <p className="text-slate-400">
                        Track your progress and stay disciplined.
                    </p>
                </div>

                {/* EMERGENCY BUTTON (Desktop) */}
                <div className="w-full md:w-auto flex justify-center md:block hidden animate-in slide-in-from-right-4 duration-500">
                    <Button
                        onClick={() => setShowSurvivalModal(true)}
                        className="w-full md:w-auto rounded-full bg-linear-to-r from-purple-600 to-blue-500 px-8 py-6 text-lg font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all duration-300"
                    >
                        <Zap className="mr-2 h-5 w-5 fill-white" />
                        I Feel an Urge
                    </Button>
                </div>
            </div>

            {/* Late Night Warning */}
            {isLateNight && (
                <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 flex items-center gap-4 text-red-200 animate-in fade-in slide-in-from-top-4 shadow-xl">
                    <div className="p-2 bg-red-500/20 rounded-full">
                        <Moon className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-red-100">Late Night Risk</h4>
                        <p className="text-sm text-red-300/80 uppercase tracking-wide">Willpower is lowest now. Consider sleep.</p>
                    </div>
                </div>
            )}

            <UrgeSurvivalModal isOpen={showSurvivalModal} onClose={() => setShowSurvivalModal(false)} />
            <TodayUrgesDrawer isOpen={showUrgesDrawer} onClose={() => setShowUrgesDrawer(false)} />

            {loadError && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-sm text-amber-200">
                    {loadError}
                </div>
            )}

            {/* Daily Check-in */}
            <Card className="glass-card bg-slate-900/40 border-slate-800">
                <CardHeader>
                    <CardTitle className="text-white">Daily 20-Second Check-In</CardTitle>
                    <CardDescription className="text-slate-400">
                        {hasCheckinToday ? 'Updated today. You can adjust anytime.' : 'Set today’s baseline so the app can guide your day better.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-300">Mood</Label>
                                <span className="text-slate-400 text-sm">{checkinMood[0]}/5</span>
                            </div>
                            <Slider value={checkinMood} onValueChange={setCheckinMood} min={1} max={5} step={1} />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-slate-300">Energy</Label>
                                <span className="text-slate-400 text-sm">{checkinEnergy[0]}/5</span>
                            </div>
                            <Slider value={checkinEnergy} onValueChange={setCheckinEnergy} min={1} max={5} step={1} />
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label className="text-slate-300">Urge Risk Today</Label>
                            <div className="grid grid-cols-3 gap-2">
                                {(['low', 'medium', 'high'] as const).map((risk) => (
                                    <Button
                                        key={risk}
                                        type="button"
                                        variant={checkinRisk === risk ? 'default' : 'outline'}
                                        onClick={() => setCheckinRisk(risk)}
                                        className={
                                            checkinRisk === risk
                                                ? 'bg-indigo-600 hover:bg-indigo-500 capitalize'
                                                : 'capitalize border-slate-700 text-slate-300 hover:bg-slate-800'
                                        }
                                    >
                                        {risk}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-300">Today’s Intention</Label>
                            <Input
                                value={checkinIntention}
                                onChange={(e) => setCheckinIntention(e.target.value)}
                                placeholder="e.g. Stay off social media after 10 PM"
                                className="bg-slate-950/50 border-slate-800 text-slate-200"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            onClick={handleSaveCheckin}
                            disabled={!checkinIntention.trim() || isSavingCheckin || checkinSuccess}
                            className={checkinSuccess ? "bg-green-600 hover:bg-green-500 text-white" : "bg-indigo-600 hover:bg-indigo-500"}
                        >
                            {isSavingCheckin && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {checkinSuccess ? 'Saved!' : hasCheckinToday ? 'Update Check-In' : 'Save Check-In'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Commitment Card (New) */}
            <div className="mb-10 animate-fade-up delay-100">
                <CommitmentCard />
                <TodaysFocusStrip />
            </div>

            {/* Row 1: Key Stats + Recovery State (New) */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 animate-fade-up delay-200">
                <StatsCards
                    streak={streak}
                    urgesToday={urgesToday}
                    programDay={programDay}
                    hideUpgrade={true}
                    onUrgesClick={() => setShowUrgesDrawer(true)}
                    streakIntelligence={<StreakIntelligence streak={streak} />}
                />
                <RecoveryStateCard />
            </div>

            {/* Row 2: Charts & Action */}
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7 animate-fade-up delay-300">
                <div className="col-span-1 lg:col-span-4 h-full">
                    <UrgeChart data={chartData} />
                </div>
                <div className="col-span-1 lg:col-span-3 h-full">
                    <DailyAction programDay={programDay} />
                </div>
            </div>

            {/* Row 3: New Intelligence (Clean Days | Risk Pattern) */}
            <div className="grid gap-8 md:grid-cols-2 animate-fade-up delay-400">
                <div className="min-h-[16rem] h-full">
                    <CleanDaysCard />
                </div>
                <div className="min-h-[16rem] h-full">
                    <RiskTimeCard onSurvivalStart={() => setShowSurvivalModal(true)} />
                </div>
            </div>

            {/* Row 4: Recovery Tools */}
            <div className="space-y-6 pt-4 animate-fade-up delay-500">
                <h3 className="text-xl font-semibold text-slate-200">Quick Tools</h3>
                <RecoveryTools />
            </div>

            {/* Row 5: Progress & Reflection */}
            <div className="grid gap-8 md:grid-cols-2 animate-fade-up delay-600">
                <div className="h-full">
                    <Milestones streak={streak} />
                </div>
                <div className="h-full">
                    <WeeklyReflection cleanCount={urgesToday} />
                </div>
            </div>

            {/* Mobile Panic Button */}
            <PanicFloatingButton onClick={() => setShowSurvivalModal(true)} />
        </div>
    )
}
