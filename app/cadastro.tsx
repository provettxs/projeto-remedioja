import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { EmailService, UserService } from "../src/RemedioJa/database/databaseService";

export default function RegisterScreen() {
    const router = useRouter();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [telefone, setTelefone] = useState("");
    const [tipo, setTipo] = useState<"IDOSO" | "CUIDADOR" | "MEDICO" | null>(null);
    const [senha, setSenha] = useState("");
    const [confirmaSenha, setConfirmaSenha] = useState("");
    const [erro, setErro] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirma, setMostrarConfirma] = useState(false);
    const [modalTipoVisivel, setModalTipoVisivel] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const { t } = useTranslation();

    const tipoLabels: Record<string, string> = {
        IDOSO: t("cadastro.tipo.idoso"),
        CUIDADOR: t("cadastro.tipo.cuidador"),
        MEDICO: t("cadastro.tipo.medico"),
    };

    const validarSenha = (senha: string): string | null => {
        if (senha.length < 8) return t("cadastro.alertas.senhaMinimo");
        if (!/[A-Z]/.test(senha)) return t("cadastro.alertas.senhaMaiuscula");
        if (!/[a-z]/.test(senha)) return t("cadastro.alertas.senhaMinuscula");
        if (!/[0-9]/.test(senha)) return t("cadastro.alertas.senhaNumero");
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(senha)) return t("cadastro.alertas.senhaEspecial");
        return null;
    };

    const handleCadastro = async () => {
        if (!nome || !email || !telefone || !senha || !tipo) {
            setErro(t("cadastro.alertas.camposObrigatorios"));
            return;
        }
        if (senha !== confirmaSenha) {
            setErro(t("cadastro.alertas.senhasNaoCoincidem"));
            return;
        }

        const erroSenha = validarSenha(senha);
        if (erroSenha) {
            setErro(erroSenha);
            return;
        }

        try {
            setCarregando(true);
            setErro("");
            await UserService.create(nome, email, senha, telefone, tipo);

            // Gera código e envia e-mail
            const codigo = await UserService.criarCodigoVerificacao(email);
            await EmailService.enviarCodigoVerificacao(email, codigo);

            router.replace(`/verificar-email?email=${encodeURIComponent(email)}`);
        } catch (e: any) {
            if (e.message && e.message.includes("UNIQUE constraint")) {
                setErro(t("cadastro.alertas.emailCadastrado"));
            } else {
                setErro(t("cadastro.alertas.erroCriarConta"));
            }
        } finally {
            setCarregando(false);
        }
    };

    const buttonBackgroundColor = tipo === "IDOSO" ? "#3eed47" : "#004080";
    const buttonTextColor = tipo === "IDOSO" ? "#000" : "#FFF";

    return (
        <SafeAreaProvider style={styles.container}>
            <Stack.Screen options={{ title: t("cadastro.titulo"), headerShown: true }} />

            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{t("cadastro.tituloApp")}</Text>
                        <Text style={styles.subtitle}>{t("cadastro.descricao")}</Text>
                    </View>

                    <View style={styles.card}>
                        {erro ? (
                            <Text style={styles.errorText} accessibilityLiveRegion="assertive">
                                {erro}
                            </Text>
                        ) : null}

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.tipoUsuario")}</Text>
                            <TouchableOpacity
                                style={styles.tipoSelector}
                                onPress={() => setModalTipoVisivel(true)}
                                accessibilityRole="button"
                                accessibilityLabel={t("cadastro.acessibilidade.tipoUsuario")}
                            >
                                <Ionicons name="people-outline" size={22} color="#004080" style={{ marginRight: 8 }} />
                                <Text style={styles.tipoSelectorText}>
                                    {tipo ? tipoLabels[tipo] : t("cadastro.tipoPlaceholder")}
                                </Text>
                                <Ionicons name="chevron-down" size={22} color="#004080" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.labels.nome")}</Text>
                            <TextInput
                                style={styles.input}
                                placeholder={t("cadastro.placeholders.nome")}
                                placeholderTextColor="#999"
                                value={nome}
                                onChangeText={setNome}
                                accessibilityLabel={t("cadastro.acessibilidade.nome")}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.labels.email")}</Text>
                            <TextInput
                                style={styles.input}
                                placeholder={t("cadastro.placeholders.email")}
                                placeholderTextColor="#999"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                                accessibilityLabel={t("cadastro.acessibilidade.email")}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.labels.telefone")}</Text>
                            <TextInput
                                style={styles.input}
                                placeholder={t("cadastro.placeholders.telefone")}
                                placeholderTextColor="#999"
                                keyboardType="phone-pad"
                                value={telefone}
                                onChangeText={setTelefone}
                                accessibilityLabel={t("cadastro.acessibilidade.telefone")}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.labels.senha")}</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    secureTextEntry={!mostrarSenha}
                                    value={senha}
                                    onChangeText={setSenha}
                                    placeholder={t("cadastro.placeholders.senha")}
                                    placeholderTextColor="#999"
                                    accessibilityLabel={t("cadastro.acessibilidade.senha")}
                                />
                                <TouchableOpacity
                                    onPress={() => setMostrarSenha(!mostrarSenha)}
                                    style={styles.eyeButton}
                                    accessibilityLabel={mostrarSenha ? t("cadastro.acessibilidade.ocultarSenha") : t("cadastro.acessibilidade.mostrarSenha")}
                                >
                                    <Ionicons name={mostrarSenha ? "eye-off" : "eye"} size={28} color="#004080" />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.passwordHint}>
                                {t("cadastro.passwordHint")}
                            </Text>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>{t("cadastro.labels.confirmarSenha")}</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={{
                                        ...styles.passwordInput,
                                        ...(senha !== confirmaSenha && confirmaSenha !== "" ? { borderColor: "#fc1919" } : {}),
                                    }}
                                    secureTextEntry={!mostrarConfirma}
                                    value={confirmaSenha}
                                    onChangeText={setConfirmaSenha}
                                    placeholder={t("cadastro.placeholders.confirmarSenha")}
                                    placeholderTextColor="#999"
                                    accessibilityLabel={t("cadastro.acessibilidade.confirmarSenha")}
                                />
                                <TouchableOpacity
                                    onPress={() => setMostrarConfirma(!mostrarConfirma)}
                                    style={styles.eyeButton}
                                    accessibilityLabel={mostrarConfirma ? t("cadastro.acessibilidade.ocultarSenha") : t("cadastro.acessibilidade.mostrarSenha")}
                                >
                                    <Ionicons name={mostrarConfirma ? "eye-off" : "eye"} size={28} color="#004080" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: buttonBackgroundColor }, carregando && { opacity: 0.7 }]}
                            onPress={handleCadastro}
                            disabled={carregando}
                            accessibilityRole="button"
                            accessibilityLabel={t("cadastro.acessibilidade.finalizarCadastro")}
                        >
                            {carregando ? (
                                <ActivityIndicator color={buttonTextColor} />
                            ) : (
                                <Text style={[styles.buttonText, { color: buttonTextColor }]}>{t("cadastro.botaoFinalizar")}</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={() => router.push("/login")} style={styles.loginLink}>
                        <Text style={styles.footerText}>
                            {t("cadastro.footerPergunta")} <Text style={styles.footerLink}>{t("cadastro.footerLink")}</Text>
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>

            <Modal
                visible={modalTipoVisivel}
                transparent
                animationType="fade"
                onRequestClose={() => setModalTipoVisivel(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>{t("cadastro.modalTitulo")}</Text>
                        <TouchableOpacity
                            style={[styles.modalOption, tipo === "IDOSO" && styles.modalOptionAtiva]}
                            onPress={() => { setTipo("IDOSO"); setModalTipoVisivel(false); }}
                            accessibilityRole="button"
                            accessibilityLabel={t("cadastro.tipo.idoso")}
                        >
                            <Ionicons name="person" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>{t("cadastro.tipo.idoso")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalOption, tipo === "CUIDADOR" && styles.modalOptionAtiva]}
                            onPress={() => { setTipo("CUIDADOR"); setModalTipoVisivel(false); }}
                            accessibilityRole="button"
                            accessibilityLabel={t("cadastro.tipo.cuidador")}
                        >
                            <Ionicons name="medical" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>{t("cadastro.tipo.cuidador")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalOption, tipo === "MEDICO" && styles.modalOptionAtiva]}
                            onPress={() => { setTipo("MEDICO"); setModalTipoVisivel(false); }}
                            accessibilityRole="button"
                            accessibilityLabel={t("cadastro.tipo.medico")}
                        >
                            <Ionicons name="medkit" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>{t("cadastro.tipo.medico")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.modalCancelar} onPress={() => setModalTipoVisivel(false)}>
                            <Text style={styles.modalCancelarText}>{t("common.cancelar")}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#dadde0" },
    content: { padding: 20 },
    header: { marginBottom: 20, alignItems: "center" },
    title: { fontSize: 32, fontWeight: "bold", color: "#004080" },
    subtitle: { fontSize: 20, color: "#333", marginTop: 4 },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 24,
        padding: 24,
        elevation: 4,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    inputGroup: { marginBottom: 20 },
    label: { fontSize: 18, fontWeight: "600", color: "#004080", marginBottom: 6 },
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
    tipoSelector: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#ccc",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#FAFBFC",
    },
    tipoSelectorText: { flex: 1, fontSize: 18, color: "#222" },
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
    passwordHint: {
        fontSize: 13,
        color: "#666",
        marginTop: 6,
        marginLeft: 4,
    },
    button: {
        paddingVertical: 18,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 10,
        minHeight: 60,
        justifyContent: "center",
    },
    buttonText: { fontSize: 22, fontWeight: "bold" },
    errorText: {
        color: "#fc1919",
        textAlign: "center",
        marginBottom: 16,
        fontWeight: "bold",
        fontSize: 18,
        backgroundColor: "#FFE5E5",
        paddingVertical: 10,
        borderRadius: 10,
        overflow: "hidden",
    },
    loginLink: { minHeight: 44, justifyContent: "center", marginTop: 20 },
    footerText: { textAlign: "center", color: "#333", fontSize: 18 },
    footerLink: { color: "#004080", fontWeight: "bold", fontSize: 18 },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalCard: {
        width: "85%",
        backgroundColor: "#FFF",
        borderRadius: 20,
        padding: 24,
        alignItems: "center",
    },
    modalTitle: { fontSize: 22, fontWeight: "bold", color: "#004080", marginBottom: 20 },
    modalOption: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: "#ccc",
    },
    modalOptionAtiva: { borderColor: "#004080", backgroundColor: "#E6F0FF" },
    modalOptionText: { fontSize: 20, marginLeft: 12, color: "#004080", fontWeight: "500" },
    modalCancelar: { marginTop: 10, paddingVertical: 10 },
    modalCancelarText: { fontSize: 18, color: "#fc1919", fontWeight: "600" },
});