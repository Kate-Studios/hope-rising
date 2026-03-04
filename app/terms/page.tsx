import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-100">
            {/* Header */}
            <header className="border-b border-white/5 bg-[#0F172A]/70 backdrop-blur-md">
                <div className="container mx-auto flex h-20 items-center justify-between px-6">
                    <Link href="/" className="flex items-center space-x-3 group">
                        <ShieldAlert className="h-7 w-7 text-indigo-400" />
                        <span className="text-xl font-bold tracking-tight text-white">HopeRising</span>
                    </Link>
                    <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">← Back to Home</Link>
                </div>
            </header>

            {/* Content */}
            <main className="container mx-auto px-6 py-24 max-w-3xl">
                <h1 className="text-4xl font-bold text-white mb-4">Terms of Service</h1>
                <p className="text-slate-400 text-sm mb-12">Last updated: March 4, 2026</p>

                <div className="space-y-10 text-slate-300 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">1. Acceptance of Terms</h2>
                        <p>By creating an account or using HopeRising (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">2. Description of Service</h2>
                        <p>HopeRising is a digital self-help platform providing tools for habit tracking, urge logging, journaling, and recovery education. The Service is designed to supplement — not replace — professional medical or psychological treatment.</p>
                        <p className="mt-3 text-amber-400/80 text-sm">⚠️ HopeRising is not a medical service, therapy provider, or crisis intervention service. If you are experiencing a mental health emergency, please contact a licensed professional or emergency services immediately.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">3. User Accounts</h2>
                        <p>You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information when creating your account and to keep it updated. You may not share your account with others or create accounts for impersonation purposes.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">4. Subscriptions &amp; Payments</h2>
                        <p>HopeRising offers a Free plan and a paid Pro plan. Pro subscriptions are billed monthly or annually. All payments are processed securely via Stripe. You may cancel your subscription at any time from your account settings, effective at the end of the current billing period. We do not offer refunds for partial billing periods.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">5. Acceptable Use</h2>
                        <p>You agree not to use HopeRising to:</p>
                        <ul className="list-disc list-inside mt-3 space-y-2 text-slate-400">
                            <li>Violate any applicable law or regulation</li>
                            <li>Harm, threaten, or harass other users</li>
                            <li>Attempt to gain unauthorized access to our systems</li>
                            <li>Use the Service for commercial purposes without written permission</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">6. Intellectual Property</h2>
                        <p>All content, branding, software, and materials within HopeRising are owned by HopeRising Labs Inc. and protected by copyright law. You may not reproduce, distribute, or create derivative works without written permission.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">7. Disclaimer of Warranties</h2>
                        <p>The Service is provided &quot;as is&quot; without warranties of any kind. HopeRising Labs Inc. makes no warranty regarding the effectiveness of any recovery program, the accuracy of educational content, or the uninterrupted availability of the Service.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">8. Limitation of Liability</h2>
                        <p>To the maximum extent permitted by law, HopeRising Labs Inc. shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service. Our total liability shall not exceed the amounts paid by you in the 12 months prior to the claim.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">9. Changes to Terms</h2>
                        <p>We may update these Terms periodically. We will notify you of material changes via email or in-app notification. Continued use of the Service after changes constitutes acceptance of the updated Terms.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">10. Contact</h2>
                        <p>For questions about these Terms, contact us at: <a href="mailto:support@hoperising.app" className="text-indigo-400 hover:text-indigo-300">support@hoperising.app</a></p>
                    </section>
                </div>
            </main>

            <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-600">
                <p>© {new Date().getFullYear()} HopeRising Labs Inc. All rights reserved.</p>
                <div className="flex items-center justify-center gap-4 mt-2">
                    <Link href="/privacy" className="hover:text-slate-400 transition-colors">Privacy Policy</Link>
                    <Link href="/terms" className="hover:text-slate-400 transition-colors">Terms of Service</Link>
                </div>
            </footer>
        </div>
    )
}
