import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './storage';

// --- Types ---

export interface CookingLogEntry {
  id: string;
  dishName: string;
  cookedAt: string;       // ISO timestamp
  dateKey: string;        // "YYYY-MM-DD"
  cuisine?: string;
  ingredients?: string[];
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  lastCookedDate: string; // "YYYY-MM-DD"
}

export interface DailyChallengeState {
  challengeId: string;
  dateKey: string;        // "YYYY-MM-DD"
  completed: boolean;
  completedAt?: string;
}

const MAX_LOG_ENTRIES = 200;

// --- Cooking Log ---

export async function getCookingLog(): Promise<CookingLogEntry[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.COOKING_LOG);
  return data ? JSON.parse(data) : [];
}

export async function addCookingLogEntry(entry: CookingLogEntry): Promise<CookingLogEntry[]> {
  const log = await getCookingLog();
  log.unshift(entry);
  const trimmed = log.slice(0, MAX_LOG_ENTRIES);
  await AsyncStorage.setItem(STORAGE_KEYS.COOKING_LOG, JSON.stringify(trimmed));
  return trimmed;
}

// --- Streak ---

export async function getStreakData(): Promise<StreakData> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.STREAK_DATA);
  if (data) return JSON.parse(data);
  return { currentStreak: 0, bestStreak: 0, lastCookedDate: '' };
}

export async function saveStreakData(streak: StreakData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.STREAK_DATA, JSON.stringify(streak));
}

// --- Badges ---

export async function getUnlockedBadges(): Promise<string[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.BADGES);
  return data ? JSON.parse(data) : [];
}

export async function unlockBadge(badgeId: string): Promise<string[]> {
  const badges = await getUnlockedBadges();
  if (!badges.includes(badgeId)) {
    badges.push(badgeId);
    await AsyncStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
  }
  return badges;
}

// --- Daily Challenge ---

export async function getDailyChallengeState(): Promise<DailyChallengeState | null> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_CHALLENGE);
  return data ? JSON.parse(data) : null;
}

export async function saveDailyChallengeState(state: DailyChallengeState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.DAILY_CHALLENGE, JSON.stringify(state));
}

// --- Helpers ---

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
