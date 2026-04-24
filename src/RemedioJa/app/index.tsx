import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { getDatabase } from "../database/database";
import { debugDatabaseDump } from "../database/dbDebug";

export default function WelcomeScreen() {
  const router = useRouter();

  // INICIALIZAÇÃO DO BANCO AO ABRIR O APP
  useEffect(() => {
    async function init() {
      await getDatabase(); // Cria as tabelas
      await debugDatabaseDump(); // Mostra o estado do banco no terminal
    }
    init();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Configuração do Header do Expo Router */}
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.content}>
        <Image
          source={require("../assets/Image/Logo.remedioja.png")}
          style={styles.logo}
        />
        <Text style={styles.brandName}>RemédioJá</Text>

        <View style={styles.welcomeSection}>
          <Text style={styles.greeting}>Olá!</Text>
          <Text style={styles.subGreeting}>Vamos organizar sua saúde?</Text>
        </View>

        {/* Cartão Central (Substitui a lista de remédios) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bem-vindo(a)</Text>
          <Text style={styles.cardText}>
            Para começar a gerenciar seus lembretes e não esquecer nenhuma dose,
            faça login na sua conta.
          </Text>
        </View>

        {/* Botões de Ação */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/login")} // Rota que você criará
          >
            <Text style={styles.primaryButtonText}>ENTRAR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/cadastro")} // Rota que você criará
          >
            <Text style={styles.secondaryButtonText}>CRIAR MINHA CONTA</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#dadde0", // Cinza claro do fundo dadde0
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
    alignSelf: "center",
  },
  brandName: {
    fontSize: 18,
    color: "#004080",
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 40,
  },
  welcomeSection: {
    marginBottom: 30,
  },
  greeting: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#004080",
  },
  subGreeting: {
    fontSize: 20,
    color: "#004080",
    opacity: 0.8,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 40,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#004080",
    marginBottom: 10,
  },
  cardText: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
  },
  buttonContainer: {
    gap: 15,
  },
  primaryButton: {
    backgroundColor: "#004080",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: "#004080",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#004080",
    fontSize: 16,
    fontWeight: "bold",
  },
});
