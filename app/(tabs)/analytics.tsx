import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';
import Svg, { Rect } from 'react-native-svg';

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { history, todayWaterTotal, hydrationGoal, routines, hydrationStreak } = useApp();

  const weekData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const thisWeek: number[] = [];
    const lastWeek: number[] = [];

    for (let i = 0; i < 7; i++) {
      const thisDate = new Date(today);
      thisDate.setDate(today.getDate() - mondayOffset + i);
      const dateStr = thisDate.toISOString().split('T')[0];

      const lastDate = new Date(thisDate);
      lastDate.setDate(thisDate.getDate() - 7);
      const lastDateStr = lastDate.toISOString().split('T')[0];

      const todayStr = today.toISOString().split('T')[0];

      if (dateStr === todayStr) {
        thisWeek.push(todayWaterTotal);
      } else {
        const entry = history.find(h => h.date === dateStr);
        thisWeek.push(entry ? entry.waterIntake : 0);
      }

      const lastEntry = history.find(h => h.date === lastDateStr);
      lastWeek.push(lastEntry ? lastEntry.waterIntake : 0);
    }

    return { days, thisWeek, lastWeek };
  }, [history, todayWaterTotal]);

  const totalWaterThisWeek = weekData.thisWeek.reduce((s, v) => s + v, 0);
  const totalWaterLastWeek = weekData.lastWeek.reduce((s, v) => s + v, 0);
  const waterChange = totalWaterLastWeek > 0 ? Math.round(((totalWaterThisWeek - totalWaterLastWeek) / totalWaterLastWeek) * 100) : 0;

  const activeRoutines = routines.filter(r => r.active);
  const completedRoutines = activeRoutines.filter(r => r.completed).length;

  const routineDaysCompleted = useMemo(() => {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = history.find(h => h.date === dateStr);
      if (entry && entry.routinesCompleted > 0) count++;
    }
    if (completedRoutines > 0) count = Math.max(count, 1);
    return Math.min(count, 7);
  }, [history, completedRoutines]);

  const mostConsistentHabit = useMemo(() => {
    if (routines.length === 0) return null;
    const completed = routines.filter(r => r.completed);
    return completed.length > 0 ? completed[0] : routines[0];
  }, [routines]);

  const overallProgress = Math.min(100, Math.max(0, 50 + waterChange));
  const maxBar = Math.max(...weekData.thisWeek, ...weekData.lastWeek, hydrationGoal);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="analytics-menu-btn">
            <MaterialCommunityIcons name="menu" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>
          <TouchableOpacity testID="analytics-bell-btn" onPress={() => router.push('/notifications')}>
            <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.screenTitle}>Weekly Progress</Text>
        <Text style={styles.screenSubtitle}>Track your weekly improvements and stay motivated.</Text>

        {/* Weekly Summary */}
        <View style={styles.summaryGrid} testID="analytics-summary">
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="water" size={20} color={Colors.secondary} />
            <Text style={styles.summaryValue}>{(totalWaterThisWeek / 1000).toFixed(1)}L</Text>
            <Text style={styles.summaryLabel}>Total Water</Text>
            <Text style={[styles.summaryChange, { color: waterChange >= 0 ? Colors.primary : Colors.error }]}>
              {waterChange >= 0 ? '+' : ''}{waterChange}%
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="check-all" size={20} color={Colors.primary} />
            <Text style={styles.summaryValue}>{completedRoutines}</Text>
            <Text style={styles.summaryLabel}>Routines Done</Text>
            <Text style={styles.summaryChange}>Today</Text>
          </View>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="target" size={20} color={Colors.yellow} />
            <Text style={styles.summaryValue}>{overallProgress}%</Text>
            <Text style={styles.summaryLabel}>Goal Progress</Text>
          </View>
          <View style={styles.summaryItem}>
            <MaterialCommunityIcons name="fire" size={20} color={Colors.yellow} />
            <Text style={styles.summaryValue}>{hydrationStreak}</Text>
            <Text style={styles.summaryLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Water Intake Graph */}
        <View style={styles.chartCard} testID="analytics-chart">
          <Text style={styles.chartTitle}>Water Intake</Text>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.secondary }]} />
              <Text style={styles.legendText}>This Week</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.textMuted }]} />
              <Text style={styles.legendText}>Last Week</Text>
            </View>
          </View>
          <View style={styles.chartContainer}>
            <Svg width="100%" height={160}>
              {weekData.days.map((day, i) => {
                const barW = 16;
                const gap = 8;
                const groupW = barW * 2 + gap;
                const totalW = groupW * 7 + gap * 6;
                const xOffset = (350 - totalW) / 2;
                const x = xOffset + i * (groupW + gap);
                const thisH = maxBar > 0 ? (weekData.thisWeek[i] / maxBar) * 120 : 0;
                const lastH = maxBar > 0 ? (weekData.lastWeek[i] / maxBar) * 120 : 0;
                return (
                  <React.Fragment key={day}>
                    <Rect x={x} y={130 - lastH} width={barW} height={Math.max(lastH, 2)} rx={4} fill={Colors.textMuted} opacity={0.5} />
                    <Rect x={x + barW + gap / 2} y={130 - thisH} width={barW} height={Math.max(thisH, 2)} rx={4} fill={Colors.secondary} />
                  </React.Fragment>
                );
              })}
            </Svg>
            <View style={styles.chartLabels}>
              {weekData.days.map(day => (
                <Text key={day} style={styles.chartLabel}>{day}</Text>
              ))}
            </View>
          </View>
        </View>

        {/* Routine Completion */}
        <View style={styles.routineCompletionCard} testID="analytics-routine-completion">
          <MaterialCommunityIcons name="calendar-check" size={24} color={Colors.primary} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.routineCompTitle}>Routine Completion</Text>
            <Text style={styles.routineCompSub}>{routineDaysCompleted} out of 7 days completed this week</Text>
            <View style={styles.dotsRow}>
              {Array.from({ length: 7 }).map((_, i) => (
                <View key={i} style={[styles.dot, i < routineDaysCompleted && styles.dotFilled]} />
              ))}
            </View>
          </View>
        </View>

        {/* Most Consistent Habit */}
        {mostConsistentHabit && (
          <View style={styles.consistentCard} testID="analytics-consistent-habit">
            <View style={[styles.consistentIcon, { backgroundColor: mostConsistentHabit.iconBg + '25' }]}>
              <MaterialCommunityIcons name={mostConsistentHabit.icon as any} size={28} color={mostConsistentHabit.iconBg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.consistentLabel}>Most Consistent Habit</Text>
              <Text style={styles.consistentName}>{mostConsistentHabit.name}</Text>
              <Text style={styles.consistentDesc}>{mostConsistentHabit.description}</Text>
            </View>
          </View>
        )}

        {/* Motivational Message */}
        <View style={styles.motivationCard} testID="analytics-motivation">
          <MaterialCommunityIcons name="lightning-bolt" size={24} color={Colors.yellow} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.motivationTitle}>Keep it up!</Text>
            <Text style={styles.motivationText}>You're building great habits. Consistency is the key to long-term success. Stay focused and keep improving!</Text>
          </View>
        </View>

        {/* Overall Progress */}
        <View style={styles.overallCard} testID="analytics-overall-progress">
          <Text style={styles.overallLabel}>Overall Improvement</Text>
          <Text style={[styles.overallValue, { color: overallProgress >= 50 ? Colors.primary : Colors.yellow }]}>{overallProgress}%</Text>
          <View style={styles.overallBarBg}>
            <View style={[styles.overallBarFill, { width: `${overallProgress}%` }]} />
          </View>
          <Text style={styles.overallSub}>compared to last week</Text>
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
  screenTitle: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  screenSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  summaryItem: { flex: 1, minWidth: '45%', backgroundColor: Colors.surface, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  summaryValue: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, marginTop: 4 },
  summaryLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  summaryChange: { fontSize: 11, fontWeight: '700', color: Colors.primary, marginTop: 2 },
  chartCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  chartTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  chartLegend: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: Colors.textSecondary },
  chartContainer: { marginTop: 8 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  chartLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  routineCompletionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  routineCompTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  routineCompSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  dotsRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.surfaceElevated },
  dotFilled: { backgroundColor: Colors.primary },
  consistentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border, gap: 12 },
  consistentIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  consistentLabel: { fontSize: 12, color: Colors.textSecondary },
  consistentName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginTop: 2 },
  consistentDesc: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  motivationCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.yellow + '30' },
  motivationTitle: { fontSize: 15, fontWeight: '700', color: Colors.yellow },
  motivationText: { fontSize: 12, color: Colors.textSecondary, marginTop: 4, lineHeight: 18 },
  overallCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 20, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  overallLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  overallValue: { fontSize: 40, fontWeight: '900', marginTop: 4 },
  overallBarBg: { height: 8, width: '100%', backgroundColor: Colors.surfaceElevated, borderRadius: 4, marginTop: 12 },
  overallBarFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  overallSub: { fontSize: 12, color: Colors.textMuted, marginTop: 8 },
});
