export interface Habit {
  id: string;
  name: string;
  category: string;
  color: string;
  icon: string;
  frequency: 'daily' | 'weekly' | string[];
  importance: 'normal' | 'hard' | 'extreme';
  xpReward: number; // 10, 15, or 20 based on importance
  streak: number;
  order?: number;
  isHabit?: boolean;
  targetDate?: string;
  createdAt: string;
}

export interface DailyLog {
  id?: string;
  date: string;
  completedHabitIds: string[];
  xpEarned?: number;
  metrics: Record<string, any>;
  notes: string;
}

export interface UserProfile {
  name?: string;
  xp: number;
  level: number;
  rankTitle: string;
  achievements: string[];
  photoUrl?: string;
  theme?: string;
  gold: number;
  unspentStatPoints: number;
  stats: {
    discipline: number;
    consistency: number;
    focus: number;
    wellness: number;
    productivity: number;
  };
  unlockedShadows: string[];
  unlockedBadges: string[];
  unlockedAuras: string[];
  showcase: {
    shadows: string[];
    badges: string[];
  };
  inventory: {
    potions: number;
    boosters: number;
    theme_shadow?: boolean;
    [key: string]: any;
  };
  profileAesthetics?: {
    aura: string;
    background: string;
    nameplate: string;
  };
  penaltyZone?: {
    active: boolean;
    task: string;
    startedAt: string;
  };
  lastActiveDate?: string;
}

export interface GameState {
  habits: Habit[];
  logs: DailyLog[];
  profile: UserProfile;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  level: number;
  rank: string;
  photoUrl?: string;
}
