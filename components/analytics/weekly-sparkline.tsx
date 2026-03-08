'use client'

import { ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowDown, ArrowUp, Minus } from 'lucide-react'

interface WeeklySparklineProps {
    data: { day: string; intensity: number }[];
}

export function WeeklySparkline({ data }: WeeklySparklineProps) {
    const chartData = data && data.length > 0
        ? data
        : [
            { day: 'Mon', intensity: 0 },
            { day: 'Tue', intensity: 0 },
            { day: 'Wed', intensity: 0 },
            { day: 'Thu', intensity: 0 },
            { day: 'Fri', intensity: 0 },
            { day: 'Sat', intensity: 0 },
            { day: 'Sun', intensity: 0 },
        ]

    const lastValue = chartData[chartData.length - 1].intensity
    const prevValue = chartData[chartData.length - 2]?.intensity ?? lastValue
    const trend = lastValue < prevValue ? 'down' : lastValue > prevValue ? 'up' : 'neutral'

    return (
        <Card className="glass-card bg-slate-900/40 border-slate-800">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Weekly Urge Intensity</CardTitle>
                <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-white">{lastValue}/10</span>
                    <span className={`text-xs font-medium flex items-center ${trend === 'down' ? 'text-green-500' : trend === 'up' ? 'text-red-500' : 'text-slate-500'
                        }`}>
                        {trend === 'down' && <ArrowDown className="h-3 w-3 mr-1" />}
                        {trend === 'up' && <ArrowUp className="h-3 w-3 mr-1" />}
                        {trend === 'neutral' && <Minus className="h-3 w-3 mr-1" />}
                        {trend === 'down' ? 'Improving' : trend === 'up' ? 'Spike detected' : 'Stable'}
                    </span>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[80px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <Line
                                type="monotone"
                                dataKey="intensity"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                dot={false}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                                itemStyle={{ color: '#8b5cf6' }}
                                cursor={{ stroke: '#ffffff20' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
