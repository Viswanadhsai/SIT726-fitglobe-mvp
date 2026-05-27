import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';

const TABS = ['My Routine', 'Templates', 'Favorites'];

const QUICK_HABITS = [
  { name: 'Stretch', icon: 'run', iconBg: '#39FF14', time: '7:00 AM', duration: '10 min', description: 'Improve flexibility & energize your body.' },
  { name: 'Meditation', icon: 'meditation', iconBg: '#9333EA', time: '9:00 AM', duration: '15 min', description: 'Calm your mind & reduce stress.' },
  { name: 'Reading', icon: 'book-open-variant', iconBg: '#3B82F6', time: '7:00 PM', duration: '20 min', description: 'Grow your mind. Learn something new.' },
  { name: 'Sleep', icon: 'moon-waning-crescent', iconBg: '#6D28D9', time: '10:30 PM', duration: '', description: 'Good sleep builds a better tomorrow.' },
  { name: 'Workout', icon: 'dumbbell', iconBg: '#EF4444', time: '6:00 AM', duration: '30 min', description: 'Build strength and stay consistent.' },
  { name: 'Walk', icon: 'walk', iconBg: '#14B8A6', time: '5:30 PM', duration: '25 min', description: 'Stay active and clear your mind.' },
];

const TEMPLATE_HABITS = [
  { name: 'Morning Energy', icon: 'weather-sunset-up', iconBg: '#F59E0B', time: '6:30 AM', duration: '20 min', description: 'Stretch, hydrate, and prepare for the day.' },
  { name: 'Focus Mode', icon: 'brain', iconBg: '#6366F1', time: '10:00 AM', duration: '45 min', description: 'Deep work block with no distractions.' },
  { name: 'Evening Reset', icon: 'moon-waning-crescent', iconBg: '#8B5CF6', time: '9:00 PM', duration: '15 min', description: 'Wind down and prepare for sleep.' },
];

export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { routines, toggleRoutineComplete, addRoutine, removeRoutine, hydrationStreak } = useApp();

  const safeRoutines = Array.isArray(routines) ? routines : [];
  const activeRoutines = safeRoutines.filter((r) => r?.active);
  const completedCount = activeRoutines.filter((r) => r?.completed).length;
  const totalCount = activeRoutines.length;
  const consistency = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const [activeTab, setActiveTab] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);

  const favoriteRoutines = useMemo(
    () => activeRoutines.filter((r) => favorites.includes(r.id)),
    [activeRoutines, favorites]
  );

  const handleQuickAdd = async (habit: typeof QUICK_HABITS[0]) => {
    await addRoutine({
      name: habit.name,
      icon: habit.icon,
      iconBg: habit.iconBg,
      time: habit.time,
      duration: habit.duration,
      description: habit.description,
      active: true,
    });
    setActiveTab(0);
  };

  const handleTemplateAdd = async (habit: typeof TEMPLATE_HABITS[0]) => {
    await addRoutine({
      name: habit.name,
      icon: habit.icon,
      iconBg: habit.iconBg,
      time: habit.time,
      duration: habit.duration,
      description: habit.description,
      active: true,
    });
    setActiveTab(0);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteRoutine = (id: string) => {
    Alert.alert('Delete Routine', 'Are you sure you want to remove this habit?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeRoutine(id);
          setFavorites((prev) => prev.filter((item) => item !== id));
        },
      },
    ]);
  };

  const renderRoutines = () => {
    if (activeTab === 1) {
      return (
        <View style={styles.routineCard}>
          <View style={styles.routineHeader}>
            <Text style={styles.routineHeaderTitle}>Templates</Text>
            <Text style={styles.completionText}>{TEMPLATE_HABITS.length} Ready</Text>
          </View>

          {TEMPLATE_HABITS.map((habit, index) => (
            <View key={index} style={styles.routineItem}>
              <View style={[styles.routineIcon, { backgroundColor: habit.iconBg + '25' }]}>
                <MaterialCommunityIcons name={habit.icon as any} size={28} color={habit.iconBg} />
              </View>

              <View style={styles.routineInfo}>
                <Text style={styles.routineName}>{habit.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <MaterialCommunityIcons name="clock-outline" size={12} color={Colors.textSecondary} />
                  <Text style={styles.routineTime}>
                    {habit.time}
                    {habit.duration ? ` · ${habit.duration}` : ''}
                  </Text>
                </View>
                <Text style={styles.routineDesc}>{habit.description}</Text>
              </View>

              <TouchableOpacity
                style={styles.templateAddBtn}
                onPress={() => handleTemplateAdd(habit)}
                activeOpacity={0.8}
              >
                <Text style={styles.templateAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      );
    }

    if (activeTab === 2) {
      return (
        <View style={styles.routineCard}>
          <View style={styles.routineHeader}>
            <Text style={styles.routineHeaderTitle}>Favorites</Text>
            <Text style={styles.completionText}>{favoriteRoutines.length} Saved</Text>
          </View>

          {favoriteRoutines.length === 0 ? (
            <Text style={styles.emptyText}>No favorites yet. Save routines from My Routine.</Text>
          ) : (
            favoriteRoutines.map((routine) => (
              <View key={routine.id} style={styles.routineItem}>
                <View style={[styles.routineIcon, { backgroundColor: routine.iconBg + '25' }]}>
                  <MaterialCommunityIcons name={routine.icon as any} size={28} color={routine.iconBg} />
                </View>

                <View style={styles.routineInfo}>
                  <Text style={styles.routineName}>{routine.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <MaterialCommunityIcons name="clock-outline" size={12} color={Colors.textSecondary} />
                    <Text style={styles.routineTime}>
                      {routine.time}
                      {routine.duration ? ` · ${routine.duration}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.routineDesc}>{routine.description}</Text>
                </View>

                <MaterialCommunityIcons name="star" size={20} color={Colors.yellow} />
              </View>
            ))
          )}
        </View>
      );
    }

    return (
      <View style={styles.routineCard}>
        <View style={styles.routineHeader}>
          <Text style={styles.routineHeaderTitle}>Today's Routine</Text>
          <Text style={styles.completionText}>
            {completedCount} / {totalCount} Completed
          </Text>
        </View>

        {activeRoutines.length === 0 ? (
          <Text style={styles.emptyText}>No routines yet. Add one below.</Text>
        ) : (
          activeRoutines.map((routine) => {
            const isFavorite = favorites.includes(routine.id);

            return (
              <View key={routine.id} style={styles.routineItem}>
                <View style={[styles.routineIcon, { backgroundColor: routine.iconBg + '25' }]}>
                  <MaterialCommunityIcons name={routine.icon as any} size={28} color={routine.iconBg} />
                </View>

                <View style={styles.routineInfo}>
                  <Text style={styles.routineName}>{routine.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <MaterialCommunityIcons name="clock-outline" size={12} color={Colors.textSecondary} />
                    <Text style={styles.routineTime}>
                      {routine.time}
                      {routine.duration ? ` · ${routine.duration}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.routineDesc}>{routine.description}</Text>
                </View>

                <TouchableOpacity
                  style={[styles.checkCircle, routine.completed && styles.checkCircleCompleted]}
                  onPress={() => toggleRoutineComplete(routine.id)}
                  activeOpacity={0.8}
                >
                  {routine.completed ? (
                    <MaterialCommunityIcons name="check" size={18} color={Colors.background} />
                  ) : null}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.favoriteBtn}
                  onPress={() => toggleFavorite(routine.id)}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name={isFavorite ? 'star' : 'star-outline'}
                    size={20}
                    color={isFavorite ? Colors.yellow : Colors.textMuted}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDeleteRoutine(routine.id)}
                  activeOpacity={0.7}
                  hitSlop={14}
                >
                  <MaterialCommunityIcons name="delete-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity>
            <MaterialCommunityIcons name="menu" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>

          <TouchableOpacity onPress={() => router.push('/notifications')}>
            <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.titleRow}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.screenTitle}>Routine Builder</Text>
              <MaterialCommunityIcons name="calendar-check" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.screenSubtitle}>Build healthy habits. Your routine, your way.</Text>
          </View>

          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => router.push('/create-routine')}
            activeOpacity={0.8}
          >
            <Text style={styles.createBtnText}>+ Create New Routine</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <MaterialCommunityIcons name="calendar-blank-multiple" size={22} color={Colors.yellow} />
            <Text style={styles.statNumber}>{safeRoutines.length}</Text>
            <Text style={styles.statLabel}>Total Routines</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <MaterialCommunityIcons name="check-circle" size={22} color={Colors.yellow} />
            <Text style={styles.statNumber}>{activeRoutines.length}</Text>
            <Text style={styles.statLabel}>Active Routines</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <MaterialCommunityIcons name="fire" size={22} color={Colors.yellow} />
            <Text style={styles.statNumber}>{hydrationStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <MaterialCommunityIcons name="trophy" size={22} color={Colors.yellow} />
            <Text style={styles.statNumber}>{consistency}%</Text>
            <Text style={styles.statLabel}>Consistency</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === i && styles.tabActive]}
              onPress={() => setActiveTab(i)}
            >
              <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {renderRoutines()}

        {activeTab === 0 && (
          <View style={styles.addHabitSection}>
            <View style={styles.addHabitHeader}>
              <Text style={styles.addHabitTitle}>Add Habit</Text>
              <Text style={styles.addHabitSub}>Build your custom routine</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.habitsRow}
            >
              {QUICK_HABITS.map((habit, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.habitCard}
                  onPress={() => handleQuickAdd(habit)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.habitIcon, { backgroundColor: habit.iconBg + '25' }]}>
                    <MaterialCommunityIcons name={habit.icon as any} size={28} color={habit.iconBg} />
                  </View>
                  <Text style={styles.habitName}>{habit.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoText: { fontSize: 20, fontWeight: '900', color: Colors.yellow, borderWidth: 1, borderColor: Colors.yellow, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 2, overflow: 'hidden' },
  logoSubtext: { fontSize: 13, color: Colors.textSecondary, marginLeft: 4 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  screenTitle: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  screenSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  createBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  createBtnText: { fontSize: 13, fontWeight: '700', color: Colors.background },

  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B0F0A',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.yellow + '55',
  },
  statItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  statDivider: { width: 1, height: '70%', backgroundColor: Colors.border, opacity: 0.8 },
  statNumber: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
  statLabel: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center' },

  tabs: { flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.textMuted },
  tabTextActive: { color: Colors.textPrimary },

  routineCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  routineHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  routineHeaderTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  completionText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  emptyText: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', paddingVertical: 20 },
  routineItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  routineIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  routineInfo: { flex: 1 },
  routineName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  routineTime: { fontSize: 12, color: Colors.textSecondary },
  routineDesc: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  checkCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: Colors.textMuted, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  checkCircleCompleted: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  favoriteBtn: { padding: 6, marginLeft: 4 },
  deleteBtn: { padding: 10, marginLeft: 6, zIndex: 999, elevation: 999 },
  templateAddBtn: { backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  templateAddText: { fontSize: 12, fontWeight: '700', color: Colors.background },
  addHabitSection: { marginBottom: 16 },
  addHabitHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addHabitTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  addHabitSub: { fontSize: 12, color: Colors.textSecondary },
  habitsRow: { gap: 12 },
  habitCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, alignItems: 'center', width: 110, borderWidth: 1, borderColor: Colors.border },
  habitIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  habitName: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
});