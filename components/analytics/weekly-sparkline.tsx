'use client'

import {
    ResponsiveContainer,
    LineChart,
    Line,
    Tooltip,
    YAxis
} from 'recharts'

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from '@/components/ui/card'

interface WeeklySparklineProps {
    data: {
        day: string;
        intensity: number;
        sampleCount?: number;
    }[];
}

export function WeeklySparkline({ data }: WeeklySparklineProps) {
    const dailyData = data.map(item => ({
        ...item,
        sampleCount: item.sampleCount ??
            (item.intensity > 0 ? 1 : 0)
    }))

    const totalSamples = dailyData.reduce(
        (sum, item) => sum + item.sampleCount,
        0
    )

    const totalIntensity = dailyData.reduce(
        (sum, item) =>
            sum + item.intensity * item.sampleCount,
        0
    )

    const weeklyAverage = totalSamples > 0
        ? Math.round(
            (totalIntensity / totalSamples) * 10
        ) / 10
        : null

    const chartData = dailyData.map(item => ({
        day: item.day,
        intensity: item.sampleCount > 0
            ? Math.round(item.intensity * 10) / 10
            : null
    }))

    return (
        <Card className="glass-card bg-slate-900/40 border-slate-800">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">
                    Weekly Urge Intensity
                </CardTitle>

                <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-white">
                        {weeklyAverage !== null
                            ? `${weeklyAverage}/10`
                            : 'No data yet'}
                    </span>
                </div>

                <p className="text-xs text-slate-400">
                    {totalSamples > 0
                        ? `Average of ${totalSamples} logged ${totalSamples === 1 ? 'urge' : 'urges'}`
                        : 'Log an urge to begin tracking intensity.'}
                </p>
            </CardHeader>

            <CardContent>
                <div className="h-[80px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <YAxis domain={[0, 10]} hide />

                            <Line
                                type="monotone"
                                dataKey="intensity"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                connectNulls={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1e293b',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: '#fff'
                                }}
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
