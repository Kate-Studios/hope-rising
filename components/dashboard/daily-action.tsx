'use client'

import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

const actions = [
    { title: 'Awareness', action: 'Complete your My Why worksheet.' },
    { title: 'Trigger Mapping', action: 'List your top 3 triggers in the Urge Log.' },
    { title: 'Urge Control', action: 'Practice Urge Surfing for 5 minutes today.' },
    { title: 'Dopamine Reset', action: 'Avoid social media and video games for 24 hours.' },
    { title: 'Environment', action: 'Remove one trigger from your immediate environment.' },
    { title: 'Discipline', action: 'Wake up 15 minutes early and hydrate immediately.' },
    { title: 'Identity Shift', action: 'Write a letter to your future self.' },
]

export function DailyAction({ programDay }: { programDay: number }) {
    const completed = programDay > actions.length
    const day = Math.max(1, Math.min(programDay, actions.length))
    const currentAction = actions[day - 1]

    return (
        <Card className="glass-card bg-slate-900/40 border-slate-800">
            <CardHeader>
                <CardTitle className="text-slate-200">
                    {completed
                        ? 'Starter Program Complete'
                        : `Today's Action: ${currentAction.title}`}
                </CardTitle>
                <CardDescription className="text-slate-400">
                    {completed
                        ? '7 of 7 days completed'
                        : `Day ${day} - 7-Day Reset Program`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <p className="text-sm text-slate-300">
                        {completed
                            ? 'Congratulations on completing your starter program.'
                            : currentAction.action}
                    </p>
                    <Link
                        href="/dashboard/program"
                        className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                        {completed
                            ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                            : <ArrowRight className="h-5 w-5" />}
                        {completed ? 'Review Program' : 'Continue Program'}
                    </Link>
                </div>
            </CardContent>
        </Card>
    )
}
