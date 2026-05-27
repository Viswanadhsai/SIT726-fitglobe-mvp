import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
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

type PersonalInfo = {
  name: string;
  age: string;
  weight: string;
  height: string;
  email: string;
};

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
    logout,
  } = useApp();

  const [editingName, setEditingName] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [editName, setEditName] = useState(profile?.name || '');
  const [editEmail, setEditEmail] = useState(profile?.email || '');
  const [showPersonalInfo, setShowPersonalInfo] = useState(false);
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    name: profile?.name || '',
    age: '',
    weight: '',
    height: '',
    email: profile?.email || '',
  });

  if (!profile) {
    return null;
  }

  const totalWorkouts = routines.filter((r) => r.completed).length;
  const goalProgress = hydrationGoal > 0 ? Math.round((todayWaterTotal / hydrationGoal) * 100) : 0;

  const handleSaveName = async () => {
    if (editName.trim()) {
      await updateProfile({ name: editName.trim() });
      setEditingName(false);
    }
  };

  const handleSaveEmail = async () => {
    if (editEmail.trim()) {
      await updateProfile({ email: editEmail.trim() });
      setEditingEmail(false);
    }
  };

  const handleSavePersonalInfo = async () => {
    if (!personalInfo.name.trim()) {
      Alert.alert('Required', 'Please enter a valid name.');
      return;
    }

    await updateProfile({
      name: personalInfo.name.trim(),
      email: personalInfo.email.trim() || profile.email,
    });

    setShowPersonalInfo(false);
  };

  const handleSettingPress = (label: string) => {
    if (label === 'Notifications & Reminders') {
      router.push('/reminders');
      return;
    }

    if (label === 'Personal Information') {
      setPersonalInfo({
        name: profile.name || '',
        age: '',
        weight: '',
        height: '',
        email: profile.email || '',
      });
      setShowPersonalInfo(true);
      return;
    }

    if (label === 'Goals') {
      router.push('/goals');
      return;
    }

    if (label === 'Privacy & Security') {
      router.push('/privacy');
      return;
    }

    if (label === 'Help & Support') {
      router.push('/help');
      return;
    }

    if (label === 'About FitGlobe') {
      router.push('/about');
      return;
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch {
      Alert.alert('Error', 'Logout failed. Please try again.');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
            <MaterialCommunityIcons name="menu" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>FitGlobe</Text>
            <Text style={styles.logoSubtext}> – Your Fitness Companion</Text>
          </View>

          <TouchableOpacity onPress={() => router.push('/notifications')} activeOpacity={0.8}>
            <MaterialCommunityIcons name="bell-outline" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.screenTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <MaterialCommunityIcons name="account-circle" size={72} color={Colors.primary} />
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
                  placeholder="Enter name"
                  placeholderTextColor={Colors.textMuted}
                />
                <TouchableOpacity onPress={handleSaveName} activeOpacity={0.8}>
                  <MaterialCommunityIcons name="check" size={24} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditName(profile.name || '');
                  setEditingName(true);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.userName}>{profile.name || 'User'}</Text>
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
                  placeholder="Enter email"
                  placeholderTextColor={Colors.textMuted}
                />
                <TouchableOpacity onPress={handleSaveEmail} activeOpacity={0.8}>
                  <MaterialCommunityIcons name="check" size={24} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditEmail(profile.email || '');
                  setEditingEmail(true);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.userEmail}>{profile.email || 'user@fitglobe.com'}</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.joinDate}>
              Member since{' '}
              {profile.joinDate
                ? new Date(profile.joinDate).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })
                : 'Recently'}
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="fire" size={22} color={Colors.yellow} />
            <Text style={styles.statValue}>{hydrationStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons name="dumbbell" size={22} color={Colors.primary} />
            <Text style={styles.statValue}>{totalWorkouts}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons name="water" size={22} color={Colors.secondary} />
            <Text style={styles.statValue}>{(todayWaterTotal / 1000).toFixed(1)}L</Text>
            <Text style={styles.statLabel}>Water Today</Text>
          </View>

          <View style={styles.statCard}>
            <MaterialCommunityIcons name="target" size={22} color={Colors.primary} />
            <Text style={styles.statValue}>{goalProgress}%</Text>
            <Text style={styles.statLabel}>Goal Progress</Text>
          </View>
        </View>

        <View style={styles.settingsCard}>
          {SETTINGS_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.settingItem,
                i === SETTINGS_ITEMS.length - 1 && { borderBottomWidth: 0 },
              ]}
              onPress={() => handleSettingPress(item.label)}
              activeOpacity={0.8}
            >
              <View style={[styles.settingIcon, { backgroundColor: item.color + '20' }]}>
                <MaterialCommunityIcons name={item.icon as any} size={22} color={item.color} />
              </View>

              <Text style={styles.settingLabel}>{item.label}</Text>

              <MaterialCommunityIcons name="chevron-right" size={22} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <MaterialCommunityIcons name="logout" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showPersonalInfo}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPersonalInfo(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Personal Information</Text>

            <Text style={styles.modalLabel}>Name</Text>
            <TextInput
              style={styles.modalInput}
              value={personalInfo.name}
              onChangeText={(text) => setPersonalInfo((prev) => ({ ...prev, name: text }))}
              placeholder="Enter name"
              placeholderTextColor={Colors.textMuted}
            />

            <Text style={styles.modalLabel}>Age</Text>
            <TextInput
              style={styles.modalInput}
              value={personalInfo.age}
              onChangeText={(text) => setPersonalInfo((prev) => ({ ...prev, age: text }))}
              placeholder="Enter age"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />

            <Text style={styles.modalLabel}>Weight</Text>
            <TextInput
              style={styles.modalInput}
              value={personalInfo.weight}
              onChangeText={(text) => setPersonalInfo((prev) => ({ ...prev, weight: text }))}
              placeholder="Enter weight"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />

            <Text style={styles.modalLabel}>Height</Text>
            <TextInput
              style={styles.modalInput}
              value={personalInfo.height}
              onChangeText={(text) => setPersonalInfo((prev) => ({ ...prev, height: text }))}
              placeholder="Enter height"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
            />

            <Text style={styles.modalLabel}>Email</Text>
            <TextInput
              style={styles.modalInput}
              value={personalInfo.email}
              onChangeText={(text) => setPersonalInfo((prev) => ({ ...prev, email: text }))}
              placeholder="Enter email"
              placeholderTextColor={Colors.textMuted}
              keyboardType="email-address"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowPersonalInfo(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSavePersonalInfo}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSaveText}>Save</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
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
  avatarContainer: { marginBottom: 12 },
  userInfo: { alignItems: 'center' },
  userName: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  userEmail: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  joinDate: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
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
  logoutText: { fontSize: 16, fontWeight: '700', color: Colors.error },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 10,
  },
  modalInput: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 18 },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: { color: Colors.textSecondary, fontWeight: '700' },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSaveText: { color: Colors.background, fontWeight: '800' },
});