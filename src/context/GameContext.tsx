/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Habit, DailyLog, UserProfile, GameState } from '../types';
import { format, subDays } from 'date-fns';
import { useAuth } from './AuthContext';
import { db } from '../services/firebase';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { 
  createHabit, 
  updateHabit as dbUpdateHabit, 
  deleteHabit as dbDeleteHabit,
  toggleHabitCompletionDB,
  logActivity as dbLogActivity,
  calculateLevel,
  getRankTitle,
  getXpProgressInLevel,
  reorderHabitsDB,
  addXPToUser,
  resetTodayLogDB,
  updateProfilePicture as dbUpdateProfilePicture,
  updateUserName as dbUpdateUserName,
  deleteDailyLog as dbDeleteDailyLog,
  updateTheme as dbUpdateTheme,
  allocateStatPointsDB,
  buyShopItemDB,
  updateShowcaseDB,
  updateProfileAestheticsDB,
  dbUpdatePenaltyZone,
  dbHardResetAccount,
  processMidnightPenaltiesDB
} from '../services/db';

interface GameContextType extends GameState {
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitCompletion: (habitId: string, date?: string) => Promise<void>;
  logActivity: (date: string, metrics: Record<string, any>, notes: string) => Promise<void>;
  reorderHabits: (reorderedHabits: Habit[]) => Promise<void>;
  clearCurrentLevelXP: () => Promise<void>;
  hardResetAccount: () => Promise<void>;
  updateProfilePicture: (photoBase64: string) => Promise<void>;
  updateUserName: (newName: string) => Promise<void>;
  updateTheme: (newTheme: string) => Promise<void>;
  deleteDailyLog: (dateStr: string) => Promise<void>;
  allocateStatPoints: (statName: string, points: number) => Promise<void>;
  buyShopItem: (cost: number, itemType: string) => Promise<void>;
  updateShowcase: (showcase: { shadows: string[], badges: string[] }) => Promise<void>;
  updateProfileAesthetics: (aesthetics: { aura: string; background: string; nameplate: string; }) => Promise<void>;
  escapePenaltyZone: () => Promise<void>;
  isInitialLoaded: boolean;
  xpInLevel: number;
  xpToNextLevel: number;
}

const defaultProfile: UserProfile = {
  xp: 0,
  level: 1,
  rankTitle: 'E-Rank Novice',
  achievements: [],
  gold: 0,
  unspentStatPoints: 0,
  stats: {
    discipline: 0,
    consistency: 0,
    focus: 0,
    wellness: 0,
    productivity: 0
  },
  unlockedShadows: [],
  unlockedBadges: [],
  unlockedAuras: [],
  showcase: {
    shadows: [],
    badges: []
  },
  inventory: {
    potions: 0,
    boosters: 0
  },
  profileAesthetics: {
    aura: 'cyan',
    background: 'stardust',
    nameplate: 'glow'
  }
};

const initialState: GameState = {
  habits: [],
  logs: [],
  profile: defaultProfile,
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [state, setState] = useState<GameState>(initialState);
  const [isInitialLoaded, setIsInitialLoaded] = useState(false);
  const actionLocks = useRef<Set<string>>(new Set());
  const hasCheckedPenalties = useRef(false);
  const userLoadedRef = useRef(false);
  const habitsLoadedRef = useRef(false);
  const reorderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore cached theme immediately on mount to prevent any visual theme flicker
  useEffect(() => {
    const cachedTheme = localStorage.getItem('sl_theme');
    if (cachedTheme) {
      document.documentElement.setAttribute('data-theme', cachedTheme);
    }
  }, []);

  useEffect(() => {
    if (user && state.habits.length > 0 && !hasCheckedPenalties.current) {
      hasCheckedPenalties.current = true;
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      processMidnightPenaltiesDB(user.uid, todayStr, state.habits).catch(console.error);
    }
  }, [user, state.habits]);

  useEffect(() => {
    if (!user) {
      hasCheckedPenalties.current = false;
      userLoadedRef.current = false;
      habitsLoadedRef.current = false;
      setIsInitialLoaded(false);
      setState(initialState);
      return;
    }

    // Safety timeout: Ensure isInitialLoaded resolves within 1.2s max even on spotty networks
    const safetyTimer = setTimeout(() => {
      setIsInitialLoaded(true);
    }, 1200);

    const checkHydrationComplete = () => {
      if (userLoadedRef.current && habitsLoadedRef.current) {
        clearTimeout(safetyTimer);
        setIsInitialLoaded(true);
      }
    };

    const unsubUser = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      userLoadedRef.current = true;
      if (doc.exists()) {
        const data = doc.data();
        setState(prev => ({
          ...prev,
          profile: {
            name: data.name,
            photoUrl: data.photoUrl || '/neon_pfp.png',
            xp: data.xp || 0,
            level: calculateLevel(data.xp || 0),
            rankTitle: getRankTitle(calculateLevel(data.xp || 0)),
            achievements: data.badges || [],
            theme: data.theme,
            gold: data.gold || 0,
            unspentStatPoints: data.unspentStatPoints || 0,
            stats: {
              discipline: data.stats?.discipline ?? data.stats?.strength ?? 0,
              consistency: data.stats?.consistency ?? data.stats?.agility ?? 0,
              focus: data.stats?.focus ?? data.stats?.sense ?? 0,
              wellness: data.stats?.wellness ?? data.stats?.vitality ?? 0,
              productivity: data.stats?.productivity ?? data.stats?.intelligence ?? 0
            },
            unlockedShadows: data.unlockedShadows || [],
            unlockedBadges: data.unlockedBadges || [],
            unlockedAuras: data.unlockedAuras || ['default'],
            showcase: data.showcase || { shadows: [], badges: [] },
            profileAesthetics: data.profileAesthetics || { aura: 'cyan', background: 'stardust', nameplate: 'glow' },
            penaltyZone: data.penaltyZone || { active: false, task: '', startedAt: '' },
            inventory: data.inventory || {
              potions: 0,
              boosters: 0
            }
          }
        }));
        
        // Apply theme to document and cache it locally
        if (data.theme) {
          document.documentElement.setAttribute('data-theme', data.theme);
          try {
            localStorage.setItem('sl_theme', data.theme);
          } catch {}
        } else {
          document.documentElement.removeAttribute('data-theme');
          try {
            localStorage.removeItem('sl_theme');
          } catch {}
        }
      }
      checkHydrationComplete();
    }, (error) => {
      console.warn("User doc listener error:", error);
      userLoadedRef.current = true;
      checkHydrationComplete();
    });

    const unsubHabits = onSnapshot(collection(db, `users/${user.uid}/habits`), (snapshot) => {
      habitsLoadedRef.current = true;
      const habitsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Habit));
      habitsData.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
      
      // Auto-cleanup: Enforce hard limit of 15 quests retroactively
      if (habitsData.length > 15) {
        const excessHabits = habitsData.slice(15);
        excessHabits.forEach(h => {
          dbDeleteHabit(user.uid, h.id).catch(console.error);
        });
        habitsData.splice(15); // Keep only the first 15 for local state
      }

      setState(prev => ({ ...prev, habits: habitsData }));
      checkHydrationComplete();
    }, (error) => {
      console.warn("Habits listener error:", error);
      habitsLoadedRef.current = true;
      checkHydrationComplete();
    });

    const unsubLogs = onSnapshot(collection(db, `users/${user.uid}/dailyLogs`), (snapshot) => {
      const logsData = snapshot.docs.map(doc => ({ id: doc.id, date: doc.id, ...doc.data() } as unknown as DailyLog));
      
      // Sort logs newest first by date ID (e.g., '2026-07-21')
      logsData.sort((a, b) => (b.id || '').localeCompare(a.id || ''));

      // Auto-cleanup: Hard limit of 60 days of logs
      if (logsData.length > 60) {
        const excessLogs = logsData.slice(60);
        excessLogs.forEach(l => {
          if (l.id) {
            dbDeleteDailyLog(user.uid, l.id).catch(console.error);
          }
        });
        logsData.splice(60); // Keep only the first 60 for local state
      }

      setState(prev => ({ ...prev, logs: logsData }));
    });

    return () => {
      clearTimeout(safetyTimer);
      if (reorderTimerRef.current) {
        clearTimeout(reorderTimerRef.current);
        reorderTimerRef.current = null;
      }
      unsubUser();
      unsubHabits();
      unsubLogs();
    };
  }, [user]);

  // Daily cleanup for one-off quests
  useEffect(() => {
    if (!user || state.habits.length === 0) return;

    const cleanupExpiredQuests = () => {
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      
      const expiredQuests = state.habits.filter(h => !h.isHabit && h.targetDate && h.targetDate !== todayStr);
      if (expiredQuests.length > 0) {
        expiredQuests.forEach(h => {
          dbDeleteHabit(user.uid, h.id).catch(console.error);
        });
      }
    };
    
    const lastChecked = localStorage.getItem('lastCleanupCheck');
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    if (lastChecked !== todayStr) {
      const timer = setTimeout(() => {
        cleanupExpiredQuests();
        localStorage.setItem('lastCleanupCheck', todayStr);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, state.habits]);

  const addHabit = async (habitData: Omit<Habit, 'id' | 'createdAt' | 'streak'>) => {
    if (!user || actionLocks.current.has('addHabit')) return;
    actionLocks.current.add('addHabit');
    try {
      if (state.habits.length >= 15) {
        alert("Maximum limit of 15 quests reached.");
        return;
      }
      
      // Set the order so new quests appear at the bottom
      const newHabitData = {
        ...habitData,
        order: state.habits.length
      };
      await createHabit(user.uid, newHabitData);
    } finally {
      actionLocks.current.delete('addHabit');
    }
  };

  const updateHabit = async (id: string, updates: Partial<Habit>) => {
    if (!user || actionLocks.current.has(`updateHabit-${id}`)) return;
    actionLocks.current.add(`updateHabit-${id}`);
    try {
      await dbUpdateHabit(user.uid, id, updates);
    } finally {
      actionLocks.current.delete(`updateHabit-${id}`);
    }
  };

  const deleteHabit = async (id: string) => {
    if (!user || actionLocks.current.has(`deleteHabit-${id}`)) return;
    actionLocks.current.add(`deleteHabit-${id}`);
    try {
      await dbDeleteHabit(user.uid, id);
    } finally {
      actionLocks.current.delete(`deleteHabit-${id}`);
    }
  };

  const toggleHabitCompletion = async (habitId: string, dateStr: string = format(new Date(), 'yyyy-MM-dd')) => {
    const lockKey = `toggle-${habitId}-${dateStr}`;
    if (!user || actionLocks.current.has(lockKey)) return;
    actionLocks.current.add(lockKey);

    try {
      const logIndex = state.logs.findIndex(l => l.date === dateStr);
      const completedIds = logIndex >= 0 ? (state.logs[logIndex].completedHabitIds || []) : [];
      const isCurrentlyCompleted = completedIds.includes(habitId);

      if (!isCurrentlyCompleted && completedIds.length >= 15) {
        alert("DAILY LIMIT REACHED: You can only complete a maximum of 15 quests per day. Rest up, Hunter!");
        return;
      }

      const habit = state.habits.find(h => h.id === habitId);
      const xpReward = habit ? habit.xpReward : 10;
      const targetCompletedState = !isCurrentlyCompleted;
      
      // Optimistic UI update
      setState(prev => {
        const logs = [...prev.logs];
        const idx = logs.findIndex(l => l.date === dateStr);
        
        if (idx >= 0) {
          const existingIds = logs[idx].completedHabitIds || [];
          logs[idx] = {
            ...logs[idx],
            completedHabitIds: targetCompletedState
              ? (existingIds.includes(habitId) ? existingIds : [...existingIds, habitId])
              : existingIds.filter(id => id !== habitId)
          };
        } else if (targetCompletedState) {
          logs.push({
            date: dateStr,
            completedHabitIds: [habitId],
            metrics: {},
            notes: ''
          } as DailyLog);
        }
        return { ...prev, logs };
      });

      try {
        await toggleHabitCompletionDB(user.uid, dateStr, habitId, xpReward, targetCompletedState);
      } catch (err) {
        console.error("Failed to toggle habit completion:", err);
        // Rollback only this specific habitId on dateStr without clobbering concurrent toggles
        setState(prev => {
          const logs = [...prev.logs];
          const idx = logs.findIndex(l => l.date === dateStr);
          if (idx >= 0) {
            const existingIds = logs[idx].completedHabitIds || [];
            logs[idx] = {
              ...logs[idx],
              completedHabitIds: isCurrentlyCompleted
                ? (existingIds.includes(habitId) ? existingIds : [...existingIds, habitId])
                : existingIds.filter(id => id !== habitId)
            };
          }
          return { ...prev, logs };
        });
        alert("Failed to register quest completion. Please try again.");
      }
    } finally {
      actionLocks.current.delete(lockKey);
    }
  };

  const logActivity = async (dateStr: string, metrics: Record<string, any>, notes: string) => {
    if (!user) return;
    
    // Capture pre-update logs for rollback
    const preUpdateLogs = state.logs;
    
    // Optimistic UI update
    setState(prev => {
      const logs = [...prev.logs];
      const logIndex = logs.findIndex(l => l.date === dateStr);
      if (logIndex >= 0) {
        logs[logIndex] = {
          ...logs[logIndex],
          metrics,
          notes
        };
      } else {
        logs.push({
          date: dateStr,
          completedHabitIds: [],
          metrics,
          notes
        } as DailyLog);
      }
      return { ...prev, logs };
    });

    try {
      await dbLogActivity(user.uid, { date: dateStr, metrics, notes });
    } catch (err) {
      console.error("Failed to log activity:", err);
      setState(prev => ({ ...prev, logs: preUpdateLogs }));
      alert("Failed to save daily log. Please try again.");
    }
  };

  const reorderHabits = async (reorderedSubset: Habit[]) => {
    if (!user) return;
    setState(prev => {
      const reorderedIds = new Set(reorderedSubset.map(h => h.id));
      const unchanged = prev.habits.filter(h => !reorderedIds.has(h.id));
      const fullArray = [...reorderedSubset, ...unchanged];

      // Debounce DB batch writes during continuous drag reordering
      if (reorderTimerRef.current) {
        clearTimeout(reorderTimerRef.current);
      }
      reorderTimerRef.current = setTimeout(() => {
        reorderHabitsDB(user.uid, fullArray).catch(console.error);
      }, 350);

      return { ...prev, habits: fullArray };
    });
  };

  const clearCurrentLevelXP = async () => {
    if (!user) return;
    const currentXP = state.profile.xp;
    // Only deduct the XP earned within the current level, not ALL XP
    const xpInCurrentLevel = currentXP % 100;
    
    // Capture pre-update logs for rollback
    const preUpdateLogs = state.logs;
    
    // Optimistic UI update: clear today's completed habits
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    setState(prev => {
      const logs = [...prev.logs];
      const logIndex = logs.findIndex(l => l.date === todayStr);
      if (logIndex >= 0) {
        logs[logIndex] = {
          ...logs[logIndex],
          completedHabitIds: [],
        };
      }
      return { ...prev, logs };
    });

    try {
      if (xpInCurrentLevel > 0) {
        await addXPToUser(user.uid, -xpInCurrentLevel);
      }
      await resetTodayLogDB(user.uid, todayStr);
    } catch (err) {
      console.error("Failed to clear XP:", err);
      setState(prev => ({ ...prev, logs: preUpdateLogs }));
      alert("Failed to clear current level XP.");
    }
  };

  const hardResetAccount = async () => {
    if (!user) return;
    const prevProfile = state.profile;
    const prevLogs = state.logs;
    
    // Optimistic UI update
    setState(prev => ({
      ...prev,
      profile: defaultProfile,
      logs: []
    }));
    
    try {
      await dbHardResetAccount(user.uid);
    } catch (err) {
      console.error("Failed to hard reset account:", err);
      setState(prev => ({ ...prev, profile: prevProfile, logs: prevLogs }));
      alert("Failed to reset account. Please try again.");
    }
  };

  const updateProfilePicture = async (photoBase64: string) => {
    if (!user) return;
    const prevPhotoUrl = state.profile.photoUrl;
    // Optimistic UI update
    setState(prev => ({
      ...prev,
      profile: { ...prev.profile, photoUrl: photoBase64 }
    }));
    try {
      await dbUpdateProfilePicture(user.uid, photoBase64);
    } catch (err) {
      console.error("Failed to update profile picture:", err);
      setState(prev => ({ ...prev, profile: { ...prev.profile, photoUrl: prevPhotoUrl } }));
      alert("Failed to update profile picture.");
    }
  };

  const allocateStatPoints = async (statName: string, points: number) => {
    if (!user || actionLocks.current.has(`allocate-${statName}`)) return;
    actionLocks.current.add(`allocate-${statName}`);
    try {
      await allocateStatPointsDB(user.uid, statName, points);
    } finally {
      actionLocks.current.delete(`allocate-${statName}`);
    }
  };

  const buyShopItem = async (cost: number, itemType: string) => {
    if (!user || actionLocks.current.has(`buy-${itemType}`)) return;
    actionLocks.current.add(`buy-${itemType}`);
    try {
      await buyShopItemDB(user.uid, cost, itemType);
    } finally {
      actionLocks.current.delete(`buy-${itemType}`);
    }
  };

  const updateShowcase = async (showcase: { shadows: string[], badges: string[] }) => {
    if (!user) return;
    await updateShowcaseDB(user.uid, showcase);
  };

  const deleteDailyLog = async (dateStr: string) => {
    if (!user) return;
    
    const logToDelete = state.logs.find(log => log.date === dateStr);
    const completedIds = logToDelete?.completedHabitIds || [];
    if (logToDelete && completedIds.length > 0) {
      // Calculate how much XP to deduct (use stored xpEarned as fallback for deleted habits)
      let xpToDeduct = 0;
      completedIds.forEach(habitId => {
        const habit = state.habits.find(h => h.id === habitId);
        if (habit) {
          xpToDeduct += habit.xpReward;
        }
      });
      if (xpToDeduct === 0 && typeof logToDelete.xpEarned === 'number' && logToDelete.xpEarned > 0) {
        xpToDeduct = logToDelete.xpEarned;
      }
      if (xpToDeduct > 0) {
        await addXPToUser(user.uid, -xpToDeduct);
      }
    }

    // Capture pre-update log for rollback
    const deletedLog = logToDelete;

    // Optimistic UI update
    setState(prev => ({
      ...prev,
      logs: prev.logs.filter(log => log.date !== dateStr)
    }));
    
    try {
      await dbDeleteDailyLog(user.uid, dateStr);
    } catch (err) {
      console.error("Failed to delete daily log:", err);
      if (deletedLog) {
        setState(prev => ({
          ...prev,
          logs: [...prev.logs, deletedLog].sort((a, b) => (b.id || b.date).localeCompare(a.id || a.date))
        }));
      }
      alert("Failed to delete daily log.");
    }
  };

  const updateUserName = async (newName: string) => {
    if (!user) return;
    const prevName = state.profile.name;
    setState(prev => ({
      ...prev,
      profile: { ...prev.profile, name: newName }
    }));
    try {
      await dbUpdateUserName(user.uid, newName);
    } catch (err) {
      console.error("Failed to update user name:", err);
      setState(prev => ({ ...prev, profile: { ...prev.profile, name: prevName } }));
      alert("Failed to update name.");
    }
  };

  const updateTheme = async (newTheme: string) => {
    if (!user) return;
    const prevTheme = state.profile.theme;
    setState(prev => ({
      ...prev,
      profile: { ...prev.profile, theme: newTheme }
    }));
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem('sl_theme', newTheme);
    } catch {}
    try {
      await dbUpdateTheme(user.uid, newTheme);
    } catch (err) {
      console.error("Failed to update theme:", err);
      setState(prev => ({ ...prev, profile: { ...prev.profile, theme: prevTheme } }));
      document.documentElement.setAttribute('data-theme', prevTheme || 'default');
      alert("Failed to save theme.");
    }
  };

  const updateProfileAesthetics = async (aesthetics: { aura: string; background: string; nameplate: string; }) => {
    if (!user) return;
    const prevAesthetics = state.profile.profileAesthetics;
    setState(prev => ({
      ...prev,
      profile: { ...prev.profile, profileAesthetics: aesthetics }
    }));
    try {
      await updateProfileAestheticsDB(user.uid, aesthetics);
    } catch (err) {
      console.error("Failed to update aesthetics:", err);
      setState(prev => ({ ...prev, profile: { ...prev.profile, profileAesthetics: prevAesthetics } }));
      alert("Failed to save profile aesthetics.");
    }
  };

  const escapePenaltyZone = async () => {
    if (!user) return;
    const prevPenaltyZone = state.profile.penaltyZone;
    setState(prev => ({
      ...prev,
      profile: { ...prev.profile, penaltyZone: { active: false, task: '', startedAt: '' } }
    }));
    try {
      await dbUpdatePenaltyZone(user.uid, null);
    } catch (err) {
      console.error("Failed to escape penalty zone:", err);
      setState(prev => ({ ...prev, profile: { ...prev.profile, penaltyZone: prevPenaltyZone } }));
      alert("Failed to escape the Penalty Zone.");
    }
  };

  // Compute consecutive-day streaks dynamically from dailyLogs
  const habitsWithStreaks = useMemo(() => {
    if (state.habits.length === 0) return state.habits;

    const completedByDate = new Map<string, Set<string>>();
    state.logs.forEach(log => {
      if (log.completedHabitIds && log.completedHabitIds.length > 0) {
        completedByDate.set(log.date, new Set(log.completedHabitIds));
      }
    });

    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');

    return state.habits.map(habit => {
      let streak = 0;
      const completedToday = completedByDate.get(todayStr)?.has(habit.id) ?? false;
      const completedYesterday = completedByDate.get(yesterdayStr)?.has(habit.id) ?? false;

      if (completedToday || completedYesterday) {
        let offset = completedToday ? 0 : 1;
        while (offset < 60) {
          const checkDate = format(subDays(today, offset), 'yyyy-MM-dd');
          if (completedByDate.get(checkDate)?.has(habit.id)) {
            streak++;
            offset++;
          } else {
            break;
          }
        }
      }

      return { ...habit, streak };
    });
  }, [state.habits, state.logs]);

  const xpInLevel = getXpProgressInLevel(state.profile.xp);
  const xpToNextLevel = 100; // Always 100 XP per level

  return (
    <GameContext.Provider value={{ ...state, habits: habitsWithStreaks, addHabit, updateHabit, deleteHabit, toggleHabitCompletion, logActivity, reorderHabits, clearCurrentLevelXP, hardResetAccount, updateProfilePicture, updateUserName, updateTheme, deleteDailyLog, allocateStatPoints, buyShopItem, updateShowcase, updateProfileAesthetics, escapePenaltyZone, isInitialLoaded, xpInLevel, xpToNextLevel }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
