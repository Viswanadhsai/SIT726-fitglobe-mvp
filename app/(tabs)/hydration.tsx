import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';
import ProgressRing from '@/src/components/ProgressRing';

export default function HydrationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    hydrationGoal,
    todayWaterTotal,
    todayEntries,
    addWaterEntry,
    hydrationStreak,
  } = useApp();

  // SAFETY DEFAULTS
  const safeGoal = typeof hydrationGoal === 'number' ? hydrationGoal : 0;
  const safeTotal = typeof todayWaterTotal === 'number' ? todayWaterTotal : 0;
  const safeEntries = Array.isArray(todayEntries) ? todayEntries : [];

  const progress = safeGoal > 0 ? safeTotal / safeGoal : 0;
  const percent = Math.round(progress * 100);

  const [showCustom, setShowCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState('');

  const quickAmounts = [250, 500, 750, 1000];
  const quickLabels = ['250 ml', '500 ml', '750 ml', '1 L'];
  const quickIcons: Array<'cup-water' | 'cup-water' | 'bottle-soda-classic' | 'bottle-soda-classic'> =
    ['cup-water', 'cup-water', 'bottle-soda-classic', 'bottle-soda-classic'];

  const handleAddWater = (amount: number) => {
    if (amount > 0) addWaterEntry(amount);
  };

  const handleCustomSubmit = () => {
    const amount = parseInt(customAmount);
    if (amount > 0) {
      addWaterEntry(amount);
      setCustomAmount('');
      setShowCustom(false);
    } else {
      Alert.alert('Invalid Amount', 'Please enter a valid amount in ml.');
    }
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const getInsightMessage = () => {
    if (percent >= 100) return "You've reached your goal! Amazing!";
    if (percent >= 75) return "Almost there! Keep it up to reach your goal.";
    if (percent >= 50) return "Great job! You're on track. Keep it up to reach your goal.";
    if (percent >= 25) return "Good start! Keep drinking water regularly.";
    return "Time to hydrate! Start logging your water intake.";
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>

          <TouchableOpacity onPress={() => router.push('/notifications')}>
            <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.titleRow}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.screenTitle}>Hydration Tracker</Text>
              <MaterialCommunityIcons name="water" size={24} color={Colors.secondary} />
            </View>
            <Text style={styles.screenSubtitle}>Stay hydrated. Stay healthy.</Text>
          </View>

          <View style={styles.todayBadge}>
            <MaterialCommunityIcons name="calendar" size={16} color={Colors.primary} />
            <Text style={styles.todayText}>Today</Text>
          </View>
        </View>

        {/* Goal & Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressRow}>
            <View>
              <Text style={styles.goalLabel}>Today's Goal</Text>
              <Text style={styles.goalValue}>{(safeGoal / 1000).toFixed(1)} Liters</Text>

              <View style={styles.divider} />

              <Text style={styles.intakeLabel}>Current Intake</Text>
              <Text style={styles.intakeValue}>
                {(safeTotal / 1000).toFixed(1)}
                <Text style={styles.intakeUnit}> L</Text>
              </Text>

              <Text style={styles.intakeGoal}>
                of {(safeGoal / 1000).toFixed(1)} L goal
              </Text>

              <Text style={[styles.intakePercent, { color: Colors.secondary }]}>
                {percent}%
              </Text>
            </View>

            <View style={styles.ringWrapper}>
              <ProgressRing size={150} strokeWidth={12} progress={progress} color={Colors.secondary}>
                <View style={styles.ringInner}>
                  <MaterialCommunityIcons name="cup-water" size={32} color={Colors.secondary} />
                  <Text style={styles.ringText}>
                    {(safeTotal / 1000).toFixed(1)} / {(safeGoal / 1000).toFixed(1)} L
                  </Text>
                  <Text style={[styles.ringPercent, { color: Colors.secondary }]}>
                    {percent}% Completed
                  </Text>
                </View>
              </ProgressRing>
            </View>
          </View>
        </View>

        {/* Quick Add */}
        <Text style={styles.sectionTitle}>Quick Add Water</Text>

        <View style={styles.quickGrid}>
          {quickAmounts.map((amount, i) => (
            <TouchableOpacity
              key={amount}
              style={styles.quickBtn}
              onPress={() => handleAddWater(amount)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name={quickIcons[i]} size={28} color={Colors.secondary} />
              <Text style={styles.quickLabel}>{quickLabels[i]}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.quickBtn}
            onPress={() => setShowCustom(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="pencil" size={28} color={Colors.secondary} />
            <Text style={styles.quickLabel}>Custom</Text>
          </TouchableOpacity>
        </View>

        {/* History */}
        <View style={styles.historyCard}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Hydration History</Text>
            <Text style={styles.viewAll}>View All {'>'}</Text>
          </View>

          {!Array.isArray(safeEntries) || safeEntries.length === 0 ? (
            <Text style={styles.emptyText}>No entries yet today. Start tracking!</Text>
          ) : (
            safeEntries.slice(0, 6).map((entry) => (
              <View key={entry.id} style={styles.historyItem}>
                <View style={[styles.entryIcon, { backgroundColor: Colors.iconBgBlue }]}>
                  <MaterialCommunityIcons name="cup-water" size={20} color={Colors.secondary} />
                </View>

                <View style={styles.entryInfo}>
                  <Text style={styles.entryAmount}>{entry.amount} ml Water</Text>
                  <Text style={styles.entryTime}>{formatTime(entry.timestamp)}</Text>
                </View>

                <View style={[styles.entryCheck, { backgroundColor: Colors.primary, borderColor: Colors.primary }]}>
                  <MaterialCommunityIcons name="check" size={14} color={Colors.background} />
                </View>
              </View>
            ))
          )}
        </View>

        {/* Insights & Streak */}
        <View style={styles.insightsRow}>
          <View style={styles.insightCard}>
            <View style={[styles.insightIcon, { backgroundColor: Colors.iconBgBlue }]}>
              <MaterialCommunityIcons name="water" size={24} color={Colors.secondary} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>Hydration Insights</Text>
              <Text style={styles.insightText}>{getInsightMessage()}</Text>
            </View>
          </View>

          <View style={styles.streakCard}>
            <Text style={styles.streakLabel}>Daily Streak</Text>
            <Text style={styles.streakValue}>{hydrationStreak}</Text>
            <Text style={styles.streakDays}>Days</Text>
          </View>
        </View>
      </ScrollView>

      {/* Custom Modal */}
      <Modal visible={showCustom} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Custom Amount</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter amount in ml"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              value={customAmount}
              onChangeText={setCustomAmount}
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowCustom(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalAddBtn} onPress={handleCustomSubmit}>
                <Text style={styles.modalAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  todayBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surface, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: Colors.border },
  todayText: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600' },
  progressCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: Colors.border },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  goalValue: { fontSize: 18, color: Colors.secondary, fontWeight: '700', marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 10, width: 100 },
  intakeLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  intakeValue: { fontSize: 32, fontWeight: '900', color: Colors.textPrimary, marginTop: 2 },
  intakeUnit: { fontSize: 16, fontWeight: '600' },
  intakeGoal: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  intakePercent: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  ringWrapper: { marginRight: -8 },
  ringInner: { alignItems: 'center' },
  ringText: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginTop: 4 },
  ringPercent: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  quickGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  quickBtn: { flex: 1, backgroundColor: Colors.surface, borderRadius: 16, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  quickLabel: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, marginTop: 6 },
  historyCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  viewAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  emptyText: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', paddingVertical: 20 },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  entryIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  entryInfo: { flex: 1 },
  entryAmount: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  entryTime: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  entryCheck: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  insightsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  insightCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.surface, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: Colors.border },
  insightIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  insightTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  insightText: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  streakCard: { backgroundColor: Colors.surface, borderRadius: 20, padding: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border, minWidth: 90 },
  streakLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },
  streakValue: { fontSize: 32, fontWeight: '900', color: Colors.primary, marginTop: 4 },
  streakDays: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: Colors.surface, borderRadius: 20, padding: 24, width: '80%', borderWidth: 1, borderColor: Colors.border },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center', marginBottom: 16 },
  modalInput: { backgroundColor: Colors.surfaceElevated, borderRadius: 12, padding: 14, color: Colors.textPrimary, fontSize: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: Colors.surfaceElevated },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  modalAddBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: Colors.secondary },
  modalAddText: { fontSize: 15, fontWeight: '700', color: Colors.background },
});
