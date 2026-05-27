import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';
import { useApp } from '@/src/context/AppContext';

const ICONS = [
    { name: 'run', color: '#39FF14', label: 'Exercise' },
    { name: 'meditation', color: '#9333EA', label: 'Meditation' },
    { name: 'book-open-variant', color: '#3B82F6', label: 'Reading' },
    { name: 'moon-waning-crescent', color: '#6D28D9', label: 'Sleep' },
    { name: 'cup-water', color: '#00BFFF', label: 'Water' },
    { name: 'food-apple', color: '#EF4444', label: 'Nutrition' },
    { name: 'walk', color: '#10B981', label: 'Walking' },
    { name: 'music', color: '#F59E0B', label: 'Music' },
];

export default function CreateRoutineScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const { addRoutine } = useApp();

    const [name, setName] = useState('');
    const [time, setTime] = useState('');
    const [duration, setDuration] = useState('');
    const [description, setDescription] = useState('');
    const [selectedIcon, setSelectedIcon] = useState(0);

    const handleCreate = async () => {
        if (!name.trim()) {
            Alert.alert('Required', 'Please enter a routine name.');
            return;
        }

        if (!time.trim()) {
            Alert.alert('Required', 'Please enter a time (e.g., 7:00 AM).');
            return;
        }

        await addRoutine({
            name: name.trim(),
            icon: ICONS[selectedIcon].name,
            iconBg: ICONS[selectedIcon].color,
            time: time.trim(),
            duration: duration.trim(),
            description: description.trim() || `Stay consistent with ${name.trim()}.`,
            active: true,
        });

        router.replace('/(tabs)/routine');
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <TouchableOpacity testID="create-routine-close" onPress={() => router.back()}>
                            <MaterialCommunityIcons name="close" size={28} color={Colors.textPrimary} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Create Routine</Text>
                        <View style={{ width: 28 }} />
                    </View>

                    <Text style={styles.label}>Choose Icon</Text>
                    <View style={styles.iconGrid} testID="create-routine-icons">
                        {ICONS.map((icon, i) => (
                            <TouchableOpacity
                                key={i}
                                style={[
                                    styles.iconOption,
                                    selectedIcon === i && { borderColor: icon.color, borderWidth: 2 },
                                ]}
                                onPress={() => setSelectedIcon(i)}
                                testID={`create-routine-icon-${i}`}
                            >
                                <View style={[styles.iconCircle, { backgroundColor: icon.color + '25' }]}>
                                    <MaterialCommunityIcons name={icon.name as any} size={28} color={icon.color} />
                                </View>
                                <Text style={styles.iconLabel}>{icon.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.label}>Routine Name *</Text>
                    <TextInput
                        testID="create-routine-name"
                        style={styles.input}
                        placeholder="e.g., Morning Run"
                        placeholderTextColor={Colors.textMuted}
                        value={name}
                        onChangeText={setName}
                    />

                    <Text style={styles.label}>Scheduled Time *</Text>
                    <TextInput
                        testID="create-routine-time"
                        style={styles.input}
                        placeholder="e.g., 7:00 AM"
                        placeholderTextColor={Colors.textMuted}
                        value={time}
                        onChangeText={setTime}
                    />

                    <Text style={styles.label}>Duration (optional)</Text>
                    <TextInput
                        testID="create-routine-duration"
                        style={styles.input}
                        placeholder="e.g., 30 min"
                        placeholderTextColor={Colors.textMuted}
                        value={duration}
                        onChangeText={setDuration}
                    />

                    <Text style={styles.label}>Description (optional)</Text>
                    <TextInput
                        testID="create-routine-description"
                        style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                        placeholder="What's the goal of this routine?"
                        placeholderTextColor={Colors.textMuted}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />

                    <TouchableOpacity
                        style={styles.createBtn}
                        testID="create-routine-submit"
                        onPress={handleCreate}
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons name="plus" size={22} color={Colors.background} />
                        <Text style={styles.createBtnText}>Create Routine</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
    label: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary, marginBottom: 8, marginTop: 16 },
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    iconOption: { backgroundColor: Colors.surface, borderRadius: 16, padding: 12, alignItems: 'center', width: '22%', borderWidth: 1, borderColor: Colors.border },
    iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    iconLabel: { fontSize: 10, color: Colors.textSecondary, fontWeight: '600' },
    input: { backgroundColor: Colors.surface, borderRadius: 14, padding: 16, color: Colors.textPrimary, fontSize: 15, borderWidth: 1, borderColor: Colors.border },
    createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: 16, padding: 16, marginTop: 24 },
    createBtnText: { fontSize: 16, fontWeight: '800', color: Colors.background },
});