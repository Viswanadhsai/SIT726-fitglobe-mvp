import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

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
  {
    id: '1',
    name: 'Morning Stretch',
    icon: 'run',
    iconBg: '#39FF14',
    time: '7:00 AM',
    duration: '10 min',
    description: 'Improve flexibility & energize your body.',
    completed: false,
    active: true,
  },
];

const defaultReminders: Reminder[] = [
  {
    id: '1',
    title: 'Time to Hydrate!',
    description: 'Drink water and stay hydrated.',
    time: '9:00 AM',
    icon: 'water',
    iconBg: '#00BFFF',
    enabled: true,
  },
];

interface HydrationData {
  goal: number;
  todayDate: string;
  entries: HydrationEntry[];
  streak: number;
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

  history: DailySummary[];

  isLoading: boolean;
  greeting: string;
  todayWaterTotal: number;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }

  return context;
}

async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await storage.getItem(key, '');

  if (!raw) return fallback;

  try {
    return JSON.parse(raw as string) ?? fallback;
  } catch {
    return fallback;
  }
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

export function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(true);

  const [profile, setProfile] =
    useState<UserProfile>(defaultProfile);

  const [hydrationGoal, setHydrationGoalState] =
    useState(2500);

  const [todayEntries, setTodayEntries] = useState<
    HydrationEntry[]
  >([]);

  const [hydrationStreak, setHydrationStreakState] =
    useState(0);

  const [routines, setRoutines] =
    useState<Routine[]>(defaultRoutines);

  const [reminders, setReminders] =
    useState<Reminder[]>(defaultReminders);

  const [history, setHistory] =
    useState<DailySummary[]>([]);

  const today = getToday();

  const greeting = getGreeting();

  const todayWaterTotal = todayEntries.reduce(
    (sum, e) => sum + e.amount,
    0
  );

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      const [p, h, r, rem, hist] = await Promise.all([
        loadJSON<UserProfile>(KEYS.profile, defaultProfile),

        loadJSON<HydrationData>(KEYS.hydration, {
          goal: 2500,
          todayDate: today,
          entries: [],
          streak: 0,
        }),

        loadJSON<Routine[]>(KEYS.routines, defaultRoutines),

        loadJSON<Reminder[]>(
          KEYS.reminders,
          defaultReminders
        ),

        loadJSON<DailySummary[]>(KEYS.history, []),
      ]);

      setProfile(p || defaultProfile);

      setHydrationGoalState(h?.goal || 2500);

      setTodayEntries(h?.entries || []);

      setHydrationStreakState(h?.streak || 0);

      setRoutines(r || defaultRoutines);

      setReminders(rem || defaultReminders);

      setHistory(hist || []);
    } catch (error) {
      console.warn('Failed to load app data', error);
    } finally {
      setIsLoading(false);
    }
  }

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      const newProfile = {
        ...profile,
        ...updates,
      };

      setProfile(newProfile);

      await saveJSON(KEYS.profile, newProfile);
    },
    [profile]
  );

  const setHydrationGoal = useCallback(
    async (goal: number) => {
      setHydrationGoalState(goal);

      await saveJSON(KEYS.hydration, {
        goal,
        todayDate: today,
        entries: todayEntries,
        streak: hydrationStreak,
      });
    },
    [today, todayEntries, hydrationStreak]
  );

  const addWaterEntry = useCallback(
    async (amount: number) => {
      const entry: HydrationEntry = {
        id: Date.now().toString(),
        amount,
        timestamp: new Date().toISOString(),
      };

      const updatedEntries = [entry, ...todayEntries];

      setTodayEntries(updatedEntries);

      await saveJSON(KEYS.hydration, {
        goal: hydrationGoal,
        todayDate: today,
        entries: updatedEntries,
        streak: hydrationStreak,
      });
    },
    [
      todayEntries,
      hydrationGoal,
      hydrationStreak,
      today,
    ]
  );

  const removeWaterEntry = useCallback(
    async (id: string) => {
      const updatedEntries = todayEntries.filter(
        (e) => e.id !== id
      );

      setTodayEntries(updatedEntries);

      await saveJSON(KEYS.hydration, {
        goal: hydrationGoal,
        todayDate: today,
        entries: updatedEntries,
        streak: hydrationStreak,
      });
    },
    [
      todayEntries,
      hydrationGoal,
      hydrationStreak,
      today,
    ]
  );

  const addRoutine = useCallback(
    async (
      routine: Omit<Routine, 'id' | 'completed'>
    ) => {
      const newRoutine: Routine = {
        ...routine,
        id: Date.now().toString(),
        completed: false,
      };

      const updatedRoutines = [
        ...routines,
        newRoutine,
      ];

      setRoutines(updatedRoutines);

      await saveJSON(KEYS.routines, updatedRoutines);
    },
    [routines]
  );

  const toggleRoutineComplete = useCallback(
    async (id: string) => {
      const updatedRoutines = routines.map((r) =>
        r.id === id
          ? { ...r, completed: !r.completed }
          : r
      );

      setRoutines(updatedRoutines);

      await saveJSON(KEYS.routines, updatedRoutines);
    },
    [routines]
  );

  const deleteRoutine = useCallback(
    async (id: string) => {
      const updatedRoutines = routines.filter(
        (r) => r.id !== id
      );

      setRoutines(updatedRoutines);

      await saveJSON(KEYS.routines, updatedRoutines);
    },
    [routines]
  );

  const toggleReminder = useCallback(
    async (id: string) => {
      const updatedReminders = reminders.map((r) =>
        r.id === id
          ? { ...r, enabled: !r.enabled }
          : r
      );

      setReminders(updatedReminders);

      await saveJSON(KEYS.reminders, updatedReminders);
    },
    [reminders]
  );

  return (
    <AppContext.Provider
      value={{
        profile,
        updateProfile,

        hydrationGoal,
        setHydrationGoal,

        todayEntries,
        addWaterEntry,
        removeWaterEntry,

        hydrationStreak,

        routines,
        addRoutine,
        toggleRoutineComplete,
        deleteRoutine,

        reminders,
        toggleReminder,

        history,

        isLoading,
        greeting,
        todayWaterTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}