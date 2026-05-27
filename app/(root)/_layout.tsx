// app/(root)/_layout.tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="landing" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="create-routine" />
            <Stack.Screen name="notifications" />
        </Stack>
    );
}