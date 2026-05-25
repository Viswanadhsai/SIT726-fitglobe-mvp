import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';
import * as Notifications from 'expo-notifications';

// ✅ FIXED TYPE ERROR — explicit return type added
Notifications.setNotificationHandler({
    handleNotification: async (): Promise<Notifications.NotificationBehavior> => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,

        // NEW REQUIRED FIELDS (Expo SDK 51+)
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

const TABS = ['All', 'Reminders'];

export default function NotificationsScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { reminders, toggleReminder } = useApp();
    const [activeTab, setActiveTab] = useState(0);
    const [permissionStatus, setPermissionStatus] = useState<string>('undetermined');

    useEffect(() => {
        checkPermissions();
    }, []);

    const checkPermissions = async () => {
        const { status } = await Notifications.getPermissionsAsync();
        setPermissionStatus(status);
    };

    const requestPermissions = async () => {
        const { status } = await Notifications.requestPermissionsAsync();
        setPermissionStatus(status);

        if (status === 'granted') {
            Alert.alert('Notifications Enabled', 'You will now receive reminders for your routines.');
        } else {
            Alert.alert(
                'Permission Required',
                'Enable notifications in your device settings to receive reminders.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Open Settings',
                        onPress: () => {
                            if (Platform.OS === 'ios') {
                                const Linking = require('react-native').Linking;
                                Linking.openSettings();
                            }
                        },
                    },
                ]
            );
        }
    };

    const scheduleReminder = async (title: string, body: string, timeStr: string) => {
        if (permissionStatus !== 'granted') {
            await requestPermissions();
            return;
        }

        const [time, period] = timeStr.split(' ');
        const [hourStr, minuteStr] = time.split(':');
        let hour = parseInt(hourStr);

        if (period === 'PM' && hour !== 12) hour += 12;
        if (period === 'AM' && hour === 12) hour = 0;

        await Notifications.scheduleNotificationAsync({
            content: { title, body, sound: true },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour,
                minute: parseInt(minuteStr),
            },
        });

        Alert.alert('Reminder Set', `"${title}" scheduled for ${timeStr} daily.`);
    };

    const handleToggle = async (id: string) => {
        const reminder = reminders.find(r => r.id === id);
        if (reminder) {
            if (!reminder.enabled) {
                await scheduleReminder(reminder.title, reminder.description, reminder.time);
            }
            toggleReminder(id);
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity testID="notifications-back-btn" onPress={() => router.back()}>
                        <MaterialCommunityIcons name="arrow-left" size={28} color={Colors.textPrimary} />
                    </TouchableOpacity>

                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>FitGlobe</Text>
                        <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
                    </View>

                    <TouchableOpacity testID="notifications-bell-btn">
                        <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
                    </TouchableOpacity>
                </View>

                {/* Title */}
                <View style={styles.titleRow}>
                    <View>
                        <Text style={styles.screenTitle}>Notifications / Reminders</Text>
                        <Text style={styles.screenSubtitle}>Stay on track with timely reminders.</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.settingsBtn}
                        testID="notifications-settings-btn"
                        onPress={requestPermissions}
                    >
                        <MaterialCommunityIcons name="cog" size={22} color={Colors.primary} />
                    </TouchableOpacity>
                </View>

                {/* Permission Banner */}
                {permissionStatus !== 'granted' && (
                    <TouchableOpacity
                        style={styles.permissionBanner}
                        onPress={requestPermissions}
                        testID="notifications-enable-btn"
                    >
                        <MaterialCommunityIcons name="bell-alert" size={20} color={Colors.yellow} />
                        <Text style={styles.permissionText}>Tap to enable push notifications</Text>
                        <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textMuted} />
                    </TouchableOpacity>
                )}

                {/* Tabs */}
                <View style={styles.tabs}>
                    {TABS.map((tab, i) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, activeTab === i && styles.tabActive]}
                            onPress={() => setActiveTab(i)}
                            testID={`notifications-tab-${i}`}
                        >
                            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Reminder List */}
                {reminders.map((reminder) => (
                    <TouchableOpacity
                        key={reminder.id}
                        style={styles.reminderCard}
                        testID={`reminder-${reminder.id}`}
                        onPress={() => handleToggle(reminder.id)}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.reminderIcon, { backgroundColor: reminder.iconBg + '25' }]}>
                            <MaterialCommunityIcons name={reminder.icon as any} size={28} color={reminder.iconBg} />
                        </View>

                        <View style={styles.reminderInfo}>
                            <Text style={styles.reminderTitle}>{reminder.title}</Text>
                            <Text style={styles.reminderDesc}>{reminder.description}</Text>
                        </View>

                        <Text style={styles.reminderTime}>{reminder.time}</Text>

                        <View
                            style={[
                                styles.reminderDot,
                                { backgroundColor: reminder.enabled ? Colors.primary : Colors.textMuted },
                            ]}
                        />
                    </TouchableOpacity>
                ))}

                {/* Stay Consistent Card */}
                <View style={styles.motivationCard} testID="notifications-motivation">
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
                        <View style={[styles.motivationIcon, { backgroundColor: Colors.iconBgGreen }]}>
                            <MaterialCommunityIcons name="bell-ring" size={28} color={Colors.primary} />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.motivationTitle}>Stay Consistent</Text>
                            <Text style={styles.motivationText}>Small habits, big results.</Text>
                        </View>
                    </View>

                    <View style={styles.motivationBadge}>
                        <MaterialCommunityIcons name="clock-outline" size={28} color={Colors.primary} />
                    </View>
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
    logoText: {
        fontSize: 20,
        fontWeight: '900',
        color: Colors.yellow,
        borderWidth: 1,
        borderColor: Colors.yellow,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 2,
        overflow: 'hidden',
    },
    logoSubtext: { fontSize: 13, color: Colors.textSecondary, marginLeft: 4 },

    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    screenTitle: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
    screenSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },

    settingsBtn: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    permissionBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.yellow + '40',
    },
    permissionText: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.yellow },

    tabs: { flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
    tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
    tabText: { fontSize: 14, fontWeight: '600', color: Colors.textMuted },
    tabTextActive: { color: Colors.textPrimary },

    reminderCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },

    reminderIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },

    reminderInfo: { flex: 1 },
    reminderTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
    reminderDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

    reminderTime: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginRight: 8 },

    reminderDot: { width: 10, height: 10, borderRadius: 5 },

    motivationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 16,
        marginTop: 8,
        borderWidth: 1,
        borderColor: Colors.primary + '30',
    },

    motivationIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },

    motivationTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary, fontStyle: 'italic' },
    motivationText: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

    motivationBadge: { backgroundColor: Colors.surfaceElevated, borderRadius: 16, padding: 12 },
});
