/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const PROJECT_ID = 'hoperising-6ac69';
const DEFAULT_SERVICE_ACCOUNT_PATH = path.join(process.cwd(), 'firebase', 'serviceAccount.json');

function getServiceAccountPath() {
  return process.env.FIREBASE_SERVICE_ACCOUNT_PATH || DEFAULT_SERVICE_ACCOUNT_PATH;
}

function loadServiceAccount() {
  const serviceAccountPath = getServiceAccountPath();

  if (!fs.existsSync(serviceAccountPath)) {
    throw new Error(
      `Service account file not found at: ${serviceAccountPath}\n` +
      'Expected file: firebase/serviceAccount.json\n' +
      'You can also set FIREBASE_SERVICE_ACCOUNT_PATH to an absolute path.'
    );
  }

  const raw = fs.readFileSync(serviceAccountPath, 'utf8');
  return JSON.parse(raw);
}

function initializeAdmin(serviceAccount) {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id || PROJECT_ID,
    });
  }

  const db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });
  return db;
}

function buildSeedData(timestamp) {
  const userId = 'seed_user_demo_001';
  const partnerUserId = 'seed_user_partner_002';
  const urgeId = 'seed_urge_001';
  const partnershipId = 'seed_partnership_001';

  return {
    users: [
      {
        id: userId,
        data: {
          uid: userId,
          email: 'demo@hoperising.app',
          displayName: 'Demo Recovering User',
          createdAt: timestamp,
          updatedAt: timestamp,
          streakCurrent: 12,
          streakLongest: 37,
          recoveryScore: 82,
          isPro: false,
          mainTriggers: ['late-night-phone', 'stress', 'loneliness'],
          settings: { notifications: true, theme: 'dark' },
          role: 'user',
        },
      },
      {
        id: partnerUserId,
        data: {
          uid: partnerUserId,
          email: 'partner@hoperising.app',
          displayName: 'Accountability Partner',
          createdAt: timestamp,
          updatedAt: timestamp,
          streakCurrent: 30,
          streakLongest: 64,
          recoveryScore: 91,
          isPro: true,
          mainTriggers: ['fatigue'],
          settings: { notifications: true, theme: 'dark' },
          role: 'user',
        },
      },
    ],

    urge_logs: [
      {
        id: urgeId,
        data: {
          userId,
          intensity: 8,
          trigger: 'Late-night scrolling',
          emotion: 'stressed',
          actedOut: false,
          createdAt: timestamp,
          timeOfDay: 'night',
        },
      },
    ],

    intervention_events: [
      {
        id: 'seed_intervention_001',
        data: {
          userId,
          urgeId,
          interventionType: 'timer',
          duration: 60,
          success: true,
          createdAt: timestamp,
          outcome: 'passed',
        },
      },
    ],

    streak_events: [
      {
        id: 'seed_streak_event_001',
        data: {
          userId,
          eventType: 'clean_day',
          delta: 1,
          streakAfter: 12,
          createdAt: timestamp,
        },
      },
    ],

    journal_entries: [
      {
        id: 'seed_journal_001',
        data: {
          userId,
          title: 'Protecting my evening routine',
          body: 'I removed social media from my phone and walked for 15 minutes after dinner.',
          moodScore: 4,
          tags: ['discipline', 'night-routine', 'self-control'],
          createdAt: timestamp,
        },
      },
    ],

    program_progress: [
      {
        id: 'seed_program_progress_001',
        data: {
          userId,
          programType: 'starter7',
          currentDay: 3,
          completedDays: [1, 2],
          status: 'active',
          lastCompletedAt: timestamp,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
    ],

    daily_stats: [
      {
        id: `${userId}_2026-03-07`,
        data: {
          userId,
          dateKey: '2026-03-07',
          urgesLogged: 2,
          victories: 2,
          relapses: 0,
          journalEntries: 1,
          recoveryScore: 82,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
    ],

    risk_states: [
      {
        id: 'seed_risk_state_001',
        data: {
          userId,
          riskLevel: 'medium',
          dominantWindow: '23:00-01:00',
          triggerPattern: ['fatigue', 'isolation'],
          confidence: 0.74,
          recommendedAction: 'Start urge timer + box breathing',
          updatedAt: timestamp,
        },
      },
    ],

    replacement_habits: [
      {
        id: 'seed_habit_001',
        data: {
          userId,
          title: 'Night Walk',
          cue: 'After dinner',
          routine: 'Walk outside for 15 minutes',
          reward: 'Lower urge intensity and better sleep',
          frequency: 'daily',
          status: 'active',
          streak: 5,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
    ],

    accountability_partners: [
      {
        id: partnershipId,
        data: {
          requesterId: userId,
          partnerId: partnerUserId,
          status: 'active',
          checkinFrequency: 'daily',
          createdAt: timestamp,
          acceptedAt: timestamp,
          lastCheckinAt: timestamp,
        },
      },
    ],

    partner_checkins: [
      {
        id: 'seed_partner_checkin_001',
        data: {
          partnershipId,
          userId,
          partnerUserId,
          message: 'Completed my plan and stayed clean tonight.',
          mood: 'motivated',
          createdAt: timestamp,
        },
      },
    ],

    notifications: [
      {
        id: 'seed_notification_001',
        data: {
          userId,
          type: 'daily_reminder',
          title: 'Evening Risk Window',
          body: 'Take a 60-second breathing break before bed.',
          read: false,
          createdAt: timestamp,
        },
      },
    ],

    weekly_reports: [
      {
        id: 'seed_weekly_report_001',
        data: {
          userId,
          weekStart: '2026-03-03',
          weekEnd: '2026-03-09',
          totalUrges: 6,
          avgIntensity: 5.1,
          victories: 5,
          relapses: 1,
          recoveryScore: 79,
          createdAt: timestamp,
        },
      },
    ],

    subscriptions: [
      {
        id: 'seed_subscription_001',
        data: {
          userId,
          plan: 'free',
          status: 'active',
          provider: 'stripe',
          cancelAtPeriodEnd: false,
          currentPeriodStart: timestamp,
          currentPeriodEnd: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
    ],

    system_metrics: [
      {
        id: 'seed_metric_001',
        data: {
          metricType: 'daily_active_users',
          value: 1,
          unit: 'count',
          periodDate: '2026-03-07',
          source: 'seed',
          createdAt: timestamp,
        },
      },
    ],

    ai_sessions: [
      {
        id: 'seed_ai_session_001',
        data: {
          userId,
          sessionType: 'urge_coach',
          messagesCount: 4,
          lastMessageAt: timestamp,
          summary: 'User de-escalated urge using timer + breathing exercise.',
          createdAt: timestamp,
          updatedAt: timestamp,
        },
      },
    ],
  };
}

async function seedCollection(db, collectionName, docs) {
  console.log(`\n[init-db] ▶ Seeding collection: ${collectionName}`);
  try {
    const batch = db.batch();

    docs.forEach((entry) => {
      const ref = db.collection(collectionName).doc(entry.id);
      batch.set(ref, entry.data, { merge: true });
    });

    await batch.commit();
    console.log(`[init-db] ✅ ${collectionName} seeded (${docs.length} doc${docs.length > 1 ? 's' : ''})`);
    return { ok: true, collectionName, count: docs.length };
  } catch (error) {
    console.error(`[init-db] ❌ Failed to seed ${collectionName}:`, error.message);
    return { ok: false, collectionName, error };
  }
}

async function run() {
  console.log('────────────────────────────────────────────────────');
  console.log('[init-db] HopeRising Firestore initialization started');
  console.log(`[init-db] Target project: ${PROJECT_ID}`);

  let failures = 0;

  try {
    const serviceAccount = loadServiceAccount();
    const db = initializeAdmin(serviceAccount);
    const timestamp = admin.firestore.Timestamp.now();
    const seedData = buildSeedData(timestamp);

    const collectionNames = Object.keys(seedData);
    console.log(`[init-db] Preparing to seed ${collectionNames.length} collections...`);

    for (const collectionName of collectionNames) {
      const result = await seedCollection(db, collectionName, seedData[collectionName]);
      if (!result.ok) failures += 1;
    }

    if (failures > 0) {
      console.error(`\n[init-db] Completed with ${failures} failed collection(s).`);
      process.exitCode = 1;
    } else {
      console.log('\n[init-db] ✅ Firestore initialization completed successfully.');
      console.log('[init-db] You can now use the seeded data for local development/testing.');
    }
  } catch (error) {
    console.error('\n[init-db] Fatal error during initialization:', error.message);
    process.exitCode = 1;
  } finally {
    if (admin.apps.length > 0) {
      await Promise.all(admin.apps.map((app) => app.delete())).catch(() => undefined);
    }
    console.log('────────────────────────────────────────────────────');
  }
}

if (require.main === module) {
  run();
}
