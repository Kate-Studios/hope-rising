'use client'

import { motion } from 'framer-motion'
import { fadeInUpVariant, viewportConfig } from './animation-constants'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
    {
        q: "Do I need an account?",
        a: "Yes. Sign in to save your journal entries, urge logs, and recovery progress to your account.",
    },
    {
        q: "How does the 7-day reset work?",
        a: "It's a guided introduction to urge surfing and trigger identification. It's designed to give you a quick win.",
    },
    {
        q: "Can I cancel my Pro subscription?",
        a: "Anytime. No questions asked. You can do it directly from your settings.",
    },
    {
        q: "Is this a replacement for therapy?",
        a: "No. HopeRising is a self-help tool utilizing CBT principles. For severe addiction, please seek professional help.",
    },
    {
        q: "What methods do you use?",
        a: "HopeRising offers a guided program, daily check-ins, and tools for noticing triggers and building healthier routines.",
    },
    {
        q: "Do I have to give up porn forever?",
        a: "Our goal is to help you break the cycle of compulsive use. For some, that means lifelong abstinence. For others, it's about regaining control. The mandatory first step for anyone is a 30-day reset.",
    },
    {
        q: "What if I relapse?",
        a: "A slip is a common part of the recovery journey. HopeRising's urge tracker and daily journal are specifically designed to help you analyze slips as data, remove the shame, and build a stronger system for next time.",
    },
]

export function FAQ() {
    return (
        <section id="faq" className="py-24 bg-[#0f172a] border-t border-white/5">
            <div className="container mx-auto px-6 md:px-8 max-w-2xl">
                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                >
                    <h2 className="text-3xl font-semibold text-white mb-12 text-center">
                        Questions?
                    </h2>
                </motion.div>

                <motion.div
                    variants={fadeInUpVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportConfig}
                >
                    <Accordion type="single" collapsible className="w-full">
                        {faqs.map((faq, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="border-white/10 mb-4 px-4 bg-[#111827] rounded-xl">
                                <AccordionTrigger className="text-slate-200 hover:text-purple-400 hover:no-underline">{faq.q}</AccordionTrigger>
                                <AccordionContent className="text-slate-400">
                                    {faq.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </motion.div>
            </div>
        </section>
    )
}
