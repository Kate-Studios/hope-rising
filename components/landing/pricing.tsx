'use client'

import { motion } from 'framer-motion'
import { fadeInUpVariant, viewportConfig, cardHoverVariant } from './animation-constants'
import { Check, X, Sparkles, Activity, Brain, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export function Pricing({ inDashboard = false }: { inDashboard?: boolean }) {
    return (
        <section className={inDashboard ? "py-8" : "py-32 border-t border-white/5"} id="pricing">
            <div className="container mx-auto px-6 md:px-8">
                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                >
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-semibold text-white mb-4">
                            Simple Pricing
                        </h2>
                        <p className="text-slate-400 mb-2">Invest in your freedom.</p>
                        <p className="text-indigo-400 font-medium text-sm md:text-base">Start free. Pro and Supporter are coming soon.</p>
                    </div>
                </motion.div>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {/* Free Plan */}
                    <motion.div
                        variants={fadeInUpVariant}
                        initial="hidden"
                        whileInView="visible"
                        whileHover="hover"
                        viewport={viewportConfig}
                    >
                        <motion.div
                            variants={cardHoverVariant}
                            style={{ backfaceVisibility: 'hidden', WebkitFontSmoothing: 'subpixel-antialiased' }}
                            className="h-full p-8 rounded-3xl border border-white/10 bg-[#111827] flex flex-col hover:border-white/20 transition-colors relative overflow-hidden"
                        >
                            <div className="mb-6 text-center">
                                <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
                                <p className="text-indigo-300 font-medium text-sm">$0 &middot; Free forever</p>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> 7-day guided recovery program</li>
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> Urge tracking</li>
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> Trigger awareness</li>
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> Daily habit basics</li>
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> Journaling & reflection</li>
                                <li className="flex items-start text-slate-300"><Check className="h-5 w-5 text-indigo-400 mr-3 shrink-0" /> Progress without pressure</li>
                            </ul>

                            <div className="mt-auto">
                                <p className="text-slate-500 text-xs text-center mb-4">No credit card. No time limit.</p>
                                {inDashboard ? <p className="text-center text-sm text-indigo-300">Available now</p> : (
<Link href="/signup">
                                    <Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/10 h-12 rounded-xl">
                                        Start Free Reset
                                    </Button>
                                </Link>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>


                    {/* Paid Plan */}
                    <motion.div
                        variants={fadeInUpVariant}
                        initial="hidden"
                        whileInView="visible"
                        whileHover="hover"
                        viewport={viewportConfig}
                    >
                        <motion.div
                            style={{ backfaceVisibility: 'hidden', WebkitFontSmoothing: 'subpixel-antialiased' }}
                            className="relative h-full p-8 rounded-3xl border border-purple-500/50 bg-[#111827] shadow-[0_0_50px_rgba(124,58,237,0.15)] flex flex-col overflow-hidden z-10"
                        >
                            {/* Soft Purple Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-b from-purple-500-[0.03] to-transparent pointer-events-none" />

                            <div className="absolute top-0 inset-x-0 flex justify-center -mt-0">
                                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold px-5 py-1.5 rounded-b-xl shadow-lg shadow-purple-900/50 z-20 uppercase tracking-wider">
                                    Coming soon
                                </div>
                            </div>

                            <div className="mb-6 relative z-10 text-center mt-6">
                                <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
                                <div className="flex flex-col items-center justify-center gap-1 mb-2">
                                    <p className="text-4xl font-bold text-white">$7.99<span className="text-base font-medium text-slate-400"> / month</span></p>
                                    <p className="text-sm text-indigo-300">$59.99 / year</p>
                                </div>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1 relative z-10">
                                <li className="flex items-start text-white"><Sparkles className="h-5 w-5 text-purple-400 mr-3 shrink-0" /> 30-day guided recovery program</li>
                                <li className="flex items-start text-white"><Activity className="h-5 w-5 text-purple-400 mr-3 shrink-0" /> Daily tasks & auto progress tracking</li>
                                <li className="flex items-start text-white"><Brain className="h-5 w-5 text-purple-400 mr-3 shrink-0" /> Deep relapse & trigger insights</li>
                                <li className="flex items-start text-white"><BarChart3 className="h-5 w-5 text-purple-400 mr-3 shrink-0" /> Advanced analytics & streaks</li>
                            </ul>

                            <p className="mt-auto rounded-xl border border-purple-500/40 py-4 text-center font-medium text-purple-200">Coming soon</p>

                            {/* Hover Glow Effect */}
                            <div className="absolute inset-0 bg-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        </motion.div>
                    </motion.div>
                    <motion.div
                        variants={fadeInUpVariant}
                        initial="hidden"
                        whileInView="visible"
                        whileHover="hover"
                        viewport={viewportConfig}
                    >
                        <motion.div
                            variants={cardHoverVariant}
                            className="flex h-full flex-col rounded-3xl border border-white/10 bg-[#111827] p-8 transition-colors hover:border-white/20"
                        >
                            <div className="mb-6 text-center">
                                <h3 className="mb-2 text-2xl font-bold text-white">Supporter</h3>
                                <p className="text-4xl font-bold text-white">$4.99<span className="text-base font-medium text-slate-400"> / month</span></p>
                                <p className="text-sm text-indigo-300">$49.99 / year</p>
                            </div>
                            <ul className="mb-8 flex-1 space-y-4">
                                <li className="flex items-start text-slate-300"><Check className="mr-3 h-5 w-5 shrink-0 text-indigo-400" /> Same recovery features as Free</li>
                                <li className="flex items-start text-slate-300"><Check className="mr-3 h-5 w-5 shrink-0 text-indigo-400" /> Optional support to help keep HopeRising available</li>
                            </ul>
                            <p className="mt-auto rounded-xl border border-white/10 py-4 text-center font-medium text-slate-300">Coming soon</p>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Social Proof Text */}
                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                    className="mt-16 text-center"
                >
                    <p className="text-slate-400 font-medium flex items-center justify-center gap-2">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        Start with the free 7-day guided program.
                    </p>
                </motion.div>
            </div>
        </section>
    )
}
