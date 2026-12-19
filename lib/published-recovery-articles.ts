import { articleSlug, type Article } from '@/lib/recovery-articles'

type PublicArticle = Article & { slug: string }

type FirestoreDocument = {
    name: string
    fields: Record<string, { stringValue?: string; booleanValue?: boolean }>
}

function toArticle(document: FirestoreDocument): PublicArticle {
    const { fields } = document
    return {
        slug: document.name.split('/').pop() ?? '',
        title: fields.title?.stringValue ?? '',
        summary: fields.summary?.stringValue ?? '',
        body: fields.body?.stringValue ?? '',
        featured: fields.featured?.booleanValue ?? false,
    }
}

async function readPublicDocument(path: string) {
    const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    if (!project) throw new Error('Firebase project ID is missing.')

    const emulator = process.env.FIRESTORE_EMULATOR_HOST
    const host = emulator ? 'http://' + emulator : 'https://firestore.googleapis.com'
    const url = new URL(host + '/v1/projects/' + project + '/databases/(default)/documents/' + path)
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
    if (apiKey && !emulator) url.searchParams.set('key', apiKey)
    return fetch(url, { cache: 'no-store' })
}

export async function getPublishedArticle(slug: string) {
    if (slug.length > 80 || !articleSlug.test(slug)) return null
    const response = await readPublicDocument('recovery_articles/' + slug)
    if (response.status === 404) return null
    if (!response.ok) throw new Error('Could not load the article.')
    return toArticle(await response.json())
}

export async function listPublishedArticles() {
    const featured = await readPublicDocument('recovery_library/featured')
    if (!featured.ok && featured.status !== 404) {
        throw new Error('Could not load the featured guide.')
    }

    const featuredSlug = featured.ok
        ? ((await featured.json()) as FirestoreDocument).fields.slug?.stringValue
        : undefined

    const articles: PublicArticle[] = []
    let pageToken = ''
    do {
        const params = new URLSearchParams({ pageSize: '100' })
        if (pageToken) params.set('pageToken', pageToken)
        const response = await readPublicDocument('recovery_articles?' + params)
        if (!response.ok) throw new Error('Could not load the Recovery Library.')
        const page: { documents?: FirestoreDocument[]; nextPageToken?: string } = await response.json()
        articles.push(...(page.documents ?? []).map(toArticle))
        pageToken = page.nextPageToken ?? ''
    } while (pageToken)

    return articles.sort((a, b) =>
        Number(b.slug === featuredSlug) - Number(a.slug === featuredSlug) ||
        a.title.localeCompare(b.title)
    )
}
