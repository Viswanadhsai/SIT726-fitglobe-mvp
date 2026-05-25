import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';

const SETTINGS_ITEMS = [
  { icon: 'account-outline', label: 'Personal Information', color: Colors.secondary },
  { icon: 'bell-outline', label: 'Notifications & Reminders', color: Colors.primary },
  { icon: 'target', label: 'Goals', color: Colors.yellow },
  { icon: 'shield-lock-outline', label: 'Privacy & Security', color: Colors.purple },
  { icon: 'help-circle-outline', label: 'Help & Support', color: Colors.secondary },
  { icon: 'information-outline', label: 'About FitGlobe', color: Colors.primary },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    profile,
    updateProfile,
    hydrationStreak,
    routines,
    todayWaterTotal,
    hydrationGoal,
  } = useApp();

  // Safety check
  if (!profile) {
    return null;
  }

  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);

  const [editName, setEditName] = useState(profile?.name || '');
  const [editEmail, setEditEmail] = useState(profile?.email || '');

  const totalWorkouts = routines.filter((r) => r.completed).length;

  const goalProgress =
    hydrationGoal > 0
      ? Math.round((todayWaterTotal / hydrationGoal) * 100)
      : 0;

  const handleSaveName = () => {
    if (editName.trim()) {
      updateProfile({ name: editName.trim() });
      setEditingName(false);
    }
  };

  const handleSaveEmail = () => {
    if (editEmail.trim()) {
      updateProfile({ email: editEmail.trim() });
      setEditingEmail(false);
    }
  };

  const handleSettingPress = (label: string) => {
    if (label === 'Notifications & Reminders') {
      router.push('/notifications');
    } else if (label === 'Personal Information') {
      setEditingName(true);
    } else if (label === 'Goals') {
      Alert.alert('Goals', 'Goal customization coming soon!');
    }
  };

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
            <Text style={styles.logoSubtext}>
              {' '}
              – Your Fitness Companion
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/notifications')}
          >
            <MaterialCommunityIcons
              name="bell-outline"
              size={28}
              color={Colors.textPrimary}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.screenTitle}>Profile</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <MaterialCommunityIcons
              name="account-circle"
              size={72}
              color={Colors.primary}
            />
          </View>

          <View style={styles.userInfo}>
            {editingName ? (
              <View style={styles.editRow}>
                <TextInput
                  style={styles.editInput}
                  value={editName}
                  onChangeText={setEditName}
                  autoFocus
                  onSubmitEditing={handleSaveName}
                />

                <TouchableOpacity onPress={handleSaveName}>
                  <MaterialCommunityIcons
                    name="check"
                    size={24}
                    color={Colors.primary}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditName(profile?.name || '');
                  setEditingName(true);
                }}
              >
                <Text style={styles.userName}>
                  {profile?.name || 'User'}
                </Text>
              </TouchableOpacity>
            )}

            {editingEmail ? (
              <View style={styles.editRow}>
                <TextInput
                  style={styles.editInput}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  autoFocus
                  keyboardType="email-address"
                  onSubmitEditing={handleSaveEmail}
                />

                <TouchableOpacity onPress={handleSaveEmail}>
                  <MaterialCommunityIcons
                    name="check"
                    size={24}
                    color={Colors.primary}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditEmail(profile?.email || '');
                  setEditingEmail(true);
                }}
              >
                <Text style={styles.userEmail}>
                  {profile?.email || 'user@fitglobe.com'}
                </Text>
              </TouchableOpacity>
            )}

            <Text style={styles.joinDate}>
              Member since{' '}
              {profile?.joinDate
                ? new Date(profile.joinDate).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })
                : 'Recently'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons
              name="fire"
              size={22}
              color={Colors.yellow}
            />
            <Text style={styles.statValue}>{hydrationStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons
              name="dumbbell"
              size={22}
              color={Colors.primary}
            />
            <Text style={styles.statValue}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons
              name="water"
              size={22}
              color={Colors.secondary}
            />
            <Text style={styles.statValue}>
              {(todayWaterTotal / 1000).toFixed(1)}L
            </Text>
            <Text style={styles.statLabel}>Water Today</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons
              name="target"
              size={22}
              color={Colors.primary}
            />
            <Text style={styles.statValue}>{goalProgress}%</Text>
            <Text style={styles.statLabel}>Goal Progress</Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          {SETTINGS_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.settingItem,
                i === SETTINGS_ITEMS.length - 1 && {
                  borderBottomWidth: 0,
                },
              ]}
              onPress={() => handleSettingPress(item.label)}
            >
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: item.color + '20' },
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={22}
                  color={item.color}
                />
              </View>

              <Text style={styles.settingLabel}>{item.label}</Text>

              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn}>
          <MaterialCommunityIcons
            name="logout"
            size={20}
            color={Colors.error}
          />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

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

  logoSubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginLeft: 4,
  },

  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 16,
  },

  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  avatarContainer: {
    marginBottom: 12,
  },

  userInfo: {
    alignItems: 'center',
  },

  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },

  userEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  joinDate: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
  },

  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  editInput: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: Colors.textPrimary,
    fontSize: 16,
    minWidth: 180,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },

  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.textPrimary,
    marginTop: 4,
  },

  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },

  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  settingLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.error + '40',
  },

  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.error,
  },
});