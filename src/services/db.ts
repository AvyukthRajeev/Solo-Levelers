import { db } from './firebase';
import { APP_THEMES } from '../constants/themes';
import { SHADOWS } from '../constants/shadows';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  limit,
  serverTimestamp, 
  increment,
  writeBatch,
  getCountFromServer,
  runTransaction
} from 'firebase/firestore';

// =============================================
// GAME RULES (Single source of truth)
// =============================================

// XP per importance tier
export const IMPORTANCE_XP: Record<string, number> = {
  normal: 10,
  hard: 15,
  extreme: 20
};

// Level formula: 100 XP = 1 level
export const calculateLevel = (xp: number): number => {
  return Math.floor(xp / 100) + 1;
};

// Rank formula: every 10 levels = new rank (infinite)
const RANK_NAMES = [
  'E-Rank Novice',      // L1-9
  'D-Rank Tracker',     // L10-19
  'C-Rank Hunter',      // L20-29
  'B-Rank Warrior',     // L30-39
  'A-Rank Elite',       // L40-49
  'S-Rank Master',      // L50-59
  'SS-Rank Phantom',    // L60-69
  'SSS-Rank Sovereign', // L70-79
];

export const getRankTitle = (level: number): string => {
  const rankIndex = Math.floor((level - 1) / 10);
  
  if (rankIndex < RANK_NAMES.length) {
    return RANK_NAMES[rankIndex];
  }
  
  // Beyond SSS-Rank: Monarch I, II, III... (infinite)
  const monarchTier = rankIndex - RANK_NAMES.length + 1;
  return `Monarch ${toRoman(monarchTier)}`;
};

function toRoman(num: number): string {
  const vals = [1000,900,500,400,100,90,50,40,10,9,5,4,1];
  const syms = ['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];
  let result = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { result += syms[i]; num -= vals[i]; }
  }
  return result;
}

export const getXpForNextLevel = (currentLevel: number): number => {
  return currentLevel * 100; // Total XP needed to reach next level
};

export const getXpProgressInLevel = (xp: number): number => {
  return xp % 100; // XP progress within current level
};

// =============================================
// USER PROFILE
// =============================================

const verifiedProfiles = new Set<string>();
const pendingProfileChecks = new Map<string, Promise<void>>();

export const createUserProfile = async (userId: string, name: string, email: string, photoUrl?: string): Promise<void> => {
  if (verifiedProfiles.has(userId) || sessionStorage.getItem('hunter_profile_' + userId) === '1') {
    return;
  }

  if (pendingProfileChecks.has(userId)) {
    return pendingProfileChecks.get(userId)!;
  }

  const checkPromise = (async () => {
    try {
      const safeName = name.slice(0, 15);
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        const userData: any = {
          name: safeName,
          email,
          createdAt: serverTimestamp(),
          level: 1,
          xp: 0,
          streak: 0,
          rank: 'E-Rank Novice',
          totalHabits: 0,
          totalLogs: 0
        };
        if (photoUrl) userData.photoUrl = photoUrl;

        await setDoc(userRef, userData);

        // Also create a public leaderboard entry
        const leaderData: any = {
          name: safeName,
          xp: 0,
          level: 1,
          rank: 'E-Rank Novice',
          updatedAt: serverTimestamp()
        };
        if (photoUrl) leaderData.photoUrl = photoUrl;

        await setDoc(doc(db, 'leaderboard', userId), leaderData);
      }

      verifiedProfiles.add(userId);
      try {
        sessionStorage.setItem('hunter_profile_' + userId, '1');
      } catch {}
    } catch (err) {
      console.warn("Could not ensure profile:", err);
    } finally {
      pendingProfileChecks.delete(userId);
    }
  })();

  pendingProfileChecks.set(userId, checkPromise);
  return checkPromise;
};


export const addXPToUser = async (userId: string, xpGained: number, goldGained: number = 0) => {
  const userRef = doc(db, 'users', userId);
  const leaderRef = doc(db, 'leaderboard', userId);

  await runTransaction(db, async (transaction) => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) return;

    const data = userSnap.data();
    const currentXP = data.xp || 0;
    const oldLevel = calculateLevel(currentXP);
    const newXP = Math.max(0, currentXP + xpGained);
    const newLevel = calculateLevel(newXP);
    const newRank = getRankTitle(newLevel);

    const levelDiff = newLevel - oldLevel;
    let newStatPoints = data.unspentStatPoints || 0;
    
    let unlockedAuras: string[] = data.unlockedAuras || ['default'];
    let unlockedShadows: string[] = data.unlockedShadows || [];
    let showcaseShadows: string[] = data.showcase?.shadows || [];

    if (levelDiff > 0) {
      newStatPoints += (levelDiff * 5);
      
      // Check for new Aura milestones dynamically
      APP_THEMES.forEach(theme => {
        if (theme.unlockLevel && newLevel >= theme.unlockLevel && !unlockedAuras.includes(theme.id)) {
          unlockedAuras.push(theme.id);
        }
      });

      // Check for new Shadow milestones dynamically
      SHADOWS.forEach(shadow => {
        if (shadow.unlockLevel && newLevel >= shadow.unlockLevel && !unlockedShadows.includes(shadow.id)) {
          unlockedShadows.push(shadow.id);
          showcaseShadows.push(shadow.id);
        }
      });
    } else if (levelDiff < 0) {
      // If we dropped levels, remove items we no longer qualify for
      unlockedAuras = unlockedAuras.filter(auraId => {
        const theme = APP_THEMES.find(t => t.id === auraId);
        return !theme || !theme.unlockLevel || newLevel >= theme.unlockLevel;
      });
      
      unlockedShadows = unlockedShadows.filter(shadowId => {
        const shadow = SHADOWS.find(s => s.id === shadowId);
        return !shadow || !shadow.unlockLevel || newLevel >= shadow.unlockLevel;
      });
      
      showcaseShadows = showcaseShadows.filter(shadowId => unlockedShadows.includes(shadowId));
    }

    const currentGold = data.gold || 0;
    const newGold = Math.max(0, currentGold + goldGained);

    transaction.update(userRef, {
      xp: newXP,
      level: newLevel,
      rank: newRank,
      gold: newGold,
      unspentStatPoints: newStatPoints,
      unlockedAuras,
      unlockedShadows,
      showcase: {
        ...(data.showcase || { badges: [] }),
        shadows: showcaseShadows
      }
    });

    // Update leaderboard
    transaction.set(leaderRef, {
      xp: newXP,
      level: newLevel,
      rank: newRank,
      updatedAt: serverTimestamp()
    }, { merge: true });
  });
};

export const dbUpdatePenaltyZone = async (userId: string, penaltyZone: { active: boolean, task: string, startedAt: string } | null) => {
  const userRef = doc(db, 'users', userId);
  if (penaltyZone) {
    await updateDoc(userRef, { penaltyZone });
  } else {
    // To clear the penalty zone, we can set it to inactive or delete the field.
    // For simplicity, we just set active to false.
    await updateDoc(userRef, { 'penaltyZone.active': false });
  }
};

export const updateProfilePicture = async (userId: string, photoBase64: string) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { photoUrl: photoBase64 });
  
  const leaderRef = doc(db, 'leaderboard', userId);
  await setDoc(leaderRef, { photoUrl: photoBase64 }, { merge: true });
};

export const updateUserName = async (userId: string, newName: string) => {
  const safeName = newName.slice(0, 15);
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { name: safeName });
  
  const leaderRef = doc(db, 'leaderboard', userId);
  await setDoc(leaderRef, { name: safeName }, { merge: true });
};

export const updateTheme = async (userId: string, newTheme: string) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { theme: newTheme });
};

// =============================================
// HABITS
// =============================================

export const createHabit = async (userId: string, habitData: any) => {
  const habitRef = doc(collection(db, `users/${userId}/habits`));
  
  // Ensure XP matches importance
  const importance = habitData.importance || 'normal';
  const xpReward = IMPORTANCE_XP[importance] || 10;

  await setDoc(habitRef, {
    ...habitData,
    importance,
    xpReward,
    streak: 0,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { totalHabits: increment(1) });
  return habitRef.id;
};

export const updateHabit = async (userId: string, habitId: string, updates: any) => {
  // If importance changed, also update xpReward
  if (updates.importance) {
    updates.xpReward = IMPORTANCE_XP[updates.importance] || 10;
  }

  const habitRef = doc(db, `users/${userId}/habits`, habitId);
  await updateDoc(habitRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
};

export const deleteHabit = async (userId: string, habitId: string) => {
  const habitRef = doc(db, `users/${userId}/habits`, habitId);
  await deleteDoc(habitRef);
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { totalHabits: increment(-1) });
};

export const reorderHabitsDB = async (userId: string, habits: any[]) => {
  const batch = writeBatch(db);
  habits.forEach((habit, index) => {
    const habitRef = doc(db, `users/${userId}/habits`, habit.id);
    batch.update(habitRef, { order: index, updatedAt: serverTimestamp() });
  });
  await batch.commit();
};

// =============================================
// DAILY LOGS
// =============================================

export const getDailyLog = async (userId: string, date: string) => {
  const logRef = doc(db, `users/${userId}/dailyLogs`, date);
  const docSnap = await getDoc(logRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

export const toggleHabitCompletionDB = async (userId: string, dateStr: string, habitId: string, habitXP: number, isCompleting: boolean) => {
  const logRef = doc(db, `users/${userId}/dailyLogs`, dateStr);
  const xpChange = isCompleting ? habitXP : -habitXP;
  
  let actualChange = 0;

  await runTransaction(db, async (transaction) => {
    const logSnap = await transaction.get(logRef);
    
    if (logSnap.exists()) {
      const data = logSnap.data();
      const completedIds = data.completedHabitIds || [];
      const currentlyCompleted = completedIds.includes(habitId);
      
      // Prevent duplicate updates (spam clicking protection)
      if (currentlyCompleted === isCompleting) {
        return; 
      }
      
      actualChange = xpChange;
      
      const newIds = isCompleting 
        ? [...completedIds, habitId]
        : completedIds.filter((id: string) => id !== habitId);
        
      transaction.update(logRef, {
        completedHabitIds: newIds,
        xpEarned: increment(xpChange),
        updatedAt: serverTimestamp()
      });
    } else {
      if (!isCompleting) return; // Can't uncomplete what isn't there
      
      actualChange = xpChange;
      
      // Removed unused userRef transaction read since totalLogs logic moved
      
      transaction.set(logRef, {
        date: dateStr,
        completedHabitIds: [habitId],
        xpEarned: xpChange,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      // userRef was read earlier to satisfy transaction rules, but we no longer need to update totalLogs here.
    }
  });

  if (actualChange !== 0) {
    await addXPToUser(userId, actualChange, actualChange);
  }
};

export const resetTodayLogDB = async (userId: string, dateStr: string) => {
  let dailyLog: any = await getDailyLog(userId, dateStr);
  if (dailyLog) {
    const logRef = doc(db, `users/${userId}/dailyLogs`, dailyLog.id);
    await updateDoc(logRef, {
      completedHabitIds: [],
      xpEarned: 0,
      updatedAt: serverTimestamp()
    });
  }
};

// =============================================
// ACTIVITY LOGS / DAILY METRICS
// =============================================

export const logActivity = async (userId: string, activityData: any) => {
  const { date, metrics, notes } = activityData;
  let dailyLog: any = await getDailyLog(userId, date);

  if (dailyLog) {
    const logRef = doc(db, `users/${userId}/dailyLogs`, dailyLog.id);
    
    // Check if it was previously NOT logged (i.e. no metrics or notes)
    const wasAlreadyLogged = (dailyLog.notes && dailyLog.notes.trim().length > 0) || 
                             (dailyLog.metrics && Object.values(dailyLog.metrics).some(v => v !== undefined && v !== null && v !== ''));
                             
    await updateDoc(logRef, {
      metrics: metrics || {},
      notes: notes || '',
      updatedAt: serverTimestamp()
    });
    
    if (!wasAlreadyLogged) {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { totalLogs: increment(1), lastLogDate: date });
    }
  } else {
    const logRef = doc(db, `users/${userId}/dailyLogs`, date);
    await setDoc(logRef, {
      date,
      completedHabitIds: [],
      xpEarned: 0,
      metrics: metrics || {},
      notes: notes || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { totalLogs: increment(1), lastLogDate: date });
  }

  // Enforce 60-day retention limit (matches GameContext listener)
  const q = query(collection(db, `users/${userId}/dailyLogs`), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  if (snapshot.docs.length > 60) {
    const batch = writeBatch(db);
    const toDelete = snapshot.docs.slice(60); // Keep the 60 most recent, delete the rest
    toDelete.forEach(docSnap => batch.delete(docSnap.ref));
    await batch.commit();
  }
};

export const deleteDailyLog = async (userId: string, logId: string) => {
  const logRef = doc(db, `users/${userId}/dailyLogs`, logId);
  const docSnap = await getDoc(logRef);
  if (docSnap.exists()) {
    await deleteDoc(logRef);
    
    // Optional: Decrement totalLogs if you track it closely
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { totalLogs: increment(-1) });
  }
};

// =============================================
// LEADERBOARD
// =============================================

export const getLeaderboard = async (maxResults: number = 50) => {
  const q = query(
    collection(db, 'leaderboard'),
    orderBy('xp', 'desc'),
    limit(maxResults)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

export const getLeaderboardEntry = async (userId: string) => {
  const leaderRef = doc(db, 'leaderboard', userId);
  const docSnap = await getDoc(leaderRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

export const getUserRankNumber = async (xp: number) => {
  try {
    const q = query(collection(db, 'leaderboard'), where('xp', '>', xp));
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count + 1;
  } catch (err) {
    console.error(err);
    return null;
  }
};

// =============================================
// SUMMARIES
// =============================================

export const generateWeeklySummary = async (userId: string, weekStart: string, weekEnd: string) => {
  const q = query(
    collection(db, `users/${userId}/dailyLogs`), 
    where("date", ">=", weekStart),
    where("date", "<=", weekEnd)
  );
  const querySnapshot = await getDocs(q);
  let totalXP = 0;
  let totalCompletions = 0;
  
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    totalXP += data.xpEarned || 0;
    totalCompletions += (data.completedHabitIds || []).length;
  });

  const summaryRef = doc(collection(db, `users/${userId}/summaries`));
  await setDoc(summaryRef, {
    weekStart,
    weekEnd,
    totalXP,
    totalCompletions,
    createdAt: serverTimestamp()
  });
};

// =============================================
// ADMIN
// =============================================

export const getAllUsers = async () => {
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const resetUserXP = async (userId: string) => {
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, {
    xp: 0,
    level: 1,
    rank: getRankTitle(1)
  }, { merge: true });
  
  const leaderRef = doc(db, 'leaderboard', userId);
  await setDoc(leaderRef, {
    xp: 0,
    level: 1,
    rank: getRankTitle(1),
    updatedAt: serverTimestamp()
  }, { merge: true });
};

export const resetAllUsersXP = async () => {
  const users = await getAllUsers();
  
  // Use sequential setDoc with merge instead of batch to avoid 500-op limits 
  // and 'document not found' errors if a user is missing a leaderboard doc.
  for (const user of users) {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, { xp: 0, level: 1, rank: getRankTitle(1) }, { merge: true });
    
    const leaderRef = doc(db, 'leaderboard', user.id);
    await setDoc(leaderRef, { xp: 0, level: 1, rank: getRankTitle(1), updatedAt: serverTimestamp() }, { merge: true });
  }
};

export const editUserAdmin = async (userId: string, newName: string, newXp: number) => {
  const newLevel = calculateLevel(newXp);
  const newRank = getRankTitle(newLevel);
  
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, {
    name: newName,
    xp: newXp,
    level: newLevel,
    rank: newRank
  }, { merge: true });
  
  const leaderRef = doc(db, 'leaderboard', userId);
  await setDoc(leaderRef, {
    name: newName,
    xp: newXp,
    level: newLevel,
    rank: newRank,
    updatedAt: serverTimestamp()
  }, { merge: true });
};

export const deleteUserAdmin = async (userId: string) => {
  const userRef = doc(db, 'users', userId);
  await deleteDoc(userRef);
  
  const leaderRef = doc(db, 'leaderboard', userId);
  await deleteDoc(leaderRef);
};

export const allocateStatPointsDB = async (userId: string, statName: string, points: number) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    unspentStatPoints: increment(-points),
    [`stats.${statName}`]: increment(points)
  });
};

export const buyShopItemDB = async (userId: string, cost: number, itemType: string) => {
  const userRef = doc(db, 'users', userId);
  if (itemType === 'potions' || itemType === 'boosters') {
    await updateDoc(userRef, {
      gold: increment(-cost),
      [`inventory.${itemType}`]: increment(1)
    });
  } else if (itemType.startsWith('theme_')) {
     await updateDoc(userRef, {
      gold: increment(-cost),
      theme: itemType.replace('theme_', ''),
      [`inventory.${itemType}`]: 1
    });
  }
};

export const updateShowcaseDB = async (userId: string, showcase: { shadows: string[], badges: string[] }) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { showcase });
};

export const updateProfileAestheticsDB = async (userId: string, aesthetics: { aura: string; background: string; nameplate: string; }) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { profileAesthetics: aesthetics });
};

export const dbHardResetAccount = async (userId: string) => {
  const userRef = doc(db, 'users', userId);
  
  // Wipe all daily logs
  const logsSnapshot = await getDocs(collection(userRef, 'dailyLogs'));
  const batch = writeBatch(db);
  logsSnapshot.forEach(logDoc => {
    batch.delete(logDoc.ref);
  });
  
  // Fully reset user profile to default
  const resetData = {
    level: 1,
    xp: 0,
    rank: getRankTitle(1),
    gold: 0,
    unspentStatPoints: 0,
    stats: {
      discipline: 0,
      consistency: 0,
      focus: 0,
      wellness: 0,
      productivity: 0
    },
    unlockedAuras: ['default'],
    unlockedShadows: [],
    showcase: {
      shadows: [],
      badges: []
    },
    theme: 'default'
  };
  
  batch.update(userRef, resetData);
  
  // Update leaderboard
  batch.update(doc(db, 'leaderboard', userId), {
    level: 1,
    xp: 0,
    rank: getRankTitle(1),
    updatedAt: serverTimestamp()
  });
  
  await batch.commit();
};

export const processMidnightPenaltiesDB = async (userId: string, todayStr: string, habits: any[]) => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) return;

  const data = userSnap.data();
  const lastActiveDate = data.lastActiveDate;

  if (!lastActiveDate || lastActiveDate === todayStr) {
    if (lastActiveDate !== todayStr) {
      await updateDoc(userRef, { lastActiveDate: todayStr });
    }
    return;
  }

  const [lastY, lastM, lastD] = lastActiveDate.split('-').map(Number);
  const [currY, currM, currD] = todayStr.split('-').map(Number);
  
  const lastDateObj = new Date(lastY, lastM - 1, lastD);
  const currDateObj = new Date(currY, currM - 1, currD);
  
  if (lastDateObj >= currDateObj) {
    await updateDoc(userRef, { lastActiveDate: todayStr });
    return;
  }

  const missingDates: string[] = [];
  const iterDate = new Date(lastDateObj);
  iterDate.setDate(iterDate.getDate() + 1);
  
  while (iterDate < currDateObj) {
    const y = iterDate.getFullYear();
    const m = String(iterDate.getMonth() + 1).padStart(2, '0');
    const d = String(iterDate.getDate()).padStart(2, '0');
    missingDates.push(`${y}-${m}-${d}`);
    iterDate.setDate(iterDate.getDate() + 1);
  }

  if (missingDates.length > 0) {
    let totalPenalty = 0;
    
    const logsPromises = missingDates.map(date => getDoc(doc(db, `users/${userId}/dailyLogs`, date)));
    const logsSnaps = await Promise.all(logsPromises);
    
    missingDates.forEach((date, i) => {
      const snap = logsSnaps[i];
      const completedHabitIds: string[] = snap.exists() ? (snap.data().completedHabitIds || []) : [];
      
      habits.forEach(habit => {
        if (habit.isHabit !== false) {
          // Convert Firestore Timestamp or string to comparable date string
          let createdDate = '';
          if (habit.createdAt) {
            if (typeof habit.createdAt === 'string') {
              createdDate = habit.createdAt;
            } else if (habit.createdAt.toDate) {
              // Firestore Timestamp
              const d = habit.createdAt.toDate();
              createdDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            }
          }
          if (!createdDate || createdDate <= date) {
            if (!completedHabitIds.includes(habit.id)) {
              let penalty = habit.xpReward || 10;
              if (habit.importance === 'extreme') penalty = 15;
              else if (habit.importance === 'hard') penalty = 10;
              else if (habit.importance === 'normal') penalty = 5;
              totalPenalty += penalty;
            }
          }
        }
      });
    });
    
    if (totalPenalty > 0) {
      await addXPToUser(userId, -totalPenalty);
    }
  }

  await updateDoc(userRef, { lastActiveDate: todayStr });
};
