import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';

export default function AboutScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();

    return (
        <ScrollView contentContainerStyle={[styles.container, { paddingTop: insets.top + 16 }]}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
                <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textPrimary} />
                <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <View style={styles.card}>
                <MaterialCommunityIcons name="information-outline" size={52} color={Colors.primary} />
                <Text style={styles.title}>About FitGlobe</Text>
                <Text style={styles.text}>
                    A group of Deakin University students named Phoenix Group developed the app. Viswanadh Sai, the CEO, led the vision and execution of the project, while Elicia Lanham, Unit Chair for Entrepreneurship, guided and motivated the team to build this application. FitGlobe was created to help users track hydration, manage routines, schedule reminders, and monitor progress.
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: Colors.background,
        paddingHorizontal: 20,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        marginBottom: 18,
        gap: 6,
    },
    backText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: Colors.textPrimary,
        marginTop: 14,
        marginBottom: 10,
        textAlign: 'center',
    },
    text: {
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
    },
});