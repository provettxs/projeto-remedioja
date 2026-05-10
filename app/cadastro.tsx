import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { UserService } from "../src/RemedioJa/database/databaseService";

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

    const tipoLabels: Record<string, string> = {
        IDOSO: "Idoso",
        CUIDADOR: "Cuidador",
        MEDICO: "Medico",
    };

    const handleCadastro = async () => {
        if (!nome || !email || !telefone || !senha || !tipo) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }
        if (senha !== confirmaSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        try {
            setErro("");
            await UserService.create(nome, email, senha, telefone, tipo);
            Alert.alert("Sucesso", "Conta criada com sucesso!", [
                { text: "Ir para Login", onPress: () => router.replace("/login") },
            ]);
        } catch (e: any) {
            if (e.message && e.message.includes("UNIQUE constraint")) {
                setErro("Este e-mail já está cadastrado.");
            } else {
                setErro("Erro ao criar conta. Tente novamente.");
            }
            console.error(e);
        }
    };

    const buttonBackgroundColor = tipo === "IDOSO" ? "#3eed47" : "#004080";
    const buttonTextColor = tipo === "IDOSO" ? "#000" : "#FFF";

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ title: "Criar Conta", headerShown: true }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.title}>RemédioJá</Text>
                        <Text style={styles.subtitle}>Cadastre-se gratuitamente</Text>
                    </View>

                    <View style={styles.card}>
                        {erro ? (
                            <Text style={styles.errorText} accessibilityLiveRegion="assertive">
                                {erro}
                            </Text>
                        ) : null}

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Tipo de usuário</Text>
                            <TouchableOpacity
                                style={styles.tipoSelector}
                                onPress={() => setModalTipoVisivel(true)}
                                accessibilityRole="button"
                                accessibilityLabel="Escolha seu tipo de usuário"
                            >
                                <Ionicons
                                    name="people-outline"
                                    size={22}
                                    color="#004080"
                                    style={{ marginRight: 8 }}
                                />
                                <Text style={styles.tipoSelectorText}>
                                    {tipo ? tipoLabels[tipo] : "Escolha seu tipo de usuário"}
                                </Text>
                                <Ionicons name="chevron-down" size={22} color="#004080" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Nome Completo</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: João da Silva"
                                placeholderTextColor="#999"
                                value={nome}
                                onChangeText={setNome}
                                accessibilityLabel="Nome completo"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>E-mail</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="exemplo@email.com"
                                placeholderTextColor="#999"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                                accessibilityLabel="Endereço de e-mail"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Telefone (Com DDD)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="(11) 99999-9999"
                                placeholderTextColor="#999"
                                keyboardType="phone-pad"
                                value={telefone}
                                onChangeText={setTelefone}
                                accessibilityLabel="Número de telefone com DDD"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Senha</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    secureTextEntry={!mostrarSenha}
                                    value={senha}
                                    onChangeText={setSenha}
                                    placeholderTextColor="#999"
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

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirmar Senha</Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={[
                                        styles.passwordInput,
                                        senha !== confirmaSenha && confirmaSenha !== ""
                                            ? { borderColor: "#fc1919" }
                                            : {},
                                    ]}
                                    secureTextEntry={!mostrarConfirma}
                                    value={confirmaSenha}
                                    onChangeText={setConfirmaSenha}
                                    placeholderTextColor="#999"
                                    accessibilityLabel="Confirmar senha"
                                />
                                <TouchableOpacity
                                    onPress={() => setMostrarConfirma(!mostrarConfirma)}
                                    style={styles.eyeButton}
                                    accessibilityLabel={
                                        mostrarConfirma ? "Ocultar senha" : "Mostrar senha"
                                    }
                                >
                                    <Ionicons
                                        name={mostrarConfirma ? "eye-off" : "eye"}
                                        size={28}
                                        color="#004080"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.button,
                                { backgroundColor: buttonBackgroundColor },
                            ]}
                            onPress={handleCadastro}
                            accessibilityRole="button"
                            accessibilityLabel="Finalizar cadastro"
                        >
                            <Text style={[styles.buttonText, { color: buttonTextColor }]}>
                                FINALIZAR CADASTRO
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.push("/login")}
                        style={styles.loginLink}
                    >
                        <Text style={styles.footerText}>
                            Já possui uma conta?{" "}
                            <Text style={styles.footerLink}>Faça Login.</Text>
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
                        <Text style={styles.modalTitle}>Selecione o tipo de usuário</Text>
                        <TouchableOpacity
                            style={[
                                styles.modalOption,
                                tipo === "IDOSO" && styles.modalOptionAtiva,
                            ]}
                            onPress={() => {
                                setTipo("IDOSO");
                                setModalTipoVisivel(false);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Idoso"
                        >
                            <Ionicons name="person" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>Idoso</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.modalOption,
                                tipo === "CUIDADOR" && styles.modalOptionAtiva,
                            ]}
                            onPress={() => {
                                setTipo("CUIDADOR");
                                setModalTipoVisivel(false);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Cuidador"
                        >
                            <Ionicons name="medical" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>Cuidador</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.modalOption,
                                tipo === "MEDICO" && styles.modalOptionAtiva,
                            ]}
                            onPress={() => {
                                setTipo("MEDICO");
                                setModalTipoVisivel(false);
                            }}
                            accessibilityRole="button"
                            accessibilityLabel="Medico"
                        >
                            <Ionicons name="medkit" size={24} color="#004080" />
                            <Text style={styles.modalOptionText}>Médico</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.modalCancelar}
                            onPress={() => setModalTipoVisivel(false)}
                        >
                            <Text style={styles.modalCancelarText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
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
    label: {
        fontSize: 18,
        fontWeight: "600",
        color: "#004080",
        marginBottom: 6,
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
    tipoSelectorText: {
        flex: 1,
        fontSize: 18,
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
    button: {
        paddingVertical: 18,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 10,
        minHeight: 60,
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
    modalTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#004080",
        marginBottom: 20,
    },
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
    modalOptionAtiva: {
        borderColor: "#004080",
        backgroundColor: "#E6F0FF",
    },
    modalOptionText: {
        fontSize: 20,
        marginLeft: 12,
        color: "#004080",
        fontWeight: "500",
    },
    modalCancelar: {
        marginTop: 10,
        paddingVertical: 10,
    },
    modalCancelarText: {
        fontSize: 18,
        color: "#fc1919",
        fontWeight: "600",
    },
});