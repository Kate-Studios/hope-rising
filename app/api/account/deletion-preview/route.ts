import { getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

export const runtime = 'nodejs'

const projectId = 'demo-hoperising'
const appName = 'hope-rising-deletion-preview'

const userCollections = [
    'urge_logs',
    'journal_entries',
    'daily_checkins',
    'intervention_events',
    'streak_events',
    'program_progress',
    'daily_stats',
    'risk_states',
    'replacement_habits',
    'notifications',
    'weekly_reports',
    'ai_sessions',
    'subscriptions',
]

const ownershipFields: [string, string][] = [
    ...userCollections.map((name): [string, string] => [name, 'userId']),
    ['accountability_partners', 'requesterId'],
    ['accountability_partners', 'partnerId'],
    ['partner_checkins', 'userId'],
    ['partner_checkins', 'partnerUserId'],
]

function isEmulatorMode() {
    return process.env.NODE_ENV === 'development'
        && process.env.FIREBASE_AUTH_EMULATOR_HOST === '127.0.0.1:9099'
        && process.env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8080'
}

async function verifySession(request: Request) {
    const token = request.headers.get('authorization')
        ?.match(/^Bearer (\S+)$/i)?.[1]

    if (!token) return null

    const app = getApps().find(existing => existing.name === appName)
        ?? initializeApp({ projectId }, appName)
    const adminAuth = getAuth(app)

    try {
        const session = await adminAuth.verifyIdToken(token, true)
        return { app, adminAuth, session }
    } catch {
        return null
    }
}

export async function GET(request: Request) {
    if (!isEmulatorMode()) {
        return Response.json({ error: 'Preview unavailable.' }, { status: 404 })
    }

    const verified = await verifySession(request)
    if (!verified) {
        return Response.json({ error: 'Sign in to continue.' }, { status: 401 })
    }

    try {
        const db = getFirestore(verified.app)
        const uid = verified.session.uid
        const profile = db.collection('users').doc(uid)

        const [profileSnapshot, receipts, counts] = await Promise.all([
            profile.get(),
            profile.collection('reward_receipts').count().get(),
            Promise.all(ownershipFields.map(async ([collection, field]) => {
                const snapshot = await db.collection(collection)
                    .where(field, '==', uid)
                    .count()
                    .get()

                return {
                    collection,
                    matchedBy: field,
                    count: snapshot.data().count,
                }
            })),
        ])

        return Response.json({
            profileExists: profileSnapshot.exists,
            rewardReceipts: receipts.data().count,
            counts,
        }, {
            headers: { 'Cache-Control': 'no-store' },
        })
    } catch {
        return Response.json(
            { error: 'Could not count account records.' },
            { status: 500 }
        )
    }
}

export async function DELETE(request: Request) {
    if (!isEmulatorMode()) {
        return Response.json({ error: 'Deletion unavailable.' }, { status: 404 })
    }

    const verified = await verifySession(request)
    if (!verified) {
        return Response.json({ error: 'Sign in to continue.' }, { status: 401 })
    }

    const { app, adminAuth, session } = verified
    const secondsSinceSignIn = Math.floor(Date.now() / 1000) - session.auth_time
    if (secondsSinceSignIn > 300) {
        return Response.json({ error: 'Sign in again to continue.' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    if (body?.confirmation !== 'DELETE') {
        return Response.json({ error: 'Confirm account deletion first.' }, { status: 400 })
    }

    try {
        const db = getFirestore(app)
        const uid = session.uid
const job = db.collection('account_deletion_jobs').doc(uid)
await job.set({ status: 'pending' }, { merge: true })
        const matches = await Promise.all(
            ownershipFields.map(([collection, field]) =>
                db.collection(collection).where(field, '==', uid).get()
            )
        )

        const records = new Map(
            matches.flatMap(snapshot =>
                snapshot.docs.map(record => [record.ref.path, record.ref] as const)
            )
        )

        for (const record of records.values()) {
            await db.recursiveDelete(record)
        }

        await db.recursiveDelete(db.collection('users').doc(uid))
        await adminAuth.deleteUser(uid)
await job.delete()
        return Response.json({ deleted: true })
    } catch {
        return Response.json(
            { error: 'Account cleanup did not complete.' },
            { status: 500 }
        )
    }
}