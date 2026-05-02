import { Stack } from "expo-router";

export default function TabsLayout() {
    return (
        <Stack
            screenOptions={{ headerShown: false }}
            initialRouteName="cadastro"
        >
            <Stack.Screen name="cadastro" />
            <Stack.Screen name="login" />
            <Stack.Screen name="home" />
            <Stack.Screen name="TelaIdoso" />
        </Stack>
    );
}