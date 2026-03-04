'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { fadeInUpVariant, viewportConfig } from './animation-constants'
import { VideoModal } from '@/components/ui/video-modal'
import Image from 'next/image'

export function DemoVideo() {
    const [isModalOpen, setIsModalOpen] = useState(false)

    // REPLACE THIS WITH YOUR ACTUAL YOUTUBE VIDEO ID
    const YOUTUBE_VIDEO_ID = "dQw4w9WgXcQ" // Placeholder

    return (
        <section className="relative py-28 overflow-hidden bg-[#0f172a] flex flex-col items-center border-t border-white/5">
            {/* Subtle background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

            <div className="container mx-auto px-6 md:px-8 max-w-[900px] relative z-10 text-center">
                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                    className="flex flex-col items-center"
                >
                    {/* Headers */}
                    <h2 className="text-4xl md:text-5xl lg:text-5xl font-bold text-white mb-4 tracking-tight">
                        See HopeRising In Action
                    </h2>
                    <p className="text-lg md:text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                        A quick 60-second walkthrough of the recovery system.
                    </p>

                    {/* Thumbnail Container */}
                    <div className="relative group w-full cursor-pointer">
                        {/* Custom Animated Glow Border on Hover */}
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[30px] opacity-0 group-hover:opacity-40 blur transition-opacity duration-500 border border-white/10" />

                        {/* Interactive Thumbnail */}
                        <motion.div
                            whileHover={{ scale: 1.03 }}
                            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                            onClick={() => setIsModalOpen(true)}
                            className="relative overflow-hidden rounded-[28px] bg-[#111827] border border-white/10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] aspect-video w-full flex items-center justify-center transform-gpu"
                        >
                            {/* Replace this src with your actual thumbnail: /video-thumbnail.jpg */}
                            <Image
                                src="/dashboard-preview.jpg"
                                alt="HopeRising Demo Video Thumbnail"
                                fill
                                className="object-cover object-top opacity-60 group-hover:opacity-70 transition-opacity duration-500"
                                sizes="(max-width: 900px) 100vw, 900px"
                            />

                            {/* Dark Overlay gradient for contrast */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent mix-blend-multiply" />

                            {/* Center Play Button Graphic */}
                            <motion.div
                                className="relative z-20 flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.1)] group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300"
                                animate={{ y: [0, -4, 0] }}
                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                            >
                                <div className="ml-1 w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-white border-b-[12px] border-b-transparent drop-shadow-md" />
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Micro-copy below thumbnail */}
                    <p className="mt-6 text-sm text-slate-500 font-medium uppercase tracking-widest opacity-70">
                        Private. Anonymous. Science-Based.
                    </p>

                </motion.div>
            </div>

            {/* Injected Lazy Modal */}
            <VideoModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                videoId={YOUTUBE_VIDEO_ID}
            />
        </section>
    )
}
