export type Theme = 'dark' | 'light' | 'blue' | 'minimal';

export type Rank = 'Rookie' | 'Explorer' | 'Smart Thinker' | 'Genius' | 'Mastermind' | 'Legend';
export type CardRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type View = 'dashboard' | 'profile' | 'games' | 'cards' | 'tools' | 'settings';

export interface User {
  username: string;
  password: string;
  pfp: string;
  coins: number;
  xp: number;
  rank: Rank;
  gamesPlayed: number;
  highScore: number;
  ownedCards: Card[];
  dailyGamesPlayed: number;
  lastDailyReset: number;
  lastDailyReward: number;
  joinedAt: number;
  theme: Theme;
}

export interface Card {
  id: string;
  name: string;
  rarity: CardRarity;
  power: number;
  color: string;
  icon: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  category: string;
  points: number;
}

export const RANKS: { name: Rank; minXP: number; icon: string }[] = [
  { name: 'Rookie', minXP: 0, icon: '🌱' },
  { name: 'Explorer', minXP: 100, icon: '🧭' },
  { name: 'Smart Thinker', minXP: 300, icon: '💡' },
  { name: 'Genius', minXP: 700, icon: '🧠' },
  { name: 'Mastermind', minXP: 1500, icon: '👑' },
  { name: 'Legend', minXP: 3000, icon: '⚡' },
];

export const RARITY_COLORS: Record<CardRarity, string> = {
  Common: '#9ca3af',
  Rare: '#3b82f6',
  Epic: '#a855f7',
  Legendary: '#f59e0b',
};

export const RARITY_WEIGHTS: { rarity: CardRarity; weight: number }[] = [
  { rarity: 'Common', weight: 50 },
  { rarity: 'Rare', weight: 30 },
  { rarity: 'Epic', weight: 15 },
  { rarity: 'Legendary', weight: 5 },
];

export const CARD_PREFIXES = [
  'Shadow', 'Neon', 'Cyber', 'Quantum', 'Plasma', 'Crystal', 'Void', 'Flux',
  'Zen', 'Nova', 'Apex', 'Arcane', 'Blaze', 'Echo', 'Frost', 'Ghost',
  'Hyper', 'Iron', 'Jade', 'Kinetic', 'Lunar', 'Mystic', 'Omega', 'Prism',
  'Rogue', 'Solar', 'Turbo', 'Ultra', 'Vector', 'Wave',
];

export const CARD_SUFFIXES = [
  'Striker', 'Guardian', 'Warden', 'Sage', 'Hunter', 'Knight', 'Phantom',
  'Drifter', 'Seeker', 'Oracle', 'Sentinel', 'Vanguard', 'Mystic', 'Catalyst',
  'Ranger', 'Adept', 'Proxy', 'Core', 'Spark', 'Blade', 'Shield', 'Vortex',
  'Pulse', 'Cipher', 'Aegis', 'Nexus', 'Reaper', 'Smith', 'Weaver', 'Dancer',
];

export const CARD_ICONS = ['⚔️', '🛡️', '🔥', '❄️', '⚡', '🌿', '💫', '🌙', '☀️', '🔮', '🪐', '🌊', '🐉', '🦅', '🐺', '🦁'];

export const CARD_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
  '#06b6d4', '#f97316', '#6366f1', '#14b8a6', '#e11d48', '#84cc16',
];

export function getRankForXP(xp: number): { rank: Rank; icon: string; nextXP: number; prevXP: number } {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXP) {
      const next = i < RANKS.length - 1 ? RANKS[i + 1] : null;
      return {
        rank: RANKS[i].name,
        icon: RANKS[i].icon,
        nextXP: next ? next.minXP : RANKS[i].minXP,
        prevXP: RANKS[i].minXP,
      };
    }
  }
  return { rank: 'Rookie', icon: '🌱', nextXP: 100, prevXP: 0 };
}

export function generateCard(): Card {
  const prefix = CARD_PREFIXES[Math.floor(Math.random() * CARD_PREFIXES.length)];
  const suffix = CARD_SUFFIXES[Math.floor(Math.random() * CARD_SUFFIXES.length)];
  const icon = CARD_ICONS[Math.floor(Math.random() * CARD_ICONS.length)];
  const color = CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)];

  const roll = Math.random() * 100;
  let rarity: CardRarity = 'Common';
  let cumulative = 0;
  for (const w of RARITY_WEIGHTS) {
    cumulative += w.weight;
    if (roll < cumulative) { rarity = w.rarity; break; }
  }

  const powerMap: Record<CardRarity, [number, number]> = {
    Common: [10, 40], Rare: [41, 70], Epic: [71, 90], Legendary: [91, 99],
  };
  const [minP, maxP] = powerMap[rarity];
  const power = Math.floor(Math.random() * (maxP - minP + 1)) + minP;

  return {
    id: Math.random().toString(36).slice(2) + Date.now().toString(36),
    name: `${prefix} ${suffix}`,
    rarity,
    power,
    color,
    icon,
  };
}

// ---- Storage ----
const KEYS = { USER: 'pixelhub_user', THEME: 'pixelhub_theme' };

export const storage = {
  getUser: (): User | null => {
    try { const d = localStorage.getItem(KEYS.USER); return d ? JSON.parse(d) : null; } catch { return null; }
  },
  setUser: (u: User) => localStorage.setItem(KEYS.USER, JSON.stringify(u)),
  logout: () => localStorage.removeItem(KEYS.USER),
  getTheme: (): Theme => (localStorage.getItem(KEYS.THEME) as Theme) || 'dark',
  setTheme: (t: Theme) => localStorage.setItem(KEYS.THEME, t),
};

// ---- Sound ----
let audioCtx: AudioContext | null = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  return audioCtx;
}

export function playSound(type: 'click' | 'win' | 'fail' | 'levelup') {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    if (type === 'click') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(800, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.start(); osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'win') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1047, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start(); osc.stop(ctx.currentTime + 0.25);
    } else if (type === 'fail') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(200, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start(); osc.stop(ctx.currentTime + 0.2);
    } else {
      osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(); osc.stop(ctx.currentTime + 0.5);
    }
  } catch {}
}

// ---- Quiz Data ----
export const IQ_QUESTIONS: QuizQuestion[] = [
  { question: 'What is 15% of 200?', options: ['25', '30', '35', '40'], answer: 1, category: 'Math', points: 10 },
  { question: 'If a shirt costs $25 after a 20% discount, what was the original price?', options: ['$30', '$31.25', '$32', '$35'], answer: 1, category: 'Math', points: 15 },
  { question: 'What comes next: 2, 6, 12, 20, 30, ?', options: ['36', '40', '42', '44'], answer: 2, category: 'Logic', points: 15 },
  { question: 'A farmer has 17 sheep. All but 9 run away. How many are left?', options: ['8', '9', '17', '0'], answer: 1, category: 'Logic', points: 10 },
  { question: 'What is the square root of 144?', options: ['10', '11', '12', '14'], answer: 2, category: 'Math', points: 10 },
  { question: 'If you rearrange "CIFAIPC", you get the name of a(n):', options: ['Country', 'Ocean', 'City', 'Animal'], answer: 1, category: 'Logic', points: 20 },
  { question: 'What is 2³ + 3²?', options: ['13', '15', '17', '19'], answer: 2, category: 'Math', points: 10 },
  { question: 'Which number is a prime?', options: ['51', '53', '55', '57'], answer: 1, category: 'Math', points: 15 },
];

export const SCIENCE_QUESTIONS: QuizQuestion[] = [
  { question: 'What is the chemical symbol for gold?', options: ['Go', 'Gd', 'Au', 'Ag'], answer: 2, category: 'Chemistry', points: 10 },
  { question: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi body'], answer: 2, category: 'Biology', points: 10 },
  { question: 'What is the speed of light approximately?', options: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], answer: 1, category: 'Physics', points: 15 },
  { question: 'What planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1, category: 'Physics', points: 10 },
  { question: 'What gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], answer: 2, category: 'Biology', points: 10 },
  { question: 'What is the atomic number of carbon?', options: ['4', '6', '8', '12'], answer: 1, category: 'Chemistry', points: 15 },
  { question: 'Which force keeps planets in orbit?', options: ['Friction', 'Gravity', 'Magnetism', 'Nuclear'], answer: 1, category: 'Physics', points: 10 },
  { question: 'What is H₂O commonly known as?', options: ['Hydrogen Peroxide', 'Water', 'Salt', 'Sugar'], answer: 1, category: 'Chemistry', points: 10 },
];

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const TIPS = [
  '💡 Practice logic puzzles daily to sharpen your thinking.',
  '🧠 The brain uses about 20% of the body\'s total energy.',
  '🔬 The scientific method was popularized by Francis Bacon.',
  '📐 Math is the language of the universe — keep practicing!',
  '🏆 Consistency beats intensity. Play a little every day.',
  '⚛️ Atoms are 99.9999999% empty space.',
  '🌙 A day on Venus is longer than a year on Venus.',
  '🔥 Fire spreads uphill faster than downhill due to convection.',
];
