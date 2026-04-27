import { debugDatabaseDump } from "@/database/dbDebug";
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
import { UserService } from "../database/databaseService"; // Importe seu serviço

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Atenção", "Por favor, preencha todos os campos.");
      return;
    }

    try {
      const usuario = await UserService.login(email, password);

      if (usuario) {
        console.log("Login autorizado para:", usuario.nome);

        await debugDatabaseDump();

        await AsyncStorage.setItem("@usuario_logado", JSON.stringify(usuario));

        if (usuario.tipo === "CUIDADOR") {
          router.replace("/tela-cuidador");
        } else {
          // O replace garante que o usuário não volte para o login ao apertar "voltar"
          router.replace("/TelaIdoso");
        }
      } else {
        Alert.alert("Erro", "E-mail ou senha incorretos.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha na autenticação.");
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: "Entrar",
          headerShown: false, // Escondi o header para um visual mais limpo
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <View style={styles.headerSection}>
          <Text style={styles.title}>Bem-vindo de volta!</Text>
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
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin} // Chama a função de autenticação real
          >
            <Text style={styles.loginButtonText}>ENTRAR NO APP</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.push("/cadastro")}>
          <Text style={styles.footerText}>
            Não tem uma conta?{" "}
            <Text style={styles.footerLink}>Cadastre-se</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ... Seus estilos permanecem os mesmos
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  content: { flex: 1, padding: 24, justifyContent: "center" },
  headerSection: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: "bold", color: "#004080" },
  subtitle: { fontSize: 16, color: "#666", marginTop: 5 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 20,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "600", color: "#004080", marginBottom: 8 },
  input: {
    backgroundColor: "#F5F7FA",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "#E1E8ED",
  },
  loginButton: {
    backgroundColor: "#004080",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  loginButtonText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
  footerText: { textAlign: "center", color: "#666", marginTop: 20 },
  footerLink: { color: "#004080", fontWeight: "bold" },
});
