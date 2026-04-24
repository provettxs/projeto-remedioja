import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { UserService } from "../database/databaseService";

export default function RegisterScreen() {
  const router = useRouter();

  // Estados baseados no Modelo ER (Tabela USUARIO)
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [tipo, setTipo] = useState<"IDOSO" | "CUIDADOR">("IDOSO");
  const [senha, setSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");
  const [erro, setErro] = useState("");

  const handleCadastro = async () => {
    // 1. Validações básicas (permanecem as mesmas)
    if (!nome || !email || !telefone || !senha) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }
    if (senha !== confirmaSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    try {
      const emailLimpo = email.toLowerCase().trim();
      const qrCodeGerado =
        tipo === "IDOSO" ? `QR_${emailLimpo.split("@")[0]}` : "";

      // 2. Persistência no SQLite (via Service)
      const userId = await UserService.createIdoso(
        nome,
        emailLimpo,
        senha,
        telefone,
        qrCodeGerado,
      );

      const usuarioParaSessao = {
        id: userId,
        nome,
        email: emailLimpo,
        telefone,
        tipo,
      };

      await AsyncStorage.setItem(
        `@user_${emailLimpo}`,
        JSON.stringify(usuarioParaSessao),
      );

      // 4. Feedback Visual
      setErro("");
      Alert.alert("Sucesso", "Conta criada com sucesso!", [
        { text: "Ir para Login", onPress: () => router.replace("/login") },
      ]);
    } catch (e) {
      console.error(e);
      setErro("E-mail já cadastrado ou erro ao conectar com o banco.");
    }
  };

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
            <Text style={styles.subtitle}>
              Escolha seu perfil e cadastre-se
            </Text>
          </View>

          {/* Seletor de Tipo (Conforme Diagrama de Classes: Idoso vs Cuidador) */}
          <View style={styles.tipoContainer}>
            <TouchableOpacity
              style={[styles.tipoBotao, tipo === "IDOSO" && styles.tipoAtivo]}
              onPress={() => setTipo("IDOSO")}
            >
              <Ionicons
                name="person"
                size={20}
                color={tipo === "IDOSO" ? "#FFF" : "#004080"}
              />
              <Text
                style={[
                  styles.tipoTexto,
                  tipo === "IDOSO" && styles.textoBranco,
                ]}
              >
                Sou Idoso
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tipoBotao,
                tipo === "CUIDADOR" && styles.tipoAtivo,
              ]}
              onPress={() => setTipo("CUIDADOR")}
            >
              <Ionicons
                name="medical"
                size={20}
                color={tipo === "CUIDADOR" ? "#FFF" : "#004080"}
              />
              <Text
                style={[
                  styles.tipoTexto,
                  tipo === "CUIDADOR" && styles.textoBranco,
                ]}
              >
                Sou Cuidador
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome Completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: João da Silva"
                value={nome}
                onChangeText={setNome}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                placeholder="exemplo@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Telefone (Com DDD)</Text>
              <TextInput
                style={styles.input}
                placeholder="(11) 99999-9999"
                keyboardType="phone-pad"
                value={telefone}
                onChangeText={setTelefone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Senha</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                value={senha}
                onChangeText={setSenha}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmar Senha</Text>
              <TextInput
                style={[
                  styles.input,
                  senha !== confirmaSenha && confirmaSenha !== ""
                    ? { borderColor: "#fc1919" }
                    : {},
                ]}
                secureTextEntry
                value={confirmaSenha}
                onChangeText={setConfirmaSenha}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor: tipo === "CUIDADOR" ? "#004080" : "#3eed47",
                },
              ]}
              onPress={handleCadastro}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: tipo === "CUIDADOR" ? "#FFF" : "#000" },
                ]}
              >
                FINALIZAR CADASTRO
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  content: { padding: 20 },
  header: { marginBottom: 20, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#004080" },
  subtitle: { fontSize: 16, color: "#666" },
  tipoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  tipoBotao: {
    flex: 0.48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#004080",
  },

  inputGroup: { marginBottom: 15 },
  tipoAtivo: { backgroundColor: "#004080" },
  tipoTexto: { marginLeft: 8, fontWeight: "bold", color: "#004080" },
  textoBranco: { color: "#FFF" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#004080", marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: "#dadde0",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#FAFBFC",
    marginBottom: 15,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { fontSize: 16, fontWeight: "bold" },
  errorText: {
    color: "#fc1919",
    textAlign: "center",
    marginBottom: 10,
    fontWeight: "bold",
  },
});
