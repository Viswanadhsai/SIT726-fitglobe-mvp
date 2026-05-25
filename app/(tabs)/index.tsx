import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';
import ProgressRing from '@/src/components/ProgressRing';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    profile,
    greeting,
    hydrationGoal,
    todayWaterTotal,
    routines,
    isLoading,
    toggleRoutineComplete,
  } = useApp();

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const safeProfileName = profile?.name ?? 'User';
  const safeGreeting = greeting?.trim() || 'Hello';

  const safeHydrationGoal = hydrationGoal ?? 0;
  const safeTodayWaterTotal = todayWaterTotal ?? 0;

  const safeRoutines = Array.isArray(routines) ? routines : [];

  const waterProgress =
    safeHydrationGoal > 0 ? safeTodayWaterTotal / safeHydrationGoal : 0;

  const waterPercent = Math.round(waterProgress * 100);
  const remaining = Math.max(0, safeHydrationGoal - safeTodayWaterTotal);

  const activeRoutines = safeRoutines.filter((r) => r?.active);
  const completedRoutines = activeRoutines.filter((r) => r?.completed).length;

  const routinePercent =
    activeRoutines.length > 0
      ? Math.round((completedRoutines / activeRoutines.length) * 100)
      : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity>
            <MaterialCommunityIcons
              name="menu"
              size={28}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>

          <TouchableOpacity onPress={() => router.push('/notifications')}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={28}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingText}>
            {safeGreeting}, {safeProfileName}! 👋
          </Text>
          <Text style={styles.greetingSubtext}>
            Let's stay hydrated & productive today!
          </Text>
        </View>

        {/* Cards */}
        <View style={styles.cardsRow}>
          {/* Hydration */}
          <TouchableOpacity
            style={styles.hydrationCard}
            onPress={() => router.push('/hydration')}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Hydration</Text>
              <MaterialCommunityIcons
                name="water"
                size={20}
                color={Colors.secondary}
              />
            </View>

            <ProgressRing
              size={110}
              strokeWidth={10}
              progress={waterProgress}
              color={Colors.secondary}
            >
              <Text style={styles.ringValue}>
                {(safeTodayWaterTotal / 1000).toFixed(1)}L
              </Text>
              <Text style={styles.ringLabel}>
                / {(safeHydrationGoal / 1000).toFixed(1)}L
              </Text>
              <Text style={styles.ringPercent}>{waterPercent}%</Text>
            </ProgressRing>

            <Text style={styles.statLabel}>
              Remaining: {(remaining / 1000).toFixed(1)}L
            </Text>
          </TouchableOpacity>

          {/* Routines */}
          <TouchableOpacity
            style={styles.completionCard}
            onPress={() => router.push('/routine')}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Routines</Text>
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={20}
                color={Colors.primary}
              />
            </View>

            <Text style={styles.completionBig}>
              {completedRoutines}/{activeRoutines.length}
            </Text>

            <Text style={styles.completionSub}>Completed</Text>

            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${routinePercent}%` },
                ]}
              />
            </View>

            <Text style={styles.completionPercent}>
              {routinePercent}% done
            </Text>
          </TouchableOpacity>
        </View>

        {/* Routines list */}
        <View style={styles.routinesSection}>
          <Text style={styles.sectionTitle}>Today's Routines</Text>

          {activeRoutines.slice(0, 5).map((r) => (
            <TouchableOpacity
              key={r.id}
              style={styles.routineItem}
              onPress={() => toggleRoutineComplete(r.id)}
            >
              <MaterialCommunityIcons
                name={(r.icon || 'circle') as any}
                size={24}
                color={r.iconBg || Colors.primary}
              />

              <View style={styles.routineInfo}>
                <Text style={styles.routineName}>{r.name}</Text>
                <Text style={styles.routineTime}>{r.time}</Text>
              </View>

              <MaterialCommunityIcons
                name={r.completed ? 'check-circle' : 'circle-outline'}
                size={22}
                color={r.completed ? Colors.primary : Colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },

  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoText: { fontSize: 20, fontWeight: '900', color: Colors.yellow },
  logoSubtext: { fontSize: 12, color: Colors.textSecondary, marginLeft: 4 },

  greetingSection: { marginBottom: 16 },
  greetingText: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  greetingSubtext: { color: Colors.textSecondary, marginTop: 4 },

  cardsRow: { flexDirection: 'row', gap: 10 },

  hydrationCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 16,
  },

  completionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 16,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  cardTitle: { fontWeight: '700', color: Colors.textPrimary },

  ringValue: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  ringLabel: { fontSize: 12, color: Colors.textSecondary },
  ringPercent: { fontSize: 12, color: Colors.secondary },

  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 6 },

  completionBig: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  completionSub: { textAlign: 'center', color: Colors.textSecondary },

  progressBarBg: {
    height: 6,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 4,
    marginTop: 10,
  },
  progressBarFill: {
    height: 6,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },

  completionPercent: {
    textAlign: 'center',
    marginTop: 6,
    color: Colors.textSecondary,
  },

  routinesSection: {
    marginTop: 16,
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 16,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 10,
  },

  routineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  routineInfo: { flex: 1, marginLeft: 10 },
  routineName: { fontWeight: '600', color: Colors.textPrimary },
  routineTime: { fontSize: 12, color: Colors.textSecondary },
});