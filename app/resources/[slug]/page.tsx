import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getPublishedArticle } from '@/lib/published-recovery-articles'

type ArticlePageProps = { params: Promise<{ slug: string }> }

export const dynamic = 'force-dynamic'
const readArticle = cache(getPublishedArticle)

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
    const article = await readArticle((await params).slug)
    return article
        ? { title: article.title + ' | HopeRising', description: article.summary }
        : {}
}

export default async function ArticlePage({ params }: ArticlePageProps) {
    const article = await readArticle((await params).slug)
    if (!article) notFound()

    return (
        <main className="min-h-screen bg-[#0f172a] px-6 py-14 text-slate-100">
            <div className="mx-auto max-w-3xl">
                <Link href="/resources" className="font-medium text-indigo-300 hover:text-white">
                    Back to the Library
                </Link>
                <article className="mt-6">
                    <h1 className="text-4xl font-bold tracking-tight text-white">{article.title}</h1>
                    <p className="mt-4 text-lg text-slate-400">{article.summary}</p>
                    <div className="mt-8 whitespace-pre-wrap leading-8 text-slate-200">{article.body}</div>
                </article>
            </div>
        </main>
    )
}
