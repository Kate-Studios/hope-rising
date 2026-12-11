import { db } from "./client";
import {
    collection,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    Timestamp,
    runTransaction
} from "firebase/firestore";
import { UserProfile, UrgeLog, JournalEntry, DailyCheckin, InterventionEvent } from "@/types/firestore";

export type CombinedStats = {
    totalUrges: number;
    relapses: number;
    victories: number;
    journalCount: number;
    topTriggers: { name: string; count: number }[];
    timeOfDay: { name: string; value: number }[];
    dailyActivity: { name: string; urges: number }[];
    weeklyIntensity: { day: string; intensity: number; sampleCount: number }[];
    weeklyVictories: number;
};

type UserProfileUpdate = Partial<Omit<UserProfile, "settings">> & {
    settings?: Partial<UserProfile["settings"]>;
};

const USER_EDITABLE_KEYS = new Set([
    "displayName",
    "whyQuit",
    "motivationText",
    "mainTriggers",
    "frequencyLevel",
    "commitmentStatement",
    "commitmentCreatedAt",
    "settings",
]);

function toStartOfDay(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getDateKey(date = new Date()) {
    return date.toISOString().slice(0, 10);
}


// User Profile Helpers
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
    } else {
        return null;
    }
}

export async function createUserProfile(uid: string, email: string, data: Partial<UserProfile> = {}) {
    const userRef = doc(db, "users", uid);
    const initialProfile: UserProfile = {
        uid,
        email,
        createdAt: Timestamp.now(),
        lastLogin: Timestamp.now(),
        streak: 0,
        longestStreak: 0,
        lastRelapseDate: null,
        totalUrgesLogged: 0,
        whyQuit: "",
        frequencyLevel: "daily", // Default, updated in onboarding
        mainTriggers: [],
        starter7CurrentDay: 1,
        points: 0,
        rankLevel: "Novice",
        settings: {
            notifications: true,
            theme: "dark",
            isPro: false
        },
        ...data
    };

    await setDoc(userRef, initialProfile, { merge: true });
    return initialProfile;
}

export async function updateUserProfile(uid: string, data: UserProfileUpdate) {
    const keys = Object.keys(data);

    const invalidKeys = keys.filter((key) => !USER_EDITABLE_KEYS.has(key));
    if (invalidKeys.length > 0) {
        throw new Error(`Attempted to update restricted fields: ${invalidKeys.join(", ")}`);
    }

    if (data.settings) {
        const allowedSettingKeys = new Set(["notifications", "theme"]);
        const settingKeys = Object.keys(data.settings);
        const invalidSettings = settingKeys.filter((key) => !allowedSettingKeys.has(key));
        if (invalidSettings.length > 0) {
            throw new Error(`Attempted to update restricted settings fields: ${invalidSettings.join(", ")}`);
        }
    }

    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, data);
}

export async function checkAndUpdateStreak(uid: string) {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
        const userData = userSnap.data() as UserProfile;

        // Default to a safe past date if lastRelapseDate is missing (e.g., createdAt or now)
        // If lastRelapseDate is null, it might mean they haven't relapsed since creating account.
        // We'll calculate from createdAt in that case.
        const createdAtDate = userData.createdAt?.toDate?.() || new Date();
        const startDateRaw = userData.lastRelapseDate?.toDate?.() || createdAtDate;
        const startDate = toStartOfDay(startDateRaw);
        const now = toStartOfDay(new Date());

        // Calculate difference in days
        const diffTime = now.getTime() - startDate.getTime();
        const diffDays = diffTime < 0 ? 0 : Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // Only update if the calculated streak is different (and strictly arguably greater or equal, but let's trust the calc)
        // Note: This logic assumes 'streak' is strictly 'days clean'. 
        if (userData.streak !== diffDays) {
            const updates: Partial<UserProfile> = {
                streak: diffDays
            };

            // Check for new High Score
            if (diffDays > (userData.longestStreak || 0)) {
                updates.longestStreak = diffDays;
            }

            // Award daily points? Matches spec "Clean Day: +10 Points".
            // Implementation detail: To avoid spamming points on every page load, we'd need a 'lastPointsAwardedDate'.
            // For MVP/Free version, we might skip the points auto-add or simplisticly add it. 
            // Let's stick to just updating the streak visuals for now to ensure data accuracy.

            try {
                await updateDoc(userRef, updates);
            } catch (error) {
                // In stricter Firestore rule sets, streak persistence can be blocked.
                // We still return the computed values so dashboard rendering doesn't fail.
                console.warn("Unable to persist streak update; using computed streak locally.", error);
            }
            return { ...userData, ...updates };
        }
        return userData;
    }
    return null;
}

// Urge Log Helpers
export async function addUrgeLog(log: Omit<UrgeLog, "id">) {
    const logsRef = collection(db, "urge_logs");
        const {
        notes,
        hourOfDay,
        dayOfWeek,
        durationMinutes,
        emotionalState,
        ...requiredFields
    } = log;

    const newLog = {
        ...requiredFields,
        ...(notes !== undefined ? { notes } : {}),
        ...(hourOfDay !== undefined ? { hourOfDay } : {}),
        ...(dayOfWeek !== undefined ? { dayOfWeek } : {}),
        ...(durationMinutes !== undefined ? { durationMinutes } : {}),
        ...(emotionalState !== undefined ? { emotionalState } : {}),
        createdAt: log.createdAt || Timestamp.now()
    };
    const newLogRef = doc(logsRef);

    await runTransaction(db, async (tx) => {
        const userRef = doc(db, "users", log.userId);
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) return;

        tx.set(newLogRef, newLog);
tx.set(
    doc(db, "users", log.userId, "reward_receipts", `urge_${newLogRef.id}`),
    {
        eventId: newLogRef.id,
        eventType: "urge"
    }
);
        const userData = userSnap.data() as UserProfile;
        const updates: Partial<UserProfile> = {
            totalUrgesLogged: (userData.totalUrgesLogged || 0) + 1,
            points: (userData.points || 0) + 5,
lastRewardEventId: newLogRef.id,
lastRewardEventType: "urge",
        };

        if (log.actedOut) {
            updates.streak = 0;
            updates.lastRelapseDate = Timestamp.now();
        }

        tx.update(userRef, updates);
    });

    return newLogRef.id;
}

export async function getRecentUrges(userId: string, limitCount = 7) {
    const logsRef = collection(db, "urge_logs");
    const indexedQuery = query(
        logsRef,
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
    );

    try {
        const querySnapshot = await getDocs(indexedQuery);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UrgeLog));
    } catch (error) {
        // Fallback path for environments where the composite index is not deployed yet.
        // This keeps the dashboard usable instead of hard-failing.
        console.warn("Indexed urge query failed, using fallback query.", error);
        const fallbackQuery = query(logsRef, where("userId", "==", userId));
        const fallbackSnapshot = await getDocs(fallbackQuery);

        return fallbackSnapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() } as UrgeLog))
            .sort((a, b) => {
                const aTime = a.createdAt?.toDate?.()?.getTime?.() ?? 0;
                const bTime = b.createdAt?.toDate?.()?.getTime?.() ?? 0;
                return bTime - aTime;
            })
            .slice(0, limitCount);
    }
}

// Journal Helpers
export async function addJournalEntry(entry: Omit<JournalEntry, "id" | "createdAt">) {
    const journalRef = collection(db, "journal_entries");
    const newEntry = {
        ...entry,
        createdAt: Timestamp.now()
    };
    const newEntryRef = doc(journalRef);

    await runTransaction(db, async (tx) => {
        const userRef = doc(db, "users", entry.userId);
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) return;

        tx.set(newEntryRef, newEntry);
tx.set(
    doc(db, "users", entry.userId, "reward_receipts", `journal_${newEntryRef.id}`),
    {
        eventId: newEntryRef.id,
        eventType: "journal"
    }
);
        const userData = userSnap.data() as UserProfile;
        tx.update(userRef, {
            points: (userData.points || 0) + 15,
lastRewardEventId: newEntryRef.id,
lastRewardEventType: "journal"
        });
    });

    return newEntryRef.id;
}

export async function getJournalEntries(userId: string, limitCount = 10) {
    const journalRef = collection(db, "journal_entries");
    const q = query(
        journalRef,
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as JournalEntry));
}

export async function getCombinedStats(userId: string): Promise<CombinedStats> {
    const urgeLogs = await getRecentUrges(userId, 100); // Fetch last 100 for stats
    const journalEntries = await getJournalEntries(userId, 100);

    // Calculate Relapses
    const relapseCount = urgeLogs.filter(log => log.actedOut).length;
    const victoryCount = urgeLogs.filter(log => !log.actedOut).length;

    // Calculate Triggers
    const triggers: Record<string, number> = {};
    urgeLogs.forEach(log => {
        if (log.triggerType) {
            triggers[log.triggerType] = (triggers[log.triggerType] || 0) + 1;
        }
    });

    // Sort Triggers
    const topTriggers = Object.entries(triggers)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    // Activity by Time of Day
    const timeOfDay: Record<string, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 };
    urgeLogs.forEach(log => {
        if (log.timeOfDay && timeOfDay[log.timeOfDay] !== undefined) {
            timeOfDay[log.timeOfDay]++;
        }
    });

    // Calculate Daily Activity (Last 7 Days)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dailyActivity = Array(7).fill(0).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i)); // Go back 6, 5, ... 0 days
        const dayName = days[d.getDay()];

        // Count urges for this day
        const count = urgeLogs.filter(log => {
            const logDate = log.createdAt.toDate();
            return logDate.getDate() === d.getDate() &&
                logDate.getMonth() === d.getMonth() &&
                logDate.getFullYear() === d.getFullYear();
        }).length;

        return { name: dayName, urges: count };
    });

       const now = new Date();
    const weekStart = toStartOfDay(now);
    weekStart.setDate(weekStart.getDate() - 6);

    let weeklyLogs = urgeLogs;

    if (urgeLogs.length >= 100) {
        const weeklyQuery = query(
            collection(db, "urge_logs"),
            where("userId", "==", userId),
            where("createdAt", ">=", Timestamp.fromDate(weekStart)),
            where("createdAt", "<=", Timestamp.fromDate(now))
        );

        const snapshot = await getDocs(weeklyQuery);

        weeklyLogs = snapshot.docs.map(
            doc => ({ id: doc.id, ...doc.data() } as UrgeLog)
        );
    }

    const weeklyIntensity = Array(7).fill(0).map((_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);

        const dayLogs = weeklyLogs.filter(log => {
            const logDate = log.createdAt.toDate();

            return logDate <= now &&
                logDate.getDate() === d.getDate() &&
                logDate.getMonth() === d.getMonth() &&
                logDate.getFullYear() === d.getFullYear() &&
                Number.isFinite(log.urgeLevel) &&
                log.urgeLevel >= 1 &&
                log.urgeLevel <= 10;
        });

        const sampleCount = dayLogs.length;

        const avgIntensity = sampleCount > 0
            ? dayLogs.reduce(
                (sum, log) => sum + log.urgeLevel,
                0
            ) / sampleCount
            : 0;

        return {
            day: days[d.getDay()],
            intensity: avgIntensity,
            sampleCount
        };
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyVictories = urgeLogs.filter(log => !log.actedOut && log.createdAt.toDate() >= sevenDaysAgo).length;

    return {
        totalUrges: urgeLogs.length,
        relapses: relapseCount,
        victories: victoryCount,
        journalCount: journalEntries.length,
        topTriggers,
        timeOfDay: [
            { name: 'Morning', value: timeOfDay.morning },
            { name: 'Afternoon', value: timeOfDay.afternoon },
            { name: 'Evening', value: timeOfDay.evening },
            { name: 'Night', value: timeOfDay.night },
        ],
        dailyActivity,
        weeklyIntensity,
        weeklyVictories
    };
}

// Program Helpers
export async function completeProgramDay(userId: string, dayNumber: number) {
    const userRef = doc(db, "users", userId);

    return runTransaction(db, async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) return false;

        const userData = userSnap.data() as UserProfile;
        if (userData.starter7CurrentDay !== dayNumber) {
            console.warn("User tried to complete a day out of order");
            return false;
        }

        tx.update(userRef, {
            starter7CurrentDay: dayNumber + 1,
            points: (userData.points || 0) + 50
        });
        return true;
    });
}

export async function completeTransformationDay(userId: string, dayNumber: number) {
    const userRef = doc(db, "users", userId);

    return runTransaction(db, async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) return false;

        const userData = userSnap.data() as UserProfile;
        const currentDay = userData.transformationCurrentDay || 1;

        if (currentDay !== dayNumber) {
            console.warn("User tried to complete a day out of order");
            return false;
        }

        tx.update(userRef, {
            transformationCurrentDay: dayNumber + 1,
            points: (userData.points || 0) + 100
        });

        return true;
    });
}

export async function upsertDailyCheckin(checkin: Omit<DailyCheckin, "id" | "createdAt" | "updatedAt" | "dateKey"> & { date?: Date }) {
    const date = checkin.date || new Date();
    const dateKey = getDateKey(date);

    const ref = doc(db, "daily_checkins", `${checkin.userId}_${dateKey}`);
    const existing = await getDoc(ref);

    if (existing.exists()) {
        await updateDoc(ref, {
            ...checkin,
            dateKey,
            updatedAt: Timestamp.now(),
        });
        return { id: ref.id, updated: true };
    }

    await setDoc(ref, {
        ...checkin,
        dateKey,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });

    return { id: ref.id, updated: false };
}

export async function getTodayCheckin(userId: string): Promise<DailyCheckin | null> {
    const dateKey = getDateKey(new Date());
    const ref = doc(db, "daily_checkins", `${userId}_${dateKey}`);
    const snap = await getDoc(ref);
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as DailyCheckin) : null;
}

export async function addInterventionEvent(event: Omit<InterventionEvent, "id" | "createdAt">) {
    const ref = collection(db, "intervention_events");
    const docRef = await addDoc(ref, {
        ...event,
        createdAt: Timestamp.now(),
    });
    return docRef.id;
}
