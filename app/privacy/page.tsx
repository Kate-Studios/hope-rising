import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

export default function PrivacyPage() {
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
                <h1 className="text-4xl font-bold text-white mb-4">Privacy Policy</h1>
                <p className="text-slate-400 text-sm mb-12">Last updated: March 4, 2026</p>

                <div className="space-y-10 text-slate-300 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">1. Data We Collect</h2>
                        <p>HopeRising collects only what is necessary to provide you with recovery support services. This includes your email address (used for account authentication), and the recovery data you voluntarily enter — such as urge logs, journal entries, and streak counts.</p>
                        <p className="mt-3">We do not collect your name, phone number, or payment card details directly. Payment information is handled securely by our payment processor (Stripe) and is never stored on our servers.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Data</h2>
                        <p>Your data is used exclusively to provide and improve HopeRising services:</p>
                        <ul className="list-disc list-inside mt-3 space-y-2 text-slate-400">
                            <li>Authenticating your account and maintaining your session</li>
                            <li>Displaying your personal recovery stats, streaks, and journals</li>
                            <li>Generating personalized program recommendations</li>
                            <li>Improving the platform through anonymized, aggregated analytics</li>
                        </ul>
                        <p className="mt-3">We do not sell, rent, or share your personal data with third parties for marketing purposes.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">3. Data Storage &amp; Security</h2>
                        <p>All data is stored using Firebase (Google Cloud infrastructure) with 256-bit AES encryption at rest and TLS 1.3 in transit. Your recovery data is associated only with your anonymous user ID — not your real-world identity.</p>
                        <p className="mt-3">We implement industry-standard security practices including access controls, audit logging, and regular security reviews.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">4. Anonymous Usage</h2>
                        <p>HopeRising is designed to be as private as possible. You can use the platform without entering your real name. Your recovery journey is your own — we treat it with the discretion it deserves.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">5. Your Rights (GDPR &amp; CCPA)</h2>
                        <p>You have the right to access, correct, or delete your personal data at any time. You can request data deletion by emailing <a href="mailto:admin@katestudiosllc.com" className="text-indigo-400 hover:text-indigo-300">admin@katestudiosllc.com</a>. We will process your request within 30 days.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">6. Cookies</h2>
                        <p>We use only essential, functional cookies to maintain your logged-in session. We do not use advertising cookies or third-party tracking cookies.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">7. Contact</h2>
                        <p>For any privacy-related questions or requests, contact us at: <a href="mailto:admin@katestudiosllc.com" className="text-indigo-400 hover:text-indigo-300">admin@katestudiosllc.com</a></p>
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
