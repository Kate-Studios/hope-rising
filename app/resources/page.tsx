import type { Metadata } from 'next'
import Link from 'next/link'
import { listPublishedArticles } from '@/lib/published-recovery-articles'

export const metadata: Metadata = {
    title: 'Recovery Library | HopeRising',
    description: 'Practical guides for recognizing triggers, responding to urges, and reflecting after setbacks.',
}

export const dynamic = 'force-dynamic'

export default async function ResourcesPage() {
    const articles = await listPublishedArticles()
    const featured = articles[0]

    return (
        <main className="min-h-screen bg-[#0f172a] text-slate-100">
            <section className="relative overflow-hidden border-b border-white/10">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.3),transparent_65%)]" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] bg-[size:40px_40px]" />
                <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
                    <div>
                        <Link href="/" className="text-sm font-medium text-indigo-300 hover:text-white">Back to HopeRising</Link>
                        <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-6xl">
                            Recovery <span className="bg-gradient-to-r from-indigo-300 to-purple-400 bg-clip-text text-transparent">Library</span>
                        </h1>
                        <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">
                            Find practical guides for understanding your triggers, getting through urges, and moving forward after a setback. Read at your own pace.
                        </p>
                        <a href="#articles" className="mt-8 inline-flex rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-500 hover:shadow-indigo-500/50">
                            Browse articles
                        </a>
                    </div>
                    {featured && (
                        <article className="rounded-3xl border border-indigo-400/30 bg-slate-900/90 p-7 shadow-2xl shadow-indigo-900/40">
                            <p className="text-sm font-medium text-indigo-300">Featured guide</p>
                            <h2 className="mt-3 text-3xl font-semibold text-white">{featured.title}</h2>
                            <p className="mt-3 text-slate-300">{featured.summary}</p>
                            <Link href={'/resources/' + featured.slug} className="mt-6 inline-flex rounded-full border border-white/15 px-5 py-2.5 font-medium text-white transition hover:border-indigo-400 hover:bg-indigo-500/10">
                                Read the guide
                            </Link>
                        </article>
                    )}
                </div>
            </section>
            <section id="articles" className="mx-auto max-w-7xl px-6 py-14">
                <h2 className="text-3xl font-semibold text-white">Articles</h2>
                {articles.length === 0 && <p className="mt-4 text-slate-300">The first guides are being prepared.</p>}
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {articles.map(article => (
                        <Link key={article.slug} href={'/resources/' + article.slug} className="rounded-2xl border border-white/10 bg-slate-900 p-6 transition hover:border-indigo-400/60 hover:bg-indigo-950/40">
                            <h3 className="text-xl font-semibold text-white">{article.title}</h3>
                            <p className="mt-2 leading-relaxed text-slate-300">{article.summary}</p>
                        </Link>
                    ))}
                </div>
            </section>
        </main>
    )
}
