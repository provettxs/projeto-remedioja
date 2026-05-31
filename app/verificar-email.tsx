import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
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
import { EmailService, UserService } from "../src/RemedioJa/database/databaseService";

export default function VerificarEmailScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { email } = useLocalSearchParams<{ email: string }>();
    const [codigo, setCodigo] = useState("");
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    const handleVerificar = async () => {
        if (!codigo.trim()) {
            setErro(t("verificarEmail.alertas.codigoObrigatorio"));
            return;
        }
        try {
            setCarregando(true);
            const valido = await UserService.verificarCodigo(email, codigo.trim());
            if (valido) {
                Alert.alert(t("common.sucesso"), t("verificarEmail.alertas.sucesso"), [
                    { text: t("common.ok"), onPress: () => router.replace("/login") },
                ]);
            } else {
                setErro(t("verificarEmail.alertas.codigoInvalido"));
            }
        } catch (e) {
            setErro(t("verificarEmail.alertas.erroVerificar"));
        } finally {
            setCarregando(false);
        }
    };

    const handleReenviar = async () => {
        try {
            setCarregando(true);
            const novoCodigo = await UserService.criarCodigoVerificacao(email);
            await EmailService.enviarCodigoVerificacao(email, novoCodigo);
            Alert.alert(t("common.sucesso"), t("verificarEmail.alertas.reenviado"));
        } catch (e) {
            Alert.alert(t("common.erro"), t("verificarEmail.alertas.erroReenviar"));
        } finally {
            setCarregando(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ title: t("verificarEmail.titulo"), headerShown: true }} />
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Ionicons name="mail-unread-outline" size={64} color="#004080" />
                        <Text style={styles.title}>{t("verificarEmail.titulo")}</Text>
                        <Text style={styles.subtitle}>
                            {t("verificarEmail.subtitulo", { email })}
                        </Text>
                        <Text style={styles.hint}>
                            {t("verificarEmail.dica")}
                        </Text>
                    </View>

                    <View style={styles.card}>
                        {erro ? <Text style={styles.errorText}>{erro}</Text> : null}
                        <TextInput
                            style={styles.input}
                            placeholder={t("verificarEmail.placeholders.codigo")}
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
                                <Text style={styles.buttonText}>{t("verificarEmail.botaoVerificar")}</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={handleReenviar} disabled={carregando} style={styles.reenviar}>
                        <Text style={styles.reenviarText}>
                            {t("verificarEmail.naoRecebeu")} <Text style={styles.reenviarLink}>{t("verificarEmail.reenviarCodigo")}</Text>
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