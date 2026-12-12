import { serverTimestamp as profileServerTimestamp } from 'firebase/firestore';
import { deleteDoc } from 'firebase/firestore';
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
createdAt: profileServerTimestamp(),        lastLogin: Timestamp.now(),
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

       const rewardedUrgeRef = doc(a.db, 'urge_logs', randomUUID());

    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        tx.set(rewardedUrgeRef, {
            userId: userA.uid,
            urgeLevel: 5,
            triggerType: 'Testing',
            actedOut: false,
            timeOfDay: 'morning',
            createdAt: Timestamp.now()
        });

        tx.set(
            doc(a.db, 'users', userA.uid, 'reward_receipts',
                `urge_${rewardedUrgeRef.id}`),
            {
                eventId: rewardedUrgeRef.id,
                eventType: 'urge'
            }
        );

        tx.update(profile, {
            points: snapshot.data().points + 5,
            totalUrgesLogged: 1,
            lastRewardEventId: rewardedUrgeRef.id,
            lastRewardEventType: 'urge'
        });
    });

    console.log('PASS: Urge log transaction');

    const rewardedJournalRef = doc(a.db, 'journal_entries', randomUUID());

    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        tx.set(rewardedJournalRef, {
            userId: userA.uid,
            title: 'Test',
            body: 'Dummy journal entry',
            moodScore: 3,
            tags: [],
            createdAt: Timestamp.now()
        });

        tx.set(
            doc(a.db, 'users', userA.uid, 'reward_receipts',
                `journal_${rewardedJournalRef.id}`),
            {
                eventId: rewardedJournalRef.id,
                eventType: 'journal'
            }
        );

        tx.update(profile, {
            points: snapshot.data().points + 15,
            lastRewardEventId: rewardedJournalRef.id,
            lastRewardEventType: 'journal'
        });
    });

    console.log('PASS: Journal transaction');
    await expectDenied('Journal reward without receipt', () =>
    runTransaction(a.db, async tx => {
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
    })
);
const rewardTestProfile = await getDoc(profile);

await expectDenied('Unauthorized points increase', () =>
    updateDoc(profile, {
        points: rewardTestProfile.data().points + 10000
    })
);

await expectDenied('Unauthorized urge count increase', () =>
    updateDoc(profile, {
        totalUrgesLogged: rewardTestProfile.data().totalUrgesLogged + 100
    })
);

await expectDenied('Forge reward reference', () =>
    updateDoc(profile, {
        lastRewardEventId: randomUUID(),
        lastRewardEventType: 'urge'
    })
);

const testRewardRef = doc(a.db, 'urge_logs', randomUUID());

const testReceiptRef = doc(
    a.db,
    'users',
    userA.uid,
    'reward_receipts',
    `urge_${testRewardRef.id}`
);

const testReceiptData = {
    eventId: testRewardRef.id,
    eventType: 'urge'
};

async function testUrgeReward(
    includeEvent = true,
    includeReceipt = true,
    award = 5
) {
    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        if (includeEvent) {
            tx.set(testRewardRef, {
                userId: userA.uid,
                urgeLevel: 5,
                triggerType: 'Testing',
                actedOut: false,
                timeOfDay: 'morning',
                createdAt: Timestamp.now()
            });
        }

        if (includeReceipt) {
            tx.set(testReceiptRef, testReceiptData);
        }

        tx.update(profile, {
            points: snapshot.data().points + award,
            totalUrgesLogged:
                snapshot.data().totalUrgesLogged + 1,
            lastRewardEventId: testRewardRef.id,
            lastRewardEventType: 'urge'
        });
    });
}

await expectDenied('Create receipt without reward', () =>
    setDoc(testReceiptRef, testReceiptData)
);

await expectDenied('Reward without activity', () =>
    testUrgeReward(false, true)
);

await expectDenied('Reward without receipt', () =>
    testUrgeReward(true, false)
);

await expectDenied('Incorrect urge reward amount', () =>
    testUrgeReward(true, true, 500)
);

await testUrgeReward();

const rewardedProfile = await getDoc(profile);

if (
    rewardedProfile.data().points !==
        rewardTestProfile.data().points + 5 ||
    rewardedProfile.data().totalUrgesLogged !==
        rewardTestProfile.data().totalUrgesLogged + 1
) {
    throw new Error('FAIL: Correct urge reward');
}

console.log('PASS: Correct urge reward');

await expectDenied('Claim duplicate reward', () =>
    testUrgeReward()
);

await expectDenied('Read reward receipt', () =>
    getDoc(testReceiptRef)
);

await expectDenied('Modify reward receipt', () =>
    updateDoc(testReceiptRef, {
        eventType: 'journal'
    })
);

await expectDenied('Delete reward receipt', () =>
    deleteDoc(testReceiptRef)
);

await deleteDoc(testRewardRef);

await expectDenied('Recreate deleted activity for reward', () =>
    testUrgeReward()
);
    const { serverTimestamp: relapseServerTimestamp } =
    await import('firebase/firestore');

await expectDenied('Manually change relapse date', () =>
    updateDoc(profile, {
        lastRelapseDate: Timestamp.fromMillis(0)
    })
);

async function testRelapse(actedOut, recoveryFields) {
    const eventRef = doc(a.db, 'urge_logs', randomUUID());

    await runTransaction(a.db, async tx => {
        const snapshot = await tx.get(profile);

        tx.set(eventRef, {
            userId: userA.uid,
            urgeLevel: 5,
            triggerType: 'Testing',
            actedOut,
            timeOfDay: 'morning',
            createdAt: Timestamp.now()
        });

        tx.set(
            doc(
                a.db,
                'users',
                userA.uid,
                'reward_receipts',
                `urge_${eventRef.id}`
            ),
            {
                eventId: eventRef.id,
                eventType: 'urge'
            }
        );

        tx.update(profile, {
            points: snapshot.data().points + 5,
            totalUrgesLogged:
                snapshot.data().totalUrgesLogged + 1,
            lastRewardEventId: eventRef.id,
            lastRewardEventType: 'urge',
            ...recoveryFields
        });
    });
}

await expectDenied('Non-relapse changes relapse date', () =>
    testRelapse(false, {
        streak: 0,
        lastRelapseDate: relapseServerTimestamp()
    })
);

await expectDenied('Relapse uses forged timestamp', () =>
    testRelapse(true, {
        streak: 0,
        lastRelapseDate: Timestamp.fromMillis(0)
    })
);

await expectDenied('Relapse without timestamp', () =>
    testRelapse(true, {
        streak: 0
    })
);

await expectDenied('Relapse without proper streak reset', () =>
    testRelapse(true, {
        streak: 99,
        lastRelapseDate: relapseServerTimestamp()
    })
);

await testRelapse(true, {
    streak: 0,
    lastRelapseDate: relapseServerTimestamp()
});

const relapseProfile = await getDoc(profile);

if (
    relapseProfile.data().streak !== 0 ||
    !relapseProfile.data().lastRelapseDate
) {
    throw new Error('FAIL: Legitimate relapse');
}

console.log('PASS: Legitimate relapse');

await expectDenied('Erase relapse date', () =>
    updateDoc(profile, {
        lastRelapseDate: null
    })
);    
await expectDenied('Manipulate current streak', () =>
    updateDoc(profile, { streak: 999 })
);

await expectDenied('Manipulate longest streak', () =>
    updateDoc(profile, { longestStreak: 999 })
);

await expectDenied('Change rank manually', () =>
    updateDoc(profile, { rankLevel: 'Master' })
);

await expectDenied('Backdate existing account', () =>
    updateDoc(profile, {
        createdAt: Timestamp.fromMillis(0)
    })
);

const recoveryTestRef = doc(b.db, 'users', userB.uid);

const recoveryTestProfile = {
    uid: userB.uid,
    email: userB.email || '',
    createdAt: profileServerTimestamp(),
    streak: 0,
    longestStreak: 0,
    lastRelapseDate: null,
    totalUrgesLogged: 0,
    points: 0,
    starter7CurrentDay: 1,
    rankLevel: 'Novice',
    settings: {
        isPro: false,
        notifications: true,
        theme: 'dark'
    }
};

await expectDenied('New account backdates creation', () =>
    setDoc(recoveryTestRef, {
        ...recoveryTestProfile,
        createdAt: Timestamp.fromMillis(0)
    })
);

await expectDenied('New account starts with fake streak', () =>
    setDoc(recoveryTestRef, {
        ...recoveryTestProfile,
        streak: 100
    })
);

await expectDenied('New account starts with fake record', () =>
    setDoc(recoveryTestRef, {
        ...recoveryTestProfile,
        longestStreak: 100
    })
);

await expectDenied('New account starts with fake rank', () =>
    setDoc(recoveryTestRef, {
        ...recoveryTestProfile,
        rankLevel: 'Master'
    })
);
const validUrgeInput = {
    userId: userA.uid,
    urgeLevel: 5,
    triggerType: 'Stress',
    actedOut: false,
    timeOfDay: 'morning',
    createdAt: Timestamp.now()
};

const invalidUrgeInputs = [
    ['Intensity below minimum', { urgeLevel: 0 }],
    ['Intensity above maximum', { urgeLevel: 11 }],
    ['Fractional intensity', { urgeLevel: 5.5 }],
    ['Invalid intensity type', { urgeLevel: '5' }],
    ['Empty trigger', { triggerType: '' }],
    ['Oversized trigger', { triggerType: 'x'.repeat(201) }],
    ['Invalid relapse type', { actedOut: 'yes' }],
    ['Invalid timestamp', { createdAt: 'yesterday' }],
    ['Invalid time of day', { timeOfDay: 'invalid' }],
    ['Invalid hour', { hourOfDay: 24 }],
    ['Invalid weekday', { dayOfWeek: 7 }],
    ['Oversized notes', { notes: 'x'.repeat(5001) }],
    ['Invalid duration', { durationMinutes: -1 }],
    ['Invalid emotional state', { emotionalState: 123 }],
    ['Unknown urge field', { unexpectedField: true }]
];

for (const [name, changes] of invalidUrgeInputs) {
    await expectDenied(name, () =>
        setDoc(doc(a.db, 'urge_logs', randomUUID()), {
            ...validUrgeInput,
            ...changes
        })
    );
}

const validationUrgeRef = doc(
    a.db,
    'urge_logs',
    randomUUID()
);

await setDoc(validationUrgeRef, validUrgeInput);

console.log('PASS: Valid urge log input');

await expectDenied('Update urge with invalid intensity', () =>
    updateDoc(validationUrgeRef, {
        urgeLevel: 999
    })
);
const validJournalInput = {
    userId: userA.uid,
    title: 'Test reflection',
    body: 'This is a test journal entry.',
    moodScore: 3,
    tags: ['reflection'],
    createdAt: Timestamp.now()
};

const invalidJournalInputs = [
    ['Empty journal title', { title: '' }],
    ['Oversized journal title', { title: 'x'.repeat(201) }],
    ['Empty journal body', { body: '' }],
    ['Oversized journal body', { body: 'x'.repeat(10001) }],
    ['Journal mood below range', { moodScore: 0 }],
    ['Journal mood above range', { moodScore: 6 }],
    ['Fractional journal mood', { moodScore: 3.5 }],
    ['Journal tags must be a list', { tags: 'reflection' }],
    ['Too many journal tags', { tags: Array(21).fill('test') }],
['Empty journal tag', { tags: [''] }],
['Non-string twentieth journal tag', { tags: [...Array(19).fill('test'), 123] }],
    ['Invalid journal timestamp', { createdAt: 'today' }],
    ['Unknown journal field', { unexpectedField: true }]
];

for (const [name, changes] of invalidJournalInputs) {
    await expectDenied(name, () =>
        setDoc(doc(a.db, 'journal_entries', randomUUID()), {
            ...validJournalInput,
            ...changes
        })
    );
}

const journalValidationRef = doc(a.db, 'journal_entries', randomUUID());

await setDoc(journalValidationRef, validJournalInput);
console.log('PASS: Valid journal input');

await updateDoc(journalValidationRef, { title: 'Updated reflection' });
console.log('PASS: Valid journal update');

await expectDenied('Invalid journal update', () =>
    updateDoc(journalValidationRef, { moodScore: 99 })
);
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

        const streakTestRef = doc(b.db, 'users', userB.uid);

await adminDb.collection('users').doc(userB.uid).set({
    createdAt: new Date(Date.now() - 5 * 86400000),
    lastRelapseDate: null,
    streak: 0,
    longestStreak: 0,
    rankLevel: 'Novice'
}, { merge: true });

await updateDoc(streakTestRef, {
    streak: 5,
    longestStreak: 5
});

console.log('PASS: Legitimate streak increase');

await adminDb.collection('users').doc(userB.uid).set({
    lastRelapseDate: new Date(Date.now() - 2 * 86400000),
    streak: 0,
    longestStreak: 10
}, { merge: true });

await expectDenied('Ignore relapse in streak calculation', () =>
    updateDoc(streakTestRef, {
        streak: 5,
        longestStreak: 10
    })
);

await expectDenied('Reduce longest streak record', () =>
    updateDoc(streakTestRef, {
        streak: 2,
        longestStreak: 2
    })
);

await updateDoc(streakTestRef, {
    streak: 2,
    longestStreak: 10
});

console.log('PASS: Preserve longest streak after relapse');
const partnerCollections = [
    {
        name: 'accountability_partners',
        data: {
            requesterId: userA.uid,
            partnerId: userB.uid,
            status: 'accepted'
        }
    },
    {
        name: 'partner_checkins',
        data: {
            userId: userA.uid,
            partnerUserId: userB.uid
        }
    }
];

for (const item of partnerCollections) {
    const id = randomUUID();

    await adminDb.collection(item.name).doc(id).set(item.data);

    const ownRef = doc(a.db, item.name, id);
    const partnerRef = doc(b.db, item.name, id);
    const guestRef = doc(guest.db, item.name, id);

    await expectDenied(`${item.name}: owner reads`, () =>
        getDoc(ownRef)
    );

    await expectDenied(`${item.name}: partner reads`, () =>
        getDoc(partnerRef)
    );

    await expectDenied(`${item.name}: guest reads`, () =>
        getDoc(guestRef)
    );

    await expectDenied(`${item.name}: create`, () =>
        setDoc(
            doc(a.db, item.name, randomUUID()),
            item.data
        )
    );

    await expectDenied(`${item.name}: update`, () =>
        updateDoc(ownRef, { status: 'accepted-test' })
    );

    await expectDenied(`${item.name}: delete`, () =>
        deleteDoc(ownRef)
    );
}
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

    const dateKey = '2026-12-10';

    const checkinA = doc(
        a.db,
        'daily_checkins',
        `${userA.uid}_${dateKey}`
    );

    const checkinData = {
        userId: userA.uid,
        dateKey,
        mood: 4,
        energy: 3,
        urgeRisk: 'low',
        intention: 'Security test',
        createdAt: Timestamp.now()
    };

    const missing = await getDoc(checkinA);

    if (missing.exists()) {
        throw new Error('FAIL: Own missing check-in');
    }

    console.log('PASS: Own missing check-in');

    await expectDenied('Read another user missing check-in', () =>
        getDoc(doc(b.db, 'daily_checkins', checkinA.id))
    );

    await expectDenied('Create check-in under another user ID', () =>
        setDoc(
            doc(a.db, 'daily_checkins', `${userB.uid}_${dateKey}`),
            checkinData
        )
    );

    await expectDenied('Forge check-in ownership', () =>
        setDoc(checkinA, {
            ...checkinData,
            userId: userB.uid
        })
    );

    await expectDenied('Create mismatched check-in date', () =>
        setDoc(checkinA, {
            ...checkinData,
            dateKey: '2026-12-09'
        })
    );

    await setDoc(checkinA, checkinData);
    console.log('PASS: Create own check-in');

    const saved = await getDoc(checkinA);

    if (!saved.exists()) {
        throw new Error('FAIL: Read own check-in');
    }

    console.log('PASS: Read own check-in');

    await updateDoc(checkinA, { mood: 5 });
    console.log('PASS: Update own check-in');

    await expectDenied('Read another user check-in', () =>
        getDoc(doc(b.db, 'daily_checkins', checkinA.id))
    );

    await expectDenied('Guest reads check-in', () =>
        getDoc(doc(guest.db, 'daily_checkins', checkinA.id))
    );

    await expectDenied('Change check-in ownership', () =>
        updateDoc(checkinA, { userId: userB.uid })
    );

    await expectDenied('Change check-in date', () =>
        updateDoc(checkinA, { dateKey: '2026-12-09' })
    );

    await expectDenied('Modify another user check-in', () =>
        updateDoc(
            doc(b.db, 'daily_checkins', checkinA.id),
            { mood: 1 }
        )
    );

    await expectDenied('Delete another user check-in', () =>
        deleteDoc(doc(b.db, 'daily_checkins', checkinA.id))
    );

    await deleteDoc(checkinA);
    console.log('PASS: Delete own check-in');

        const c = createClient('program-test');

    const userC = (await createUserWithEmailAndPassword(
        c.auth,
        `${randomUUID()}@example.com`,
        'TestPassword123!'
    )).user;

    const programProfile = doc(c.db, 'users', userC.uid);

    await expectDenied('New account starts at Day 7', () =>
        setDoc(programProfile, {
            ...makeProfile(userC),
            starter7CurrentDay: 7
        })
    );

    await expectDenied('New account starts with Pro progress', () =>
        setDoc(programProfile, {
            ...makeProfile(userC),
            transformationCurrentDay: 30
        })
    );

    await expectDenied('New account creates unauthorized points', () =>
        setDoc(programProfile, {
            ...makeProfile(userC),
            points: 9999
        })
    );

    await setDoc(programProfile, makeProfile(userC));
    console.log('PASS: Normal program initialization');

    await expectDenied('Skip program days', () =>
        updateDoc(programProfile, {
            starter7CurrentDay: 7,
            points: 50
        })
    );

    await expectDenied('Claim incorrect completion points', () =>
        updateDoc(programProfile, {
            starter7CurrentDay: 2,
            points: 9999
        })
    );

    await updateDoc(programProfile, {
        starter7CurrentDay: 2,
        points: 50
    });
    console.log('PASS: Complete free program day');

    await expectDenied('Reverse program progress', () =>
        updateDoc(programProfile, {
            starter7CurrentDay: 1,
            points: 100
        })
    );

    await expectDenied('Free user advances Pro program', () =>
        updateDoc(programProfile, {
            transformationCurrentDay: 2,
            points: 150
        })
    );

    await expectDenied('Advance both programs together', () =>
        updateDoc(programProfile, {
            starter7CurrentDay: 3,
            transformationCurrentDay: 2,
            points: 150
        })
    );

    for (let day = 3; day <= 8; day++) {
        await updateDoc(programProfile, {
            starter7CurrentDay: day,
            points: (day - 1) * 50
        });
    }

    console.log('PASS: Complete seven-day program');

    await expectDenied('Advance beyond free program completion', () =>
        updateDoc(programProfile, {
            starter7CurrentDay: 9,
            points: 400
        })
    );

    process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

    const proSeeder = initializeAdminApp({
        projectId: 'demo-hoperising'
    }, 'program-seeder');

    try {
        await getAdminFirestore(proSeeder)
            .collection('users')
            .doc(userC.uid)
            .update({ 'settings.isPro': true });
    } finally {
        await deleteAdminApp(proSeeder);
    }

    await expectDenied('Pro user skips days', () =>
        updateDoc(programProfile, {
            transformationCurrentDay: 10,
            points: 450
        })
    );

    await expectDenied('Pro user claims incorrect points', () =>
        updateDoc(programProfile, {
            transformationCurrentDay: 2,
            points: 9999
        })
    );

    await updateDoc(programProfile, {
        transformationCurrentDay: 2,
        points: 450
    });
    console.log('PASS: Complete Pro program day');

    for (let day = 3; day <= 31; day++) {
        await updateDoc(programProfile, {
            transformationCurrentDay: day,
            points: 350 + (day - 1) * 100
        });
    }

    console.log('PASS: Complete 30-day Pro program');

    await expectDenied('Advance beyond Pro program completion', () =>
        updateDoc(programProfile, {
            transformationCurrentDay: 32,
            points: 3450
        })
    );

    console.log('\nALL 127 SECURITY TESTS PASSED');} catch (error) {
    console.error('SECURITY TEST FAILED:', error);
    process.exitCode = 1;
} finally {
    await Promise.all(apps.map(app => deleteApp(app)));
}