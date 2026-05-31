import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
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
import { UserService } from "../src/RemedioJa/database/databaseService";

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t("common.atencao"), t("login.alertas.preenchaCampos"));
      return;
    }

    try {
      setCarregando(true);
      const usuario = await UserService.login(email, password);
      if (usuario) {
        await AsyncStorage.setItem("@sessao_ativa", JSON.stringify(usuario));

        if (usuario.tipo === "CUIDADOR") {
          router.replace("/TelaCuidador");
        } else if (usuario.tipo === "MEDICO") {
          router.replace("/TelaMedico");
        } else {
          router.replace("/tabs/TelaIdoso");
        }
      } else {
        Alert.alert(t("common.erro"), t("login.alertas.erroCredenciais"));
      }
    } catch (e) {
      Alert.alert(t("common.erro"), t("login.alertas.erroAutenticacao"));
      console.error(e);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: t("login.titulo"), headerShown: false }} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <View style={styles.headerSection}>
          <Text style={styles.title}>{t("login.tituloApp")}</Text>
          <Text style={styles.subtitle}>
            {t("login.descricao")}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t("login.email")}</Text>
            <TextInput
              style={styles.input}
              placeholder={t("login.placeholderEmail")}
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              accessibilityLabel={t("login.email")}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t("login.senha")}</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                secureTextEntry={!mostrarSenha}
                placeholder={t("login.placeholderSenha")}
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                autoComplete="password"
                textContentType="password"
                accessibilityLabel={t("login.senha")}
              />
              <TouchableOpacity
                onPress={() => setMostrarSenha(!mostrarSenha)}
                style={styles.eyeButton}
                accessibilityLabel={
                  mostrarSenha ? t("login.ocultarSenha") : t("login.mostrarSenha")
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
            style={[styles.loginButton, carregando && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={carregando}
            accessibilityRole="button"
            accessibilityLabel={t("login.acessibilidade.botaoEntrar")}
          >
            {carregando ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.loginButtonText}>{t("login.botaoEntrar")}</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/cadastro")}
          style={styles.cadastroLink}
        >
          <Text style={styles.footerText}>
            {t("login.cadastroPergunta")} {" "}
            <Text style={styles.footerLink}>{t("login.cadastroLink")}</Text>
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
  label: { fontSize: 18, fontWeight: "600", color: "#004080", marginBottom: 8 },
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
    justifyContent: "center",
  },
  loginButtonText: { color: "#FFF", fontSize: 22, fontWeight: "bold" },
  cadastroLink: { minHeight: 44, justifyContent: "center" },
  footerText: {
    textAlign: "center",
    color: "#333",
    fontSize: 18,
    marginTop: 20,
  },
  footerLink: { color: "#004080", fontWeight: "bold", fontSize: 18 },
});
