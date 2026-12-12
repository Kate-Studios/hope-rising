import { initializeApp, deleteApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { finishAccountDeletion } from './lib/firebase/account-deletion.ts'

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'

const app = initializeApp({ projectId: 'demo-hoperising' })

try {
    const db = getFirestore(app)
    const auth = getAuth(app)
    const jobs = await db.collection('account_deletion_jobs')
        .where('status', '==', 'pending')
        .get()

    let completed = 0

    for (const job of jobs.docs) {
        try {
            await finishAccountDeletion(db, auth, job.id)
            completed += 1
        } catch {
            process.exitCode = 1
            console.error('A deletion job failed and remains pending for retry.')
        }
    }

    console.log(`Completed ${completed} of ${jobs.size} pending deletion jobs.`)
} finally {
    await deleteApp(app)
}