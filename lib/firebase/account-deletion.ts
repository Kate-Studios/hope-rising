import type { Auth } from 'firebase-admin/auth'
import type { Firestore } from 'firebase-admin/firestore'

export const ownershipFields: [string, string][] = [
    ['urge_logs', 'userId'],
    ['journal_entries', 'userId'],
    ['daily_checkins', 'userId'],
    ['intervention_events', 'userId'],
    ['streak_events', 'userId'],
    ['program_progress', 'userId'],
    ['daily_stats', 'userId'],
    ['risk_states', 'userId'],
    ['replacement_habits', 'userId'],
    ['notifications', 'userId'],
    ['weekly_reports', 'userId'],
    ['ai_sessions', 'userId'],
    ['subscriptions', 'userId'],
    ['accountability_partners', 'requesterId'],
    ['accountability_partners', 'partnerId'],
    ['partner_checkins', 'userId'],
    ['partner_checkins', 'partnerUserId'],
]

export async function finishAccountDeletion(db: Firestore, auth: Auth, uid: string) {
    const job = db.collection('account_deletion_jobs').doc(uid)
    const snapshot = await job.get()

    if (snapshot.data()?.status !== 'pending') return

    const matches = await Promise.all(
        ownershipFields.map(([collection, field]) =>
            db.collection(collection).where(field, '==', uid).get()
        )
    )

    const records = new Map(
        matches.flatMap(result =>
            result.docs.map(record => [record.ref.path, record.ref] as const)
        )
    )

    for (const record of records.values()) {
        await db.recursiveDelete(record)
    }

    await db.recursiveDelete(db.collection('users').doc(uid))

    try {
        await auth.deleteUser(uid)
    } catch (error) {
        if (
            typeof error !== 'object' ||
            error === null ||
            !('code' in error) ||
            error.code !== 'auth/user-not-found'
        ) {
            throw error
        }
    }

    await job.delete()
}