'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { collection, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'
import { db } from '@/lib/firebase/client'
import { articleSlug, starterArticles, type Article } from '@/lib/recovery-articles'

const emptyArticle: Article = { title: '', summary: '', body: '', featured: false }
const inputStyle = 'mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white'
const buttonStyle = 'rounded-lg border border-slate-600 px-4 py-2 font-medium hover:bg-slate-800 disabled:opacity-50'

export function RecoveryArticleEditor() {
    const [drafts, setDrafts] = useState<(Article & { slug: string })[]>([])
    const [article, setArticle] = useState(emptyArticle)
    const [slug, setSlug] = useState('')
    const [editing, setEditing] = useState(false)
    const [preview, setPreview] = useState(false)
    const [busy, setBusy] = useState(false)
    const [ready, setReady] = useState(false)
    const [message, setMessage] = useState('')

    useEffect(() => onSnapshot(collection(db, 'recovery_article_drafts'), snapshot => {
        setDrafts(snapshot.docs.map(record => ({ ...(record.data() as Article), slug: record.id })))
        setReady(true)
    }, () => {
        setReady(false)
        setMessage('Could not load drafts. Check that the Recovery Library rules are deployed.')
    }), [])

    function openDraft(nextSlug: string, draft: Article, existing: boolean) {
        setSlug(nextSlug)
        setArticle({ title: draft.title, summary: draft.summary, body: draft.body, featured: draft.featured })
        setEditing(existing)
        setPreview(false)
        setMessage('')
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy || !ready) return

        const target = slug.trim()
        const submitter = (event.nativeEvent as SubmitEvent).submitter
        const publish = submitter instanceof HTMLButtonElement && submitter.value === 'publish'
        const draft = {
            ...article,
            title: article.title.trim(),
            summary: article.summary.trim(),
            body: article.body.trim(),
        }

        if (!articleSlug.test(target) || target.length > 80 || !draft.title || (publish && (!draft.summary || !draft.body))) {
            setMessage('Use a lowercase link name with hyphens and enter a title. Publishing also requires a summary and article text.')
            return
        }

        if (!editing && drafts.some(item => item.slug === target)) {
            setMessage('That link name is already in use. Open its saved draft to edit it.')
            return
        }

        setBusy(true)
        setMessage('')
        try {
            const draftRef = doc(db, 'recovery_article_drafts', target)
            if (publish) {
                const batch = writeBatch(db)
                batch.set(draftRef, draft)
                batch.set(doc(db, 'recovery_articles', target), draft)
                if (draft.featured) {
                    batch.set(doc(db, 'recovery_library', 'featured'), { slug: target })
                }
                await batch.commit()
            } else {
                await setDoc(draftRef, draft)
            }

            setSlug(target)
            setEditing(true)
            setMessage(publish ? 'Article published at /resources/' + target : 'Draft saved.')
        } catch {
            setMessage('The article could not be saved. Check your connection and try again.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <section className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8">
            <h2 className="text-2xl font-semibold">Recovery Library articles</h2>
            <p className="text-slate-300">Save drafts privately. Publish when an article is ready for everyone to read.</p>

            <fieldset disabled={busy || !ready} className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm font-medium">Saved drafts</legend>
                <button type="button" className={buttonStyle} onClick={() => openDraft('', emptyArticle, false)}>New article</button>
                {drafts.map(draft => (
                    <button type="button" key={draft.slug} className={buttonStyle} onClick={() => openDraft(draft.slug, draft, true)}>
                        {draft.title}
                    </button>
                ))}
            </fieldset>

            <fieldset disabled={busy || !ready} className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm font-medium">Starter drafts</legend>
                {Object.entries(starterArticles)
                    .filter(([key]) => !drafts.some(draft => draft.slug === key))
                    .map(([key, draft]) => (
                        <button type="button" key={key} className={buttonStyle} onClick={() => openDraft(key, draft, false)}>
                            {draft.title}
                        </button>
                    ))}
            </fieldset>

            <form onSubmit={save}>
                <fieldset disabled={busy || !ready} className="space-y-4">
                    <label className="block">Title
                        <input className={inputStyle} value={article.title} onChange={event => setArticle({ ...article, title: event.target.value })} required maxLength={120} />
                    </label>
                    <label className="block">Link name
                        <input className={inputStyle} value={slug} onChange={event => setSlug(event.target.value)} readOnly={editing} required maxLength={80} placeholder="recognizing-triggers" />
                    </label>
                    <label className="block">Summary
                        <textarea className={inputStyle} value={article.summary} onChange={event => setArticle({ ...article, summary: event.target.value })} maxLength={300} rows={2} />
                    </label>
                    <label className="block">Article text
                        <textarea className={inputStyle} value={article.body} onChange={event => setArticle({ ...article, body: event.target.value })} maxLength={24000} rows={12} />
                    </label>
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={article.featured} onChange={event => setArticle({ ...article, featured: event.target.checked })} />
                        Make this the featured guide when published
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button type="submit" value="draft" className={buttonStyle}>Save draft</button>
                        <button type="button" className={buttonStyle} onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview draft'}</button>
                        <button type="submit" value="publish" className="rounded-lg bg-indigo-600 px-4 py-2 font-medium hover:bg-indigo-500 disabled:opacity-50">Publish article</button>
                    </div>
                </fieldset>
            </form>

            <p role="status" className="text-slate-300">{message}</p>
            {preview && (
                <article className="space-y-3 border-t border-slate-700 pt-5">
                    <h3 className="text-2xl font-bold">{article.title}</h3>
                    <p className="text-slate-400">{article.summary}</p>
                    <p className="whitespace-pre-wrap leading-relaxed">{article.body}</p>
                </article>
            )}
        </section>
    )
}
