import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UserService } from "../src/RemedioJa/database/databaseService";

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Atenção", "Por favor, preencha todos os campos.");
            return;
        }

        try {
            const usuario = await UserService.login(email, password);
            if (usuario) {
                await AsyncStorage.setItem("@usuario_logado", JSON.stringify(usuario));

                if (usuario.tipo === "CUIDADOR") {
                    router.replace("/TelaCuidador");
                } else if (usuario.tipo === "MEDICO") {
                    router.replace("/TelaMedico");
                } else {
                    router.replace("/tabs/TelaIdoso");
                }
            } else {
                Alert.alert("Erro", "E-mail ou senha incorretos.");
            }
        } catch (e) {
            Alert.alert("Erro", "Falha na autenticação.");
            console.error(e);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen
                options={{
                    title: "Entrar",
                    headerShown: false,
                }}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.content}
            >
                <View style={styles.headerSection}>
                    <Text style={styles.title}>RemédioJá</Text>
                    <Text style={styles.subtitle}>
                        Acesse sua conta para ver seus lembretes.
                    </Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>E-mail</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="seu@email.com"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            accessibilityLabel="Endereço de e-mail"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Senha</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={styles.passwordInput}
                                secureTextEntry={!mostrarSenha}
                                placeholder="••••••••"
                                placeholderTextColor="#999"
                                value={password}
                                onChangeText={setPassword}
                                accessibilityLabel="Senha"
                            />
                            <TouchableOpacity
                                onPress={() => setMostrarSenha(!mostrarSenha)}
                                style={styles.eyeButton}
                                accessibilityLabel={
                                    mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                                }
                            >
                                <Ionicons
                                    name={mostrarSenha ? "eye-off" : "eye"}
                                    size={28}
                                    color="#004080"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        accessibilityRole="button"
                        accessibilityLabel="Entrar no aplicativo"
                    >
                        <Text style={styles.loginButtonText}>ENTRAR NO APP</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    onPress={() => router.push("/cadastro")}
                    style={styles.cadastroLink}
                >
                    <Text style={styles.footerText}>
                        Não tem uma conta?{" "}
                        <Text style={styles.footerLink}>Cadastre-se</Text>
                    </Text>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#dadde0" },
    content: { flex: 1, padding: 24, justifyContent: "center" },
    headerSection: { marginBottom: 32, alignItems: "center" },
    title: { fontSize: 34, fontWeight: "bold", color: "#004080" },
    subtitle: { fontSize: 20, color: "#333", marginTop: 6 },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 24,
        padding: 24,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        marginBottom: 20,
    },
    inputGroup: { marginBottom: 24 },
    label: {
        fontSize: 18,
        fontWeight: "600",
        color: "#004080",
        marginBottom: 8,
    },
    input: {
        borderWidth: 2,
        borderColor: "#ccc",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 18,
        backgroundColor: "#FAFBFC",
        color: "#222",
    },
    passwordContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#ccc",
        borderRadius: 14,
        backgroundColor: "#FAFBFC",
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 18,
        color: "#222",
        borderWidth: 0,
    },
    eyeButton: {
        padding: 10,
        minWidth: 44,
        minHeight: 44,
        justifyContent: "center",
        alignItems: "center",
    },
    loginButton: {
        backgroundColor: "#004080",
        paddingVertical: 18,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 10,
        minHeight: 60,
    },
    loginButtonText: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
    cadastroLink: { minHeight: 44, justifyContent: "center" },
    footerText: { textAlign: "center", color: "#333", fontSize: 18, marginTop: 20 },
    footerLink: { color: "#004080", fontWeight: "bold", fontSize: 18 },
});