export interface ShadowArmyRank {
  id: string;
  name: string;
  unlockLevel: number;
  description: string;
  icon: string; // The Lucide icon string
}

export const SHADOWS: ShadowArmyRank[] = [
  { id: 'Igris', name: 'Blood Red Commander Igris', unlockLevel: 10, description: 'The loyal knight.', icon: 'Sword' },
  { id: 'Tank', name: 'Tank', unlockLevel: 20, description: 'The indomitable shield.', icon: 'Shield' },
  { id: 'Iron', name: 'Iron', unlockLevel: 30, description: 'The heavy vanguard.', icon: 'Axe' },
  { id: 'Tusk', name: 'Tusk', unlockLevel: 40, description: 'The high orc shaman.', icon: 'Flame' },
  { id: 'Beru', name: 'Beru', unlockLevel: 50, description: 'The ant king.', icon: 'Bug' },
  { id: 'Greed', name: 'Greed', unlockLevel: 60, description: 'The avaricious warrior.', icon: 'Coins' },
  { id: 'Bellion', name: 'Bellion', unlockLevel: 70, description: 'The grand marshal.', icon: 'Crown' },
  { id: 'Kaisel', name: 'Kaisel', unlockLevel: 80, description: 'The shadow wyvern.', icon: 'Zap' }
];
