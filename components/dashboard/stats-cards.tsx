'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Flame, Trophy, TrendingUp } from 'lucide-react'

import { useRouter } from 'next/navigation'

interface StatsCardsProps {
    streak: number;
    urgesToday: number;
    programDay: number;
    hideUpgrade?: boolean;
    onUrgesClick?: () => void;
    streakIntelligence?: React.ReactNode;
}

export function StatsCards({ streak, urgesToday, programDay, hideUpgrade, onUrgesClick, streakIntelligence }: StatsCardsProps) {
    const router = useRouter()

    return (
        <div className={hideUpgrade ? "contents" : "grid gap-4 md:grid-cols-2 lg:grid-cols-4"}>
            <Card className="h-full flex flex-col justify-between glass-card bg-linear-to-br from-slate-900/80 to-slate-900/40 border-white/5 shadow-2xl transition-all duration-300 hover:shadow-purple-500/10 hover:border-white/10">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-300">
                        Current Streak
                    </CardTitle>
                    <Flame className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                    <div className="text-3xl md:text-2xl lg:text-3xl font-bold text-white mb-1">{streak} <span className="text-lg md:text-base lg:text-lg text-slate-400 font-medium">Days</span></div>
                    <p className="text-xs text-slate-400 mb-3">
                        Keep the fire burning!
                    </p>
                    {streakIntelligence}
                </CardContent>
            </Card>

            <Card className="h-full flex flex-col justify-between glass-card bg-linear-to-br from-slate-900/80 to-slate-900/40 border-white/5 shadow-2xl transition-all duration-300 hover:shadow-yellow-500/10 hover:border-white/10">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-300">
                        Program Progress
                    </CardTitle>
                    <Trophy className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                    <div className="text-3xl md:text-2xl lg:text-3xl font-bold text-white mb-1">Day {programDay}</div>
                    <p className="text-xs text-slate-400 mb-3">
                        7-Day Reset Program
                    </p>
                    <div className="mt-auto h-1.5 w-full rounded-full bg-slate-800/80">
                        <div
                            className="h-1.5 rounded-full bg-linear-to-r from-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                            style={{ width: `${(programDay / 7) * 100}%` }}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card
                className="h-full flex flex-col justify-between glass-card bg-linear-to-br from-slate-900/80 to-slate-900/40 border-white/5 cursor-pointer shadow-2xl transition-all duration-300 hover:border-red-500/30 hover:shadow-red-500/10 hover:bg-slate-900/60 group"
                onClick={onUrgesClick}
            >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-slate-300 group-hover:text-red-200 transition-colors">
                        Urges Today
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-red-500 group-hover:scale-110 transition-transform" />
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                    <div className="text-3xl md:text-2xl lg:text-3xl font-bold text-white group-hover:scale-105 transition-transform origin-left mb-1">{urgesToday}</div>
                    <p className="text-xs text-slate-400 group-hover:text-slate-300 mb-1">
                        Stay strong. You got this.
                    </p>
                </CardContent>
            </Card>

            {!hideUpgrade && (
                <Card className="h-full relative glass-card border-0 overflow-hidden group cursor-pointer shadow-2xl transition-all duration-300 hover:shadow-purple-500/20 hover:-translate-y-1" onClick={() => router.push('/dashboard/subscription')}>
                    {/* Animated Gradient Border */}
                    <div className="absolute inset-0 bg-linear-to-r from-purple-600 via-indigo-500 to-purple-600 opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute inset-[1px] bg-[#0f172a] rounded-xl z-0" />

                    <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-indigo-300 group-hover:text-indigo-200 transition-colors">
                            Upgrade to Pro
                        </CardTitle>
                        <Trophy className="h-4 w-4 text-indigo-400 group-hover:text-purple-400 transition-colors" />
                    </CardHeader>
                    <CardContent className="relative z-10 flex-1 flex flex-col justify-end">
                        <div className="text-2xl font-bold text-white mb-1">Unlock</div>
                        <p className="text-xs text-slate-400 mb-4 group-hover:text-slate-300 transition-colors">
                            30-Day Transformation
                        </p>
                        <button
                            className="w-full text-xs bg-linear-to-r from-indigo-600 to-purple-600 text-white px-3 py-2.5 rounded-lg font-bold hover:shadow-[0_0_15px_rgba(99,102,241,0.6)] transition-all"
                            onClick={(e) => {
                                e.stopPropagation();
                                router.push('/dashboard/subscription');
                            }}
                        >
                            Upgrade Now
                        </button>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
