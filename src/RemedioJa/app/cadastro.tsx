import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

export default function RegisterScreen() {
  const router = useRouter();

  // Estados para os campos e validação
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");
  const [erro, setErro] = useState("");

  const handleCadastro = () => {
    if (!nome || !email || !senha) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }
    if (senha !== confirmaSenha) {
      setErro("As senhas não coincidem."); // Aqui usamos o Vermelho #fc1919
      return;
    }

    setErro("");
    console.log("Cadastro realizado com sucesso!");
    router.replace("/login"); // Após cadastrar, manda para o login
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: "Criar Conta",
          headerShown: true,
          headerTintColor: "#004080",
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 4 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Junte-se ao RemédioJá</Text>
            <Text style={styles.subtitle}>Crie sua conta para começar.</Text>
          </View>

          <View style={styles.card}>
            {/* Exibição de Erro Dinâmica */}
            {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome Completo</Text>
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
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
              <Text style={styles.label}>Senha</Text>
              <TextInput
                style={styles.input}
                placeholder="Mínimo 6 caracteres"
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
                  senha && confirmaSenha && senha !== confirmaSenha
                    ? { borderColor: "#fc1919" }
                    : {},
                ]}
                placeholder="Repita a senha"
                secureTextEntry
                value={confirmaSenha}
                onChangeText={setConfirmaSenha}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor:
                    nome && email && senha === confirmaSenha
                      ? "#3eed47"
                      : "#004080",
                },
              ]}
              onPress={handleCadastro}
            >
              <Text
                style={[
                  styles.buttonText,
                  {
                    color:
                      nome && email && senha === confirmaSenha
                        ? "#000"
                        : "#FFF",
                  },
                ]}
              >
                CADASTRAR
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/login")}
            style={{ marginTop: 20 }}
          >
            <Text style={styles.footerText}>
              Já tem uma conta? <Text style={styles.footerLink}>Entrar</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  content: { padding: 24 },
  header: { marginBottom: 30, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "bold", color: "#004080" },
  subtitle: { fontSize: 16, color: "#666", marginTop: 5 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },
  errorText: {
    color: "#fc1919",
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, fontWeight: "600", color: "#004080", marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: "#dadde0",
    borderRadius: 10,
    padding: 14,
    backgroundColor: "#FAFBFC",
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { fontSize: 16, fontWeight: "bold" },
  footerText: { textAlign: "center", color: "#666" },
  footerLink: { color: "#004080", fontWeight: "bold" },
});
