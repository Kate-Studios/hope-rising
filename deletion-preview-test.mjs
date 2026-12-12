import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { initializeApp, deleteApp } from 'firebase/app'
import {
    connectAuthEmulator,
    createUserWithEmailAndPassword,
    getAuth,
} from 'firebase/auth'
import {
    initializeApp as initializeAdminApp,
    deleteApp as deleteAdminApp,
} from 'firebase-admin/app'
import { getAuth as getAdminAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

const projectId = 'demo-hoperising'
const url = 'http://localhost:3001/api/account/deletion-preview'

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'

const app = initializeApp({ projectId, apiKey: 'demo-api-key' })
const admin = initializeAdminApp({ projectId })
const auth = getAuth(app)
const adminAuth = getAdminAuth(admin)
const db = getFirestore(admin)

connectAuthEmulator(auth, 'http://127.0.0.1:9099')

try {
    const signedOut = await fetch(url)
    assert.equal(signedOut.status, 401, 'Signed-out previews should be rejected')

    const signedOutDeletion = await fetch(url, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmation: 'DELETE' }),
    })
    assert.equal(signedOutDeletion.status, 401, 'Signed-out deletions should be rejected')

    const { user } = await createUserWithEmailAndPassword(
        auth,
        `delete-${randomUUID()}@example.test`,
        randomUUID()
    )

    const otherUser = await adminAuth.createUser({
        email: `keep-${randomUUID()}@example.test`,
        password: randomUUID(),
    })

    const profile = db.collection('users').doc(user.uid)
    const receipt = profile.collection('reward_receipts').doc('test')
    const ownJournal = db.collection('journal_entries').doc(randomUUID())
    const ownUrge = db.collection('urge_logs').doc(randomUUID())
    const linkedPartner = db.collection('accountability_partners').doc(randomUUID())
    const otherProfile = db.collection('users').doc(otherUser.uid)
    const otherJournal = db.collection('journal_entries').doc(randomUUID())

    await Promise.all([
        profile.set({ uid: user.uid }),
        receipt.set({ eventType: 'journal' }),
        ownJournal.set({ userId: user.uid }),
        ownUrge.set({ userId: user.uid }),
        linkedPartner.set({ requesterId: otherUser.uid, partnerId: user.uid }),
        otherProfile.set({ uid: otherUser.uid }),
        otherJournal.set({ userId: otherUser.uid }),
    ])

    const headers = {
        Authorization: `Bearer ${await user.getIdToken()}`,
        'Content-Type': 'application/json',
    }

    const response = await fetch(url, { headers })
    assert.equal(response.status, 200, `Preview returned HTTP ${response.status}`)

    const preview = await response.json()
    assert.equal(preview.profileExists, true)
    assert.equal(preview.rewardReceipts, 1)
    assert.equal(
        preview.counts.find(item => item.collection === 'journal_entries')?.count,
        1,
        'The preview should count only this account’s journal entry'
    )

    const unconfirmed = await fetch(url, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ confirmation: '' }),
    })
    assert.equal(unconfirmed.status, 400, 'Deletion should require confirmation')
    assert.equal((await ownJournal.get()).exists, true, 'Unconfirmed request removed data')
// Simulate the state left by an interrupted Firestore cleanup.
await ownJournal.delete()
await profile.delete()

assert.equal((await profile.get()).exists, false)
assert.equal((await receipt.get()).exists, true)
assert.equal((await ownUrge.get()).exists, true)
assert.equal((await adminAuth.getUser(user.uid)).uid, user.uid)

    const deletion = await fetch(url, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ confirmation: 'DELETE' }),
    })
    const result = await deletion.json()
    assert.equal(deletion.status, 200, `Deletion failed: ${JSON.stringify(result)}`)
    assert.equal(result.deleted, true)

    for (const record of [profile, receipt, ownJournal, ownUrge, linkedPartner]) {
        assert.equal((await record.get()).exists, false, `Record remains: ${record.path}`)
    }

    await assert.rejects(
        () => adminAuth.getUser(user.uid),
        { code: 'auth/user-not-found' }
    )

    assert.equal((await otherProfile.get()).exists, true, 'The other profile was removed')
    assert.equal((await otherJournal.get()).exists, true, 'The other journal was removed')
    assert.equal((await adminAuth.getUser(otherUser.uid)).uid, otherUser.uid)

    console.log('PASS: Confirmed deletion removed the test account and its records, and preserved the other account.')
} finally {
    await Promise.all([deleteApp(app), deleteAdminApp(admin)])
}