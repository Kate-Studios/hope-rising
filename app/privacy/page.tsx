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
                <p className="text-slate-400 text-sm mb-12">Last updated: December 16, 2026</p>

                <div className="space-y-10 text-slate-300 leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">1. Data We Collect</h2>
                        <p>HopeRising collects your email address and any display name you provide. It stores the information you enter, including journal entries, urge logs, daily check-ins, and recovery goals. The app also records program activity and recovery progress as you use it.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Data</h2>
                        <p>We use this information to sign you in, save and display your entries, and show your progress and patterns over time.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">3. Data Storage</h2>
                        <p>HopeRising uses Firebase, a Google service, for sign-in and storage of account and recovery records. Vercel hosts the website. Your recovery records are linked to your HopeRising account.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">4. Account Information</h2>
                        <p>Your account requires an email address. You choose what details to include in your journal, urge notes, and check-ins.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">5. Data Requests</h2>
                        <p>To request access to your data, a correction, or deletion of your account and associated data, email <a href="mailto:admin@katestudiosllc.com" className="text-indigo-400 hover:text-indigo-300">admin@katestudiosllc.com</a>.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">6. Browser Storage and Analytics</h2>
                        <p>HopeRising uses browser storage to maintain your sign-in session. Google Analytics is disabled by default in the web app.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-4">7. Contact</h2>
                        <p>For privacy questions, email <a href="mailto:admin@katestudiosllc.com" className="text-indigo-400 hover:text-indigo-300">admin@katestudiosllc.com</a>.</p>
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
