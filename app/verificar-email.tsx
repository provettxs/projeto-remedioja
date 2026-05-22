import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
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
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { UserService, EmailService } from "../src/RemedioJa/database/databaseService";

export default function VerificarEmailScreen() {
    const router = useRouter();
    const { email } = useLocalSearchParams<{ email: string }>();
    const [codigo, setCodigo] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    const handleVerificar = async () => {
        if (!codigo.trim()) {
            setErro("Digite o código de verificação.");
            return;
        }
        try {
            setCarregando(true);
            const valido = await UserService.verificarCodigo(email, codigo.trim());
            if (valido) {
                Alert.alert("Sucesso", "E-mail verificado! Faca login para continuar.", [
                    { text: "OK", onPress: () => router.replace("/login") },
                ]);
            } else {
                setErro("Código inválido ou expirado.");
            }
        } catch (e) {
            setErro("Erro ao verificar código.");
        } finally {
            setCarregando(false);
        }
    };

    const handleReenviar = async () => {
        try {
            setCarregando(true);
            const novoCodigo = await UserService.criarCodigoVerificacao(email);
            await EmailService.enviarCodigoVerificacao(email, novoCodigo);
            Alert.alert("Enviado", "Um novo código foi enviado para seu e-mail.");
        } catch (e) {
            Alert.alert("Erro", "Falha ao reenviar código.");
        } finally {
            setCarregando(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ title: "Verificar E-mail", headerShown: true }} />
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Ionicons name="mail-unread-outline" size={64} color="#004080" />
                        <Text style={styles.title}>Verificação de E-mail</Text>
                        <Text style={styles.subtitle}>
                            Enviamos um código de 6 dígitos para{"\n"}{email}
                        </Text>
                        <Text style={styles.hint}>
                            Verifique sua caixa de entrada, spam e lixeira.
                        </Text>
                    </View>

                    <View style={styles.card}>
                        {erro ? <Text style={styles.errorText}>{erro}</Text> : null}
                        <TextInput
                            style={styles.input}
                            placeholder="Digite o código"
                            placeholderTextColor="#999"
                            keyboardType="number-pad"
                            maxLength={6}
                            value={codigo}
                            onChangeText={(text) => {
                                setCodigo(text.replace(/[^0-9]/g, ""));
                                setErro("");
                            }}
                        />
                        <TouchableOpacity
                            style={[styles.button, carregando && { opacity: 0.7 }]}
                            onPress={handleVerificar}
                            disabled={carregando}
                        >
                            {carregando ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.buttonText}>VERIFICAR CÓDIGO</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={handleReenviar} disabled={carregando} style={styles.reenviar}>
                        <Text style={styles.reenviarText}>
                            Não recebeu? <Text style={styles.reenviarLink}>Reenviar código</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#dadde0" },
    content: { flex: 1, padding: 24, justifyContent: "center" },
    header: { alignItems: "center", marginBottom: 30 },
    title: { fontSize: 28, fontWeight: "bold", color: "#004080", marginTop: 16 },
    subtitle: { fontSize: 16, color: "#333", textAlign: "center", marginTop: 8 },
    hint: { fontSize: 14, color: "#666", marginTop: 12, textAlign: "center" },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 24,
        padding: 24,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    input: {
        borderWidth: 2,
        borderColor: "#004080",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 24,
        textAlign: "center",
        letterSpacing: 8,
        color: "#004080",
        marginBottom: 20,
    },
    errorText: {
        color: "#fc1919",
        textAlign: "center",
        marginBottom: 12,
        fontWeight: "bold",
        fontSize: 16,
    },
    button: {
        backgroundColor: "#004080",
        paddingVertical: 18,
        borderRadius: 14,
        alignItems: "center",
        minHeight: 60,
        justifyContent: "center",
    },
    buttonText: { color: "#FFF", fontSize: 20, fontWeight: "bold" },
    reenviar: { marginTop: 20, alignItems: "center" },
    reenviarText: { fontSize: 16, color: "#333" },
    reenviarLink: { color: "#004080", fontWeight: "bold" },
});