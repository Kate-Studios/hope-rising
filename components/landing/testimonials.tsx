'use client'

import { motion } from 'framer-motion'
import { fadeInUpVariant, viewportConfig } from './animation-constants'
import { Card } from '@/components/ui/card'
import { Star, Quote } from 'lucide-react'

const testimonials = [
    {
        quote: "I've tried counting days on a whiteboard and I've tried every site blocker. HopeRising is the only system that actually rewired how I look at my triggers. 90 days clean and never looking back.",
        author: "Marcus T.",
        age: 28,
        rating: 5,
    },
    {
        quote: "The 7-day reset was a game changer. The daily journal prompts forced me to confront why I was actually turning to porn—stress, not desire. This app gave me my energy and my marriage back.",
        author: "David R.",
        age: 34,
        rating: 5,
    },
    {
        quote: "Finally a recovery tool that doesn't feel like a depressing medical clinic. The dashboard feels like a premium productivity app. Tracking my urges here actually makes me feel strong.",
        author: "Alex C.",
        age: 25,
        rating: 5,
    },
    {
        quote: "I've spent hundreds on therapy and generic self-help books. The urge logging framework in HopeRising is better than any of it. It takes the shame out of it and turns it into data.",
        author: "James H.",
        age: 41,
        rating: 5,
    }
]

export function Testimonials() {
    return (
        <section className="py-24 bg-[#0F172A] relative overflow-hidden border-t border-white/5">
            {/* Background ambient glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-6 relative z-10">
                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center rounded-full border border-yellow-500/20 bg-yellow-500/10 px-3 py-1 text-xs font-medium text-yellow-300 mb-6">
                        <Star className="h-3 w-3 mr-2 fill-yellow-400 text-yellow-400" />
                        Rated 4.9/5 by 10,000+ Men
                    </div>
                    <h2 className="text-3xl font-bold text-white md:text-5xl mb-4">
                        Real Men. Real Recovery.
                    </h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">
                        Don't just take our word for it. Here's what happens when you finally commit to a systemic approach to recovery.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                    {testimonials.map((test, i) => (
                        <motion.div
                            key={i}
                            variants={fadeInUpVariant}
                            initial="hidden"
                            whileInView="visible"
                            viewport={viewportConfig}
                            transition={{ delay: i * 0.1 }}
                        >
                            <Card className="h-full p-6 border-slate-800 bg-[#111827]/80 backdrop-blur-sm relative hover:border-indigo-500/30 transition-colors duration-300">
                                <Quote className="absolute top-6 right-6 h-8 w-8 text-white/5 rotate-180" />
                                <div className="flex gap-1 mb-4">
                                    {[...Array(test.rating)].map((_, i) => (
                                        <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                                    ))}
                                </div>
                                <p className="text-slate-300 text-sm leading-relaxed mb-6 font-light">
                                    &quot;{test.quote}&quot;
                                </p>
                                <div className="mt-auto flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-inner">
                                        {test.author.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="text-white font-medium text-sm">{test.author}</div>
                                        <div className="text-slate-500 text-xs">Age {test.age}</div>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
