import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage } from '@/src/utils/storage';

export interface UserProfile {
  name: string;
  email: string;
  joinDate: string;
}

export interface HydrationEntry {
  id: string;
  amount: number;
  timestamp: string;
}

export interface Routine {
  id: string;
  name: string;
  icon: string;
  iconBg: string;
  time: string;
  duration: string;
  description: string;
  completed: boolean;
  active: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: string;
  iconBg: string;
  enabled: boolean;
}

export interface DailySummary {
  date: string;
  waterIntake: number;
  routinesCompleted: number;
  totalRoutines: number;
}

const KEYS = {
  profile: 'fg_profile',
  hydration: 'fg_hydration',
  routines: 'fg_routines',
  routinesDate: 'fg_routines_date',
  reminders: 'fg_reminders',
  history: 'fg_history',
};

const defaultProfile: UserProfile = {
  name: 'User',
  email: 'user@fitglobe.com',
  joinDate: new Date().toISOString().split('T')[0],
};

const defaultRoutines: Routine[] = [
  { id: '1', name: 'Morning Stretch', icon: 'run', iconBg: '#39FF14', time: '7:00 AM', duration: '10 min', description: 'Improve flexibility & energize your body.', completed: false, active: true },
  { id: '2', name: 'Meditation', icon: 'meditation', iconBg: '#9333EA', time: '9:00 AM', duration: '15 min', description: 'Calm your mind & reduce stress.', completed: false, active: true },
  { id: '3', name: 'Drink Water', icon: 'cup-water', iconBg: '#00BFFF', time: '11:00 AM', duration: '', description: 'Stay hydrated. Stay healthy.', completed: false, active: true },
  { id: '4', name: 'Read for 20 mins', icon: 'book-open-variant', iconBg: '#3B82F6', time: '7:00 PM', duration: '20 min', description: 'Grow your mind. Learn something new.', completed: false, active: true },
  { id: '5', name: 'Sleep by 10:30 PM', icon: 'moon-waning-crescent', iconBg: '#6D28D9', time: '10:30 PM', duration: '', description: 'Good sleep builds a better tomorrow.', completed: false, active: true },
];

const defaultReminders: Reminder[] = [
  { id: '1', title: 'Time to Hydrate!', description: 'Drink water and stay hydrated.', time: '9:00 AM', icon: 'water', iconBg: '#00BFFF', enabled: true },
  { id: '2', title: 'Stretch Reminder', description: 'Take a few minutes to stretch.', time: '10:00 AM', icon: 'run', iconBg: '#39FF14', enabled: true },
  { id: '3', title: 'Meditation Time', description: 'Pause, breathe and relax your mind.', time: '12:00 PM', icon: 'meditation', iconBg: '#9333EA', enabled: true },
  { id: '4', title: 'Read Reminder', description: 'Spend some time reading today.', time: '7:00 PM', icon: 'book-open-variant', iconBg: '#3B82F6', enabled: true },
  { id: '5', title: 'Sleep on Time', description: "Get ready for a good night's sleep.", time: '10:30 PM', icon: 'moon-waning-crescent', iconBg: '#6D28D9', enabled: true },
];

interface HydrationData {
  goal: number;
  todayDate: string;
  entries: HydrationEntry[];
  streak: number;
}

async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await storage.getItem(key, '');
  if (!raw) return fallback;
  try { return JSON.parse(raw as string); } catch { return fallback; }
}

async function saveJSON(key: string, value: any): Promise<void> {
  await storage.setItem(key, JSON.stringify(value));
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

interface AppContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  hydrationGoal: number;
  setHydrationGoal: (goal: number) => Promise<void>;
  todayEntries: HydrationEntry[];
  addWaterEntry: (amount: number) => Promise<void>;
  removeWaterEntry: (id: string) => Promise<void>;
  hydrationStreak: number;
  routines: Routine[];
  addRoutine: (routine: Omit<Routine, 'id' | 'completed'>) => Promise<void>;
  toggleRoutineComplete: (id: string) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;
  reminders: Reminder[];
  toggleReminder: (id: string) => Promise<void>;
  addReminder: (reminder: Omit<Reminder, 'id'>) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  history: DailySummary[];
  isLoading: boolean;
  greeting: string;
  todayWaterTotal: number;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [hydrationGoal, setHydrationGoalState] = useState(2500);
  const [todayEntries, setTodayEntries] = useState<HydrationEntry[]>([]);
  const [hydrationStreak, setHydrationStreakState] = useState(0);
  const [routines, setRoutines] = useState<Routine[]>(defaultRoutines);
  const [reminders, setReminders] = useState<Reminder[]>(defaultReminders);
  const [history, setHistory] = useState<DailySummary[]>([]);

  const today = getToday();
  const greeting = getGreeting();
  const todayWaterTotal = todayEntries.reduce((sum, e) => sum + e.amount, 0);

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      const [p, h, r, rDate, rem, hist] = await Promise.all([
        loadJSON<UserProfile>(KEYS.profile, defaultProfile),
        loadJSON<HydrationData>(KEYS.hydration, { goal: 2500, todayDate: today, entries: [], streak: 0 }),
        loadJSON<Routine[]>(KEYS.routines, defaultRoutines),
        loadJSON<string>(KEYS.routinesDate, ''),
        loadJSON<Reminder[]>(KEYS.reminders, defaultReminders),
        loadJSON<DailySummary[]>(KEYS.history, []),
      ]);

      setProfile(p);
      setHydrationGoalState(h.goal);
      setHistory(hist);
      setReminders(rem);

      if (h.todayDate === today) {
        setTodayEntries(h.entries);
        setHydrationStreakState(h.streak);
      } else {
        // New day - archive old data
        const oldTotal = h.entries.reduce((s: number, e: HydrationEntry) => s + e.amount, 0);
        const metGoal = oldTotal >= h.goal;
        const newStreak = metGoal ? h.streak + 1 : 0;
        setHydrationStreakState(newStreak);
        setTodayEntries([]);

        if (h.todayDate) {
          const newSummary: DailySummary = {
            date: h.todayDate,
            waterIntake: oldTotal,
            routinesCompleted: r.filter((rt: Routine) => rt.completed).length,
            totalRoutines: r.filter((rt: Routine) => rt.active).length,
          };
          const updatedHist = [...hist, newSummary].slice(-14);
          setHistory(updatedHist);
          await saveJSON(KEYS.history, updatedHist);
        }

        await saveJSON(KEYS.hydration, { goal: h.goal, todayDate: today, entries: [], streak: newStreak });
      }

      // Reset routine completions for new day
      if (rDate === today) {
        setRoutines(r);
      } else {
        const resetR = r.map((rt: Routine) => ({ ...rt, completed: false }));
        setRoutines(resetR);
        await saveJSON(KEYS.routines, resetR);
        await saveJSON(KEYS.routinesDate, today);
      }
    } catch (e) {
      console.warn('Failed to load data', e);
    } finally {
      setIsLoading(false);
    }
  }

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    await saveJSON(KEYS.profile, newProfile);
  }, [profile]);

  const setHydrationGoal = useCallback(async (goal: number) => {
    setHydrationGoalState(goal);
    const h = await loadJSON<HydrationData>(KEYS.hydration, { goal: 2500, todayDate: today, entries: todayEntries, streak: hydrationStreak });
    await saveJSON(KEYS.hydration, { ...h, goal });
  }, [todayEntries, hydrationStreak, today]);

  const addWaterEntry = useCallback(async (amount: number) => {
    const entry: HydrationEntry = {
      id: Date.now().toString(),
      amount,
      timestamp: new Date().toISOString(),
    };
    const newEntries = [entry, ...todayEntries];
    setTodayEntries(newEntries);

    const newTotal = newEntries.reduce((s, e) => s + e.amount, 0);
    const metGoal = newTotal >= hydrationGoal;
    const oldTotal = todayEntries.reduce((s, e) => s + e.amount, 0);
    const wasMetBefore = oldTotal >= hydrationGoal;
    let newStreak = hydrationStreak;
    if (metGoal && !wasMetBefore) {
      newStreak = hydrationStreak + 1;
      setHydrationStreakState(newStreak);
    }

    await saveJSON(KEYS.hydration, { goal: hydrationGoal, todayDate: today, entries: newEntries, streak: newStreak });
  }, [todayEntries, hydrationGoal, hydrationStreak, today]);

  const removeWaterEntry = useCallback(async (id: string) => {
    const newEntries = todayEntries.filter(e => e.id !== id);
    setTodayEntries(newEntries);
    await saveJSON(KEYS.hydration, { goal: hydrationGoal, todayDate: today, entries: newEntries, streak: hydrationStreak });
  }, [todayEntries, hydrationGoal, hydrationStreak, today]);

  const addRoutine = useCallback(async (routine: Omit<Routine, 'id' | 'completed'>) => {
    const newRoutine: Routine = { ...routine, id: Date.now().toString(), completed: false };
    const newRoutines = [...routines, newRoutine];
    setRoutines(newRoutines);
    await saveJSON(KEYS.routines, newRoutines);
  }, [routines]);

  const toggleRoutineComplete = useCallback(async (id: string) => {
    const newRoutines = routines.map(r => r.id === id ? { ...r, completed: !r.completed } : r);
    setRoutines(newRoutines);
    await saveJSON(KEYS.routines, newRoutines);
  }, [routines]);

  const deleteRoutine = useCallback(async (id: string) => {
    const newRoutines = routines.filter(r => r.id !== id);
    setRoutines(newRoutines);
    await saveJSON(KEYS.routines, newRoutines);
  }, [routines]);

  const toggleReminder = useCallback(async (id: string) => {
    const newReminders = reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    setReminders(newReminders);
    await saveJSON(KEYS.reminders, newReminders);
  }, [reminders]);

  const addReminder = useCallback(async (reminder: Omit<Reminder, 'id'>) => {
    const newReminder: Reminder = { ...reminder, id: Date.now().toString() };
    const newReminders = [...reminders, newReminder];
    setReminders(newReminders);
    await saveJSON(KEYS.reminders, newReminders);
  }, [reminders]);

  const deleteReminder = useCallback(async (id: string) => {
    const newReminders = reminders.filter(r => r.id !== id);
    setReminders(newReminders);
    await saveJSON(KEYS.reminders, newReminders);
  }, [reminders]);

  return (
    <AppContext.Provider value={{
      profile, updateProfile,
      hydrationGoal, setHydrationGoal,
      todayEntries, addWaterEntry, removeWaterEntry,
      hydrationStreak, todayWaterTotal,
      routines, addRoutine, toggleRoutineComplete, deleteRoutine,
      reminders, toggleReminder, addReminder, deleteReminder,
      history, isLoading, greeting,
    }}>
      {children}
    </AppContext.Provider>
  );
}
