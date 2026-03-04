'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, PlayCircle, Shield, BarChart3, Activity } from 'lucide-react'
import Image from 'next/image'
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { fadeInUpVariant, fadeInUpMobile, buttonClickVariant, floatingVariant, viewportConfig } from './animation-constants'
import { useRef } from 'react'
import { useMobile } from '@/hooks/use-mobile'

export function Hero() {
    const containerRef = useRef(null)
    const isMobile = useMobile()

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end start"]
    })

    const mouseX = useMotionValue(0)
    const mouseY = useMotionValue(0)
    const mouseXSpring = useSpring(mouseX, { stiffness: 300, damping: 30 })
    const mouseYSpring = useSpring(mouseY, { stiffness: 300, damping: 30 })
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["4deg", "-4deg"])
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-4deg", "4deg"])

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const width = rect.width
        const height = rect.height
        const mouseXPos = e.clientX - rect.left
        const mouseYPos = e.clientY - rect.top
        const xPct = mouseXPos / width - 0.5
        const yPct = mouseYPos / height - 0.5
        mouseX.set(xPct)
        mouseY.set(yPct)
    }

    const handleMouseLeave = () => {
        mouseX.set(0)
        mouseY.set(0)
    }

    // Disable parallax on mobile
    const y = useTransform(scrollYProgress, [0, 1], isMobile ? [0, 0] : [0, 200])
    const opacity = useTransform(scrollYProgress, [0, 0.5], isMobile ? [1, 1] : [1, 0])

    // Choose variant based on device
    const mainVariant = isMobile ? fadeInUpMobile : fadeInUpVariant

    return (
        <section ref={containerRef} className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden bg-[#0f172a]">
            {/* --- STUDIO LIGHTING BACKGROUND --- */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Main Spotlight - Reduced blur on mobile */}
                <div className={`absolute top-[-10%] left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-indigo-600/20 opacity-40 rounded-full mix-blend-screen ${isMobile ? 'blur-[60px]' : 'blur-[140px]'}`} />

                {/* Secondary Ambient Light (Purple) */}
                <div className={`absolute top-[20%] right-[-10%] w-[800px] h-[800px] bg-purple-600/10 opacity-30 rounded-full mix-blend-screen ${isMobile ? 'blur-[50px]' : 'blur-[120px]'}`} />

                {/* Secondary Ambient Light (Teal) */}
                <div className={`absolute  bottom-[-10%] left-[-10%] w-[800px] h-[800px] bg-teal-600/10 opacity-20 rounded-full mix-blend-screen ${isMobile ? 'blur-[50px]' : 'blur-[120px]'}`} />

                {/* Noise Texture Overlay */}
                <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />

                {/* Grid Pattern (Subtle) */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0" />
            </div>

            <div className="container mx-auto px-6 md:px-8 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

                    {/* --- LEFT CONTENT --- */}
                    <motion.div
                        variants={mainVariant}
                        initial="hidden"
                        whileInView="visible"
                        viewport={viewportConfig}
                        className="text-left space-y-10 max-w-2xl relative z-10"
                    >
                        {/* High-End Chip */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: isMobile ? 0 : 0.2, duration: isMobile ? 0.3 : 0.5 }}
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-semibold text-indigo-300 backdrop-blur-md shadow-lg hover:bg-white/[0.05] transition-colors cursor-default"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className={`absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75 ${!isMobile && 'animate-ping'}`}></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                            </span>
                            Build the New You
                        </motion.div>

                        {/* Cinematic Headline */}
                        <h1 className="text-5xl md:text-7xl font-bold text-white leading-[1.05] tracking-tight">
                            <span className="block text-slate-200">Quit Porn.</span>
                            <span className={`block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 pb-2 ${!isMobile && 'animate-gradient-x'}`}>
                                Reboot Your Brain.
                            </span>
                            <span className="block text-slate-200">Recover Control.</span>
                        </h1>

                        {/* Subtext */}
                        <p className="text-lg md:text-xl text-slate-400 max-w-lg leading-relaxed font-light">
                            The first science-based recovery system designed for men who are ready to stop fighting alone. Private, calm, and effective.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-5 pt-4 relative z-20">
                            <Link href="/signup">
                                <motion.div variants={buttonClickVariant} whileHover={isMobile ? undefined : "hover"} whileTap="tap">
                                    <Button
                                        size="lg"
                                        className="relative h-14 px-10 text-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_40px_rgba(124,58,237,0.6)] transition-all duration-300 group overflow-hidden border border-white/10"
                                    >
                                        <span className="relative z-10 flex items-center">
                                            Start Recovery Now
                                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform text-indigo-200 group-hover:text-white" />
                                        </span>
                                        {/* Shimmer Effect - Desktop only */}
                                        {!isMobile && (
                                            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/40 to-transparent z-0" />
                                        )}
                                    </Button>
                                </motion.div>
                            </Link>

                            <Link href="#how-it-works">
                                <motion.div variants={buttonClickVariant} whileHover={isMobile ? undefined : "hover"} whileTap="tap">
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="h-14 px-8 text-lg border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-white rounded-full backdrop-blur-md transition-all duration-300 group hover:border-white/20"
                                    >
                                        <PlayCircle className="mr-2 h-5 w-5 text-slate-400 group-hover:text-white transition-colors group-hover:scale-110 duration-300" />
                                        How It Works
                                    </Button>
                                </motion.div>
                            </Link>
                        </div>

                        {/* Social Proof */}
                        <div className="flex items-center gap-6 pt-6 border-t border-white/5">
                            <div className="flex -space-x-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className={`h-12 w-12 rounded-full border-4 border-[#0a0a0a] bg-slate-800 flex items-center justify-center overflow-hidden relative shadow-lg`}>
                                        {/* Placeholder Avatars with Gradients */}
                                        <div className={`absolute inset-0 bg-gradient-to-br ${i === 1 ? 'from-blue-400 to-indigo-600' :
                                            i === 2 ? 'from-purple-400 to-pink-600' :
                                                i === 3 ? 'from-teal-400 to-green-600' :
                                                    'from-orange-400 to-red-600'
                                            }`} />
                                        <span className="text-[10px] font-bold text-white/50 relative z-10">{String.fromCharCode(64 + i)}</span>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <div className="flex items-center gap-1 mb-1">
                                    {[1, 2, 3, 4, 5].map(i => <motion.div key={i} initial={isMobile ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + (i * 0.05) }} className="h-4 w-4 text-yellow-500 fill-current"><svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg></motion.div>)}
                                </div>
                                <div className="text-sm text-slate-400">
                                    <span className="text-white font-bold">10,000+ Members</span> reclaiming focus.
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* --- RIGHT CONTENT (HQ DASHBOARD IMAGE) --- */}
                    <motion.div
                        style={{ y, opacity }}
                        className="relative hidden lg:block perspective-1000"
                    >
                        {/* Custom Fade-in & Float wrapper */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <motion.div
                                animate={{ y: [0, -12, 0] }}
                                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                            >
                                <motion.div
                                    onMouseMove={handleMouseMove}
                                    onMouseLeave={handleMouseLeave}
                                    style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
                                    whileHover={{ scale: 1.12, filter: "blur(0px) brightness(1.1)", boxShadow: "0 50px 140px rgba(124,92,255,0.4), 0 0 80px rgba(139,92,246,0.25)" }}
                                    initial={{ filter: "blur(0.5px) brightness(0.92)", scale: 1.08 }}
                                    animate={{
                                        filter: "blur(0.5px) brightness(0.92)",
                                        scale: 1.08,
                                        boxShadow: [
                                            "0 40px 120px rgba(124,92,255,0.2), 0 0 40px rgba(139,92,246,0.1)",
                                            "0 40px 120px rgba(124,92,255,0.35), 0 0 60px rgba(139,92,246,0.2)",
                                            "0 40px 120px rgba(124,92,255,0.2), 0 0 40px rgba(139,92,246,0.1)"
                                        ]
                                    }}
                                    transition={{
                                        duration: 0.5,
                                        ease: [0.25, 0.46, 0.45, 0.94],
                                        boxShadow: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                                    }}
                                    className="relative z-10 rounded-[24px] border border-white/10 bg-[#0f172a]/90 shadow-[0_40px_120px_rgba(124,92,255,0.25)] overflow-hidden contrast-105 cursor-pointer"
                                >
                                    {/* Noise Text Overlay */}
                                    <div className="absolute inset-0 z-20 pointer-events-none mix-blend-overlay opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />

                                    {/* Image Container */}
                                    <div className="relative aspect-[16/10] w-full bg-[#111827]">
                                        <Image
                                            src="/dashboard-preview.jpg"
                                            alt="HopeRising Dashboard Preview"
                                            fill
                                            className="object-cover object-left-top"
                                            priority
                                            sizes="(max-width: 1280px) 50vw, 800px"
                                        />
                                    </div>

                                    {/* Hover Shine Effect */}
                                    <motion.div
                                        className="absolute inset-0 z-30 pointer-events-none"
                                        initial={{ opacity: 0 }}
                                        whileHover={{ opacity: 1 }}
                                        transition={{ duration: 0.4 }}
                                        style={{ background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 55%, transparent 60%)" }}
                                    />

                                    {/* Subtle Overlay Glow */}
                                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 via-transparent to-indigo-500/5 pointer-events-none z-10" />
                                </motion.div>
                            </motion.div>
                        </motion.div>

                        {/* Ambient Radial Blur Behind Dashboard */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-purple-600/15 blur-[120px] -z-10 rounded-full pointer-events-none" />
                    </motion.div>

                </div>
            </div>
        </section>
    )
}
