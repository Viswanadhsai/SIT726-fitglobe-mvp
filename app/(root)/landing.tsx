import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/src/constants/colors';

export default function LandingScreen() {
    const insets = useSafeAreaInsets();
    const router = useRouter();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Top bar with logo + auth actions */}
                <View style={styles.navbar}>
                    <Text style={styles.logo}>FitGlobe</Text>
                    <View style={styles.navActions}>
                        <TouchableOpacity onPress={() => router.push('/login')}>
                            <Text style={styles.navLink}>Login</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.navPrimaryBtn}
                            onPress={() => router.push('/register')}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.navPrimaryText}>Register</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Hero */}
                <View style={styles.hero}>
                    <Text style={styles.heroTitle}>Hydrate Better, Build Better Habits</Text>
                    <Text style={styles.heroSubtitle}>
                        Your fitness companion to track hydration, routines and weekly progress — all in one place.
                    </Text>
                    <TouchableOpacity
                        style={styles.ctaBtn}
                        onPress={() => router.push('/login')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.ctaText}>Get Started – Login</Text>
                    </TouchableOpacity>
                </View>

                {/* Feature grid */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>What you can do with FitGlobe</Text>
                    <Text style={styles.sectionSubtitle}>
                        Stay hydrated, build simple routines and understand your progress with clean insights.
                    </Text>

                    <View style={styles.featuresGrid}>
                        <View style={styles.featureCard}>
                            <View style={[styles.featureIcon, { backgroundColor: Colors.iconBgBlue }]}>
                                <MaterialCommunityIcons name="cup-water" size={26} color={Colors.secondary} />
                            </View>
                            <Text style={styles.featureTitle}>Track Your Water Intake</Text>
                            <Text style={styles.featureText}>
                                Set a daily hydration goal and log your intake with quick‑add actions.
                            </Text>
                        </View>

                        <View style={styles.featureCard}>
                            <View style={[styles.featureIcon, { backgroundColor: Colors.iconBgGreen }]}>
                                <MaterialCommunityIcons name="calendar-check" size={26} color={Colors.primary} />
                            </View>
                            <Text style={styles.featureTitle}>Build Simple Routines</Text>
                            <Text style={styles.featureText}>
                                Create and manage daily habits like stretching, reading and sleep.
                            </Text>
                        </View>

                        <View style={styles.featureCard}>
                            <View style={[styles.featureIcon, { backgroundColor: Colors.surfaceElevated }]}>
                                <MaterialCommunityIcons name="chart-line" size={26} color={Colors.secondary} />
                            </View>
                            <Text style={styles.featureTitle}>Weekly Analytics</Text>
                            <Text style={styles.featureText}>
                                View weekly water intake, routine completion and overall improvement.
                            </Text>
                        </View>

                        <View style={styles.featureCard}>
                            <View style={[styles.featureIcon, { backgroundColor: Colors.surfaceElevated }]}>
                                <MaterialCommunityIcons name="fire" size={26} color={Colors.yellow} />
                            </View>
                            <Text style={styles.featureTitle}>Stay Consistent</Text>
                            <Text style={styles.featureText}>
                                Keep your streaks alive and stay motivated with progress and insights.
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Bottom CTA */}
                <View style={styles.bottomSection}>
                    <Text style={styles.bottomTitle}>Ready to start?</Text>
                    <Text style={styles.bottomSubtitle}>
                        Login or create an account to access your hydration tracker, routines and analytics.
                    </Text>
                    <View style={styles.bottomActions}>
                        <TouchableOpacity
                            style={styles.bottomSecondaryBtn}
                            onPress={() => router.push('/login')}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.bottomSecondaryText}>Login</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.bottomPrimaryBtn}
                            onPress={() => router.push('/register')}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.bottomPrimaryText}>Register</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.footerText}>© 2026 FitGlobe – Your Fitness Companion</Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },

    navbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    logo: {
        fontSize: 22,
        fontWeight: '900',
        color: Colors.yellow,
        borderWidth: 1,
        borderColor: Colors.yellow,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 2,
        overflow: 'hidden',
    },
    navActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    navLink: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
    navPrimaryBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    navPrimaryText: { fontSize: 14, fontWeight: '700', color: Colors.background },

    hero: {
        marginTop: 24,
        marginBottom: 32,
        padding: 20,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    heroTitle: { fontSize: 26, fontWeight: '900', color: Colors.textPrimary, marginBottom: 8 },
    heroSubtitle: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
    ctaBtn: {
        marginTop: 18,
        backgroundColor: Colors.secondary,
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
    },
    ctaText: { fontSize: 15, fontWeight: '800', color: Colors.background },

    section: { marginBottom: 28 },
    sectionTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginBottom: 6 },
    sectionSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },

    featuresGrid: { gap: 12 },
    featureCard: {
        backgroundColor: Colors.surface,
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    featureIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    featureTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
    featureText: { fontSize: 12, color: Colors.textSecondary, lineHeight: 18 },

    bottomSection: {
        marginTop: 8,
        padding: 18,
        borderRadius: 18,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    bottomTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
    bottomSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 14 },
    bottomActions: { flexDirection: 'row', gap: 10 },
    bottomSecondaryBtn: {
        flex: 1,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.textSecondary,
        paddingVertical: 10,
        alignItems: 'center',
    },
    bottomSecondaryText: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
    bottomPrimaryBtn: {
        flex: 1,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        paddingVertical: 10,
        alignItems: 'center',
    },
    bottomPrimaryText: { fontSize: 14, fontWeight: '700', color: Colors.background },

    footerText: {
        marginTop: 16,
        fontSize: 11,
        color: Colors.textMuted,
        textAlign: 'center',
    },
});
