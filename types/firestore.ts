import type { Timestamp } from 'firebase/firestore';

type FirestoreTimestamp = Timestamp;

export interface UserProfile {
    uid: string;
    email: string;
    displayName?: string;
    photoURL?: string;
    role?: 'user' | 'admin';
    createdAt: FirestoreTimestamp;
    lastLogin: FirestoreTimestamp;

    // Recovery Stats
    streak: number;
    longestStreak: number;
    lastRelapseDate: FirestoreTimestamp | null;
    totalUrgesLogged: number;

    // Onboarding Data
    whyQuit: string;
    frequencyLevel: 'daily' | 'weekly' | 'monthly' | 'rarely';
    mainTriggers: string[];
    motivationText?: string;

    // Commitment
    commitmentStatement?: string;
    commitmentCreatedAt?: FirestoreTimestamp;

    // Progress
    starter7CurrentDay: number; // 1-7
    transformationCurrentDay?: number; // 1-30
    points: number;
lastRewardEventId?: string;
lastRewardEventType?: 'urge' | 'journal';
    rankLevel: string; // 'Novice', 'Apprentice', etc.

    // Settings
    settings: {
        notifications: boolean;
        theme: 'dark' | 'light' | 'system';
        isPro: boolean;
    };
}

export interface UrgeLog {
    id?: string;
    userId: string;
    urgeLevel: number; // 1-10
    triggerType: string;
    actedOut: boolean;
    notes?: string;
    createdAt: FirestoreTimestamp;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    hourOfDay?: number; // 0-23
    dayOfWeek?: number; // 0-6 (Sun-Sat)
    durationMinutes?: number;
    emotionalState?: string; // Hungry, Angry, Lonely, Tired, Bored, Stressed
}

export interface JournalEntry {
    id?: string;
    userId: string;
    title: string;
    body: string;
    moodScore: number; // 1-5
    tags: string[];
    createdAt: FirestoreTimestamp;
    aiFeedback?: string; // For future Pro feature
}

export interface DailyCheckin {
    id?: string;
    userId: string;
    dateKey: string; // yyyy-mm-dd
    mood: number; // 1-5
    energy: number; // 1-5
    urgeRisk: 'low' | 'medium' | 'high';
    intention: string;
    createdAt: FirestoreTimestamp;
    updatedAt?: FirestoreTimestamp;
}

export interface InterventionEvent {
    id?: string;
    userId: string;
    interventionType: 'timer' | 'breathing' | 'survival-mode' | 'pattern-break';
    triggerReason: 'manual' | 'high-risk-window' | 'high-intensity-urge';
    outcome: 'passed' | 'struggling' | 'relapsed';
    effectivenessScore?: number; // 1-5
    createdAt: FirestoreTimestamp;
}

export interface ChallengeTask {
    id: string;
    type: 'starter7';
    dayNumber: number;
    title: string;
    description: string;
    actionItem: string;
    isCompleted?: boolean; // Client-side hydration
}
