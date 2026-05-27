import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';

const REMINDER_TYPES = [
    { key: 'water', label: 'Water', icon: 'cup-water', color: '#00BFFF', subtitle: 'Stay hydrated' },
    { key: 'meditate', label: 'Meditate', icon: 'meditation', color: '#9333EA', subtitle: 'Clear your mind' },
    { key: 'eat', label: 'Eat', icon: 'food-apple', color: '#EF4444', subtitle: 'Meal time' },
    { key: 'read', label: 'Read', icon: 'book-open-variant', color: '#3B82F6', subtitle: 'Daily reading' },
    { key: 'sleep', label: 'Sleep', icon: 'moon-waning-crescent', color: '#6D28D9', subtitle: 'Bedtime routine' },
];

type ReminderTypeKey = (typeof REMINDER_TYPES)[number]['key'];

type ReminderItem = {
    id: string;
    type: ReminderTypeKey;
    time: string;
    duration: string;
    enabled: boolean;
};

export default function RemindersScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { hydrationGoal } = useApp();

    const [selectedType, setSelectedType] = useState<ReminderTypeKey>('water');
    const [time, setTime] = useState('08:00 AM');
    const [duration, setDuration] = useState('10 min');
    const [notes, setNotes] = useState('');
    const [enabled, setEnabled] = useState(true);
    const [savedReminders, setSavedReminders] = useState<ReminderItem[]>([
        { id: '1', type: 'water', time: '08:00 AM', duration: '2 min', enabled: true },
        { id: '2', type: 'meditate', time: '09:00 PM', duration: '15 min', enabled: true },
    ]);

    const selectedMeta = useMemo(
        () => REMINDER_TYPES.find((item) => item.key === selectedType) || REMINDER_TYPES[0],
        [selectedType]
    );

    const handleSave = () => {
        if (!time.trim()) {
            Alert.alert('Required', 'Please enter a reminder time.');
            return;
        }

        const newReminder: ReminderItem = {
            id: Date.now().toString(),
            type: selectedType,
            time: time.trim(),
            duration: duration.trim() || '10 min',
            enabled,
        };

        setSavedReminders((prev) => [newReminder, ...prev]);
        setNotes('');
        Alert.alert('Saved', `${selectedMeta.label} reminder added.`);
    };

    const toggleReminder = (id: string) => {
        setSavedReminders((prev) =>
            prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
        );
    };

    const deleteReminder = (id: string) => {
        setSavedReminders((prev) => prev.filter((item) => item.id !== id));
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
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

                <View style={styles.titleRow}>
                    <View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={styles.screenTitle}>Reminders</Text>
                            <MaterialCommunityIcons name="bell-ring-outline" size={24} color={Colors.primary} />
                        </View>
                        <Text style={styles.screenSubtitle}>
                            Time-based reminders for water, meditation, meals, reading, and sleep.
                        </Text>
                    </View>

                    <View style={styles.todayBadge}>
                        <MaterialCommunityIcons name="timer-outline" size={16} color={Colors.primary} />
                        <Text style={styles.todayText}>{savedReminders.length} Saved</Text>
                    </View>
                </View>

                <View style={styles.statsBar}>
                    <View style={styles.statItem}>
                        <MaterialCommunityIcons name="cup-water" size={22} color={Colors.yellow} />
                        <Text style={styles.statNumber}>{hydrationGoal ? Math.round(hydrationGoal / 1000) : 0}</Text>
                        <Text style={styles.statLabel}>Water Goal</Text>
                    </View>

                    <View style={styles.statDivider} />

                    <View style={styles.statItem}>
                        <MaterialCommunityIcons name="meditation" size={22} color={Colors.yellow} />
                        <Text style={styles.statNumber}>10-20</Text>
                        <Text style={styles.statLabel}>Meditate min</Text>
                    </View>

                    <View style={styles.statDivider} />

                    <View style={styles.statItem}>
                        <MaterialCommunityIcons name="book-open-variant" size={22} color={Colors.yellow} />
                        <Text style={styles.statNumber}>15-30</Text>
                        <Text style={styles.statLabel}>Read min</Text>
                    </View>

                    <View style={styles.statDivider} />

                    <View style={styles.statItem}>
                        <MaterialCommunityIcons name="moon-waning-crescent" size={22} color={Colors.yellow} />
                        <Text style={styles.statNumber}>30-60</Text>
                        <Text style={styles.statLabel}>Sleep wind-down</Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Choose Reminder</Text>

                    <View style={styles.reminderGrid}>
                        {REMINDER_TYPES.map((item) => {
                            const isSelected = selectedType === item.key;
                            return (
                                <TouchableOpacity
                                    key={item.key}
                                    style={[
                                        styles.reminderTile,
                                        isSelected && { borderColor: item.color, backgroundColor: item.color + '20' },
                                    ]}
                                    onPress={() => setSelectedType(item.key)}
                                    activeOpacity={0.8}
                                >
                                    <View style={[styles.tileIcon, { backgroundColor: item.color + '25' }]}>
                                        <MaterialCommunityIcons name={item.icon as any} size={26} color={item.color} />
                                    </View>
                                    <Text style={styles.tileTitle}>{item.label}</Text>
                                    <Text style={styles.tileSubtitle}>{item.subtitle}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <Text style={styles.label}>Reminder Time</Text>
                    <TextInput
                        style={styles.input}
                        value={time}
                        onChangeText={setTime}
                        placeholder="e.g. 08:00 AM"
                        placeholderTextColor={Colors.textMuted}
                    />

                    <Text style={styles.label}>Duration</Text>
                    <TextInput
                        style={styles.input}
                        value={duration}
                        onChangeText={setDuration}
                        placeholder="e.g. 10 min"
                        placeholderTextColor={Colors.textMuted}
                    />

                    <Text style={styles.label}>Notes</Text>
                    <TextInput
                        style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
                        value={notes}
                        onChangeText={setNotes}
                        placeholder="Optional reminder note"
                        placeholderTextColor={Colors.textMuted}
                        multiline
                    />

                    <View style={styles.switchRow}>
                        <Text style={styles.switchText}>Enable reminder</Text>
                        <Switch
                            value={enabled}
                            onValueChange={setEnabled}
                            trackColor={{ false: Colors.border, true: Colors.primary }}
                            thumbColor={Colors.background}
                        />
                    </View>

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
                        <MaterialCommunityIcons name="bell-plus" size={22} color={Colors.background} />
                        <Text style={styles.saveBtnText}>Save Reminder</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Scheduled Reminders</Text>
                        <Text style={styles.sectionCount}>{savedReminders.length}</Text>
                    </View>

                    {savedReminders.length === 0 ? (
                        <Text style={styles.emptyText}>No reminders saved yet.</Text>
                    ) : (
                        savedReminders.map((item) => {
                            const meta = REMINDER_TYPES.find((r) => r.key === item.type) || REMINDER_TYPES[0];
                            return (
                                <View key={item.id} style={styles.savedItem}>
                                    <View style={[styles.savedIcon, { backgroundColor: meta.color + '25' }]}>
                                        <MaterialCommunityIcons name={meta.icon as any} size={22} color={meta.color} />
                                    </View>

                                    <View style={styles.savedInfo}>
                                        <Text style={styles.savedTitle}>{meta.label}</Text>
                                        <Text style={styles.savedSub}>{item.time} • {item.duration}</Text>
                                    </View>

                                    <TouchableOpacity onPress={() => toggleReminder(item.id)} style={styles.smallAction}>
                                        <MaterialCommunityIcons
                                            name={item.enabled ? 'toggle-switch' : 'toggle-switch-off'}
                                            size={28}
                                            color={item.enabled ? Colors.primary : Colors.textMuted}
                                        />
                                    </TouchableOpacity>

                                    <TouchableOpacity onPress={() => deleteReminder(item.id)} style={styles.smallAction}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={22} color={Colors.textMuted} />
                                    </TouchableOpacity>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
    logoContainer: { flexDirection: 'row', alignItems: 'center' },
    logoText: { fontSize: 20, fontWeight: '900', color: Colors.yellow, borderWidth: 1, borderColor: Colors.yellow, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 2, overflow: 'hidden' },
    logoSubtext: { fontSize: 13, color: Colors.textSecondary, marginLeft: 4 },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    screenTitle: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
    screenSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4, maxWidth: '85%' },
    todayBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surface, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: Colors.border },
    todayText: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600' },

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

    card: { backgroundColor: Colors.surface, borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    sectionCount: { fontSize: 14, fontWeight: '800', color: Colors.primary },

    reminderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
    reminderTile: { width: '48%', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surfaceElevated, alignItems: 'center' },
    tileIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    tileTitle: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
    tileSubtitle: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center', marginTop: 3 },

    label: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginTop: 12, marginBottom: 8 },
    input: { backgroundColor: Colors.surfaceElevated, borderRadius: 14, padding: 14, color: Colors.textPrimary, fontSize: 15, borderWidth: 1, borderColor: Colors.border },
    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
    switchText: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
    saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: 16, padding: 16, marginTop: 18 },
    saveBtnText: { fontSize: 16, fontWeight: '800', color: Colors.background },

    emptyText: { fontSize: 14, color: Colors.textMuted, textAlign: 'center', paddingVertical: 18 },
    savedItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
    savedIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    savedInfo: { flex: 1 },
    savedTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
    savedSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
    smallAction: { padding: 6, marginLeft: 4 },
});