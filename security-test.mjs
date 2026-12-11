import {
    initializeApp as initializeAdminApp,
    deleteApp as deleteAdminApp
} from 'firebase-admin/app';

import {
    getFirestore as getAdminFirestore
} from 'firebase-admin/firestore';



import { initializeApp, deleteApp } from 'firebase/app';
import {
    getAuth,
    connectAuthEmulator,
    createUserWithEmailAndPassword
} from 'firebase/auth';
import {
    getFirestore,
    connectFirestoreEmulator,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    Timestamp,
    runTransaction
} from 'firebase/firestore';
import { randomUUID } from 'node:crypto';

const apps = [];

function createClient(name) {
    const app = initializeApp({
        projectId: 'demo-hoperising',
        apiKey: 'fake-api-key'
    }, name);

    apps.push(app);

    const auth = getAuth(app);
    connectAuthEmulator(auth, 'http://127.0.0.1:9099');

    const db = getFirestore(app);
    connectFirestoreEmulator(db, '127.0.0.1', 8080);

    return { auth, db };
}

async function expectDenied(name, operation) {
    try {
        await operation();
    } catch (error) {
        if (error.code !== 'permission-denied') {
            throw error;
        }

        console.log('PASS:', name);
        return;
    }

    throw new Error('FAIL: ' + name);
}

function makeProfile(user) {
    return {
        uid: user.uid,
        email: user.email,
        createdAt: Timestamp.now(),
        lastLogin: Timestamp.now(),
        streak: 0,
        longestStreak: 0,
        lastRelapseDate: null,
        totalUrgesLogged: 0,
        displayName: 'Security Test',
        whyQuit: 'Testing',
        frequencyLevel: 'daily',
        mainTriggers: [],
        starter7CurrentDay: 1,
        points: 0,
        rankLevel: 'Novice',
        settings: {
            notifications: true,
            theme: 'dark',
            isPro: false
        }
    };
}

try {
    const a = createClient('user-a');
    const b = createClient('user-b');
    const guest = createClient('guest');

    const userA = (await createUserWithEmailAndPassword(
        a.auth,
        `${randomUUID()}@example.com`,
        'TestPassword123!'
    )).user;

    const userB = (await createUserWithEmailAndPassword(
        b.auth,
        `${randomUUID()}@example.com`,
        'TestPassword123!'
    )).user;

    const profile = doc(a.db, 'users', userA.uid);

    await expectDenied('Create an admin profile', () =>
        setDoc(profile, {
            ...makeProfile(userA),
            role: 'admin'
        })
    );

    await expectDenied('Create a Pro profile', () =>
        setDoc(profile, {
            ...makeProfile(userA),
            settings: {
                notifications: true,
                theme: 'dark',
                isPro: true
            }
        })
    );

    await setDoc(profile, makeProfile(userA));
    console.log('PASS: Normal profile creation');

    await updateDoc(profile, {
        displayName: 'Updated Test User'
    });
    console.log('PASS: Normal profile update');

    await expectDenied('Self-promote to admin', () =>
        updateDoc(profile, { role: 'admin' })
    );

    await expectDenied('Self-activate Pro', () =>
        updateDoc(profile, { 'settings.isPro': true })
    );

    await expectDenied('Add arbitrary profile field', () =>
        updateDoc(profile, { unauthorizedField: true })
    );

    await expectDenied('Read another user profile', () =>
        getDoc(doc(b.db, 'users', userA.uid))
    );

    await expectDenied('Read profile without login', () =>
        getDoc(doc(guest.db, 'users', userA.uid))
    );

    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        tx.set(doc(a.db, 'urge_logs', randomUUID()), {
            userId: userA.uid,
            urgeLevel: 5,
            triggerType: 'Testing',
            actedOut: false,
            timeOfDay: 'morning',
            createdAt: Timestamp.now()
        });

        tx.update(profile, {
            points: snapshot.data().points + 5,
            totalUrgesLogged: 1
        });
    });

    console.log('PASS: Urge log transaction');

    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        tx.set(doc(a.db, 'journal_entries', randomUUID()), {
            userId: userA.uid,
            title: 'Test',
            body: 'Dummy journal entry',
            moodScore: 3,
            tags: [],
            createdAt: Timestamp.now()
        });

        tx.update(profile, {
            points: snapshot.data().points + 15
        });
    });

    console.log('PASS: Journal transaction');

        process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

    const adminApp = initializeAdminApp({
        projectId: 'demo-hoperising'
    }, 'security-seeder');

    try {
        const adminDb = getAdminFirestore(adminApp);
        const metricId = randomUUID();

        await adminDb.collection('system_metrics')
            .doc(metricId)
            .set({ totalUsers: 2 });

        await expectDenied('Regular user reads system metrics', () =>
            getDoc(doc(a.db, 'system_metrics', metricId))
        );

        await expectDenied('Guest reads system metrics', () =>
            getDoc(doc(guest.db, 'system_metrics', metricId))
        );

        await expectDenied('User without profile reads metrics', () =>
            getDoc(doc(b.db, 'system_metrics', metricId))
        );

        await adminDb.collection('users').doc(userB.uid).set({
            uid: userB.uid,
            role: 'admin'
        }, { merge: true });

        const metric = await getDoc(
            doc(b.db, 'system_metrics', metricId)
        );

        if (!metric.exists() || metric.data().totalUsers !== 2) {
            throw new Error('FAIL: Administrator reads metrics');
        }

        console.log('PASS: Administrator reads metrics');

        await expectDenied('Regular user modifies metrics', () =>
            updateDoc(doc(a.db, 'system_metrics', metricId), {
                totalUsers: 999
            })
        );

        await expectDenied('Administrator modifies metrics from client', () =>
            updateDoc(doc(b.db, 'system_metrics', metricId), {
                totalUsers: 999
            })
        );

    } finally {
        await deleteAdminApp(adminApp);
    }

    console.log('\nALL 17 SECURITY TESTS PASSED');
} catch (error) {
    console.error('SECURITY TEST FAILED:', error);
    process.exitCode = 1;
} finally {
    await Promise.all(apps.map(app => deleteApp(app)));
}