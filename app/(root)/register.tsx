import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/src/constants/colors';

export default function Register() {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password.trim()) {
            Alert.alert('Missing fields', 'Please fill in all fields.');
            return;
        }

        const user = { name: name.trim(), email: email.trim(), password };
        await AsyncStorage.setItem('fitglobe_user', JSON.stringify(user));
        Alert.alert('Success', 'Registration saved. You can now log in.');
        router.back();
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <View style={styles.header}>
                        <View style={styles.iconWrap}>
                            <MaterialCommunityIcons name="account-plus" size={28} color={Colors.secondary} />
                        </View>
                        <Text style={styles.title}>Register</Text>
                        <Text style={styles.subtitle}>Create your FitGlobe account</Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputWrap}>
                            <Text style={styles.label}>Name</Text>
                            <TextInput
                                value={name}
                                onChangeText={setName}
                                placeholder="Enter your name"
                                placeholderTextColor={Colors.textMuted}
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputWrap}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor={Colors.textMuted}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                style={styles.input}
                            />
                        </View>

                        <View style={styles.inputWrap}>
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Create a password"
                                placeholderTextColor={Colors.textMuted}
                                secureTextEntry
                                style={styles.input}
                            />
                        </View>

                        <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister} activeOpacity={0.85}>
                            <Text style={styles.primaryText}>Register</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.8}>
                            <Text style={styles.linkText}>Back to landing</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 16 },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 20,
    },
    header: { alignItems: 'center', marginBottom: 18 },
    iconWrap: {
        width: 54,
        height: 54,
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surfaceElevated,
        marginBottom: 10,
    },
    title: { fontSize: 28, fontWeight: '900', color: Colors.textPrimary },
    subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
    form: { gap: 14 },
    inputWrap: { gap: 6 },
    label: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
    input: {
        backgroundColor: Colors.background,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: Colors.textPrimary,
    },
    primaryBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 14,
        paddingVertical: 13,
        alignItems: 'center',
        marginTop: 8,
    },
    primaryText: { color: Colors.background, fontSize: 15, fontWeight: '800' },
    linkText: { textAlign: 'center', color: Colors.textSecondary, fontWeight: '700', marginTop: 6 },
});