import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';
import ProgressRing from '@/src/components/ProgressRing';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, greeting, hydrationGoal, todayWaterTotal, todayEntries, routines, isLoading } = useApp();
  const { toggleRoutineComplete } = useApp();

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ActivityIndicator testID="home-loading" size="large" color={Colors.primary} />
      </View>
    );
  }

  const waterProgress = hydrationGoal > 0 ? todayWaterTotal / hydrationGoal : 0;
  const waterPercent = Math.round(waterProgress * 100);
  const remaining = Math.max(0, hydrationGoal - todayWaterTotal);
  const activeRoutines = routines.filter(r => r.active);
  const completedRoutines = activeRoutines.filter(r => r.completed).length;
  const totalRoutines = activeRoutines.length;
  const routineProgress = totalRoutines > 0 ? completedRoutines / totalRoutines : 0;
  const routinePercent = Math.round(routineProgress * 100);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header} testID="home-header">
          <TouchableOpacity testID="home-menu-btn">
            <MaterialCommunityIcons name="menu" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>
          <TouchableOpacity testID="home-bell-btn" onPress={() => router.push('/notifications')}>
            <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection} testID="home-greeting">
          <Text style={styles.greetingText}>{greeting}, {profile.name}! 👋</Text>
          <Text style={styles.greetingSubtext}>Let's stay hydrated & productive today!</Text>
        </View>

        {/* Progress Cards Row */}
        <View style={styles.cardsRow}>
          {/* Hydration Card */}
          <TouchableOpacity
            style={styles.hydrationCard}
            testID="home-hydration-card"
            onPress={() => router.push('/(tabs)/hydration')}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Hydration Progress</Text>
              <View style={[styles.iconCircle, { backgroundColor: Colors.iconBgBlue }]}>
                <MaterialCommunityIcons name="water" size={18} color={Colors.secondary} />
              </View>
            </View>
            <View style={styles.ringCenter}>
              <ProgressRing size={120} strokeWidth={10} progress={waterProgress} color={Colors.secondary}>
                <View style={styles.ringContent}>
                  <Text style={styles.ringValue}>{(todayWaterTotal / 1000).toFixed(1)}<Text style={styles.ringUnit}> L</Text></Text>
                  <Text style={styles.ringLabel}>of {(hydrationGoal / 1000).toFixed(1)} L goal</Text>
                  <Text style={[styles.ringPercent, { color: Colors.secondary }]}>{waterPercent}%</Text>
                </View>
              </ProgressRing>
            </View>
            <View style={styles.hydrationStats}>
              <View style={styles.hydrationStat}>
                <Text style={[styles.statValue, { color: Colors.secondary }]}>{(todayWaterTotal / 1000).toFixed(1)} L</Text>
                <Text style={styles.statLabel}>Drunk</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.hydrationStat}>
                <Text style={styles.statValue}>{(remaining / 1000).toFixed(1)} L</Text>
                <Text style={styles.statLabel}>Remaining</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Completion Card */}
          <TouchableOpacity
            style={styles.completionCard}
            testID="home-completion-card"
            onPress={() => router.push('/(tabs)/routine')}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Today's Completion</Text>
              <View style={[styles.iconCircle, { backgroundColor: Colors.iconBgGreen }]}>
                <MaterialCommunityIcons name="check-circle-outline" size={18} color={Colors.primary} />
              </View>
            </View>
            <View style={styles.completionCenter}>
              <Text style={styles.completionBig}>{completedRoutines} / {totalRoutines}</Text>
              <Text style={styles.completionSub}>Tasks Completed</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${routinePercent}%` }]} />
            </View>
            <Text style={styles.completionPercent}>
              <Text style={{ color: Colors.primary }}>{routinePercent}%</Text> Completed
            </Text>
          </TouchableOpacity>
        </View>

        {/* Today's Routines */}
        <View style={styles.routinesSection} testID="home-routines-section">
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Routines</Text>
            <TouchableOpacity testID="home-view-all-btn" onPress={() => router.push('/(tabs)/routine')}>
              <Text style={styles.viewAllText}>View all {'>'}</Text>
            </TouchableOpacity>
          </View>
          {activeRoutines.slice(0, 5).map((routine) => (
            <TouchableOpacity
              key={routine.id}
              style={styles.routineItem}
              testID={`home-routine-${routine.id}`}
              onPress={() => toggleRoutineComplete(routine.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.routineIcon, { backgroundColor: routine.iconBg + '25' }]}>
                <MaterialCommunityIcons name={routine.icon as any} size={24} color={routine.iconBg} />
              </View>
              <View style={styles.routineInfo}>
                <Text style={styles.routineName}>{routine.name}</Text>
                <Text style={styles.routineTime}>{routine.time}</Text>
              </View>
              <View style={[styles.checkCircle, routine.completed && styles.checkCircleCompleted]}>
                {routine.completed && <MaterialCommunityIcons name="check" size={18} color={Colors.background} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.quickActions} testID="home-quick-actions">
          <TouchableOpacity
            style={styles.addWaterBtn}
            testID="home-add-water-btn"
            onPress={() => router.push('/(tabs)/hydration')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(0,191,255,0.2)' }]}>
              <MaterialCommunityIcons name="water-plus" size={28} color={Colors.secondary} />
            </View>
            <View>
              <Text style={styles.actionTitle}>+ Add Water</Text>
              <Text style={styles.actionSub}>Quickly log your intake</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addRoutineBtn}
            testID="home-add-routine-btn"
            onPress={() => router.push('/create-routine')}
            activeOpacity={0.8}
          >
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(57,255,20,0.2)' }]}>
              <MaterialCommunityIcons name="plus-circle" size={28} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.actionTitle}>+ Add Routine</Text>
              <Text style={styles.actionSub}>Build a healthy habit</Text>
            </View>
          </TouchableOpacity>
        </View>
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
  greetingSection: { marginBottom: 16 },
  greetingText: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary },
  greetingSubtext: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  cardsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  hydrationCard: { flex: 1.2, backgroundColor: Colors.surface, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: Colors.border },
  completionCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: Colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  iconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ringCenter: { alignItems: 'center', marginVertical: 8 },
  ringContent: { alignItems: 'center' },
  ringValue: { fontSize: 24, fontWeight: '900', color: Colors.textPrimary },
  ringUnit: { fontSize: 14, fontWeight: '600' },
  ringLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
  ringPercent: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  hydrationStats: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 8 },
  hydrationStat: { alignItems: 'center' },
  statValue: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  statLabel: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  completionCenter: { alignItems: 'center', marginVertical: 16 },
  completionBig: { fontSize: 36, fontWeight: '900', color: Colors.textPrimary },
  completionSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  progressBarBg: { height: 8, backgroundColor: Colors.surfaceElevated, borderRadius: 4, marginTop: 12 },
  progressBarFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  completionPercent: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 },
  routinesSection: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  viewAllText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  routineItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  routineIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  routineInfo: { flex: 1 },
  routineName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  routineTime: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  checkCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: Colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  checkCircleCompleted: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  quickActions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  addWaterBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#0A2A4A', borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: 'rgba(0,191,255,0.3)' },
  addRoutineBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#0A3A1A', borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: 'rgba(57,255,20,0.3)' },
  actionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  actionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  actionSub: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
});
