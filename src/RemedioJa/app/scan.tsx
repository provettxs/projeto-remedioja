import { Ionicons } from "@expo/vector-icons"; // Para ícones
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// --- SUA PALETA DE CORES ---
const Colors = {
  primary: "#004080", // Azul Profundo
  success: "#3eed47", // Verde Sucesso
  border: "#dadde0", // Cinza Neutro
  accent: "#f5fc19", // Amarelo Alerta
  error: "#fc1919", // Vermelho Urgência
  background: "#F5F7FA", // Fundo Claro
};

export default function ScanRecipeScreen() {
  const router = useRouter();

  // Estados para gerenciar a imagem e o processo
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  // Solicitar permissões ao montar a tela
  useEffect(() => {
    (async () => {
      const { status: camStatus } =
        await ImagePicker.requestCameraPermissionsAsync();
      const { status: libStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (camStatus !== "granted" || libStatus !== "granted") {
        Alert.alert(
          "Permissão Negada",
          "Precisamos de acesso à câmera e galeria para escanear.",
        );
      }
    })();
  }, []);

  // --- FUNÇÕES DE CAPTURA (C do CRUD) ---

  // 1. Tirar Foto com a Câmera
  const takePhoto = async () => {
    setOcrStatus("idle");
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, // Permite cortar a receita
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      processImageWithOCR(result.assets[0].uri); // Inicia a OCR
    }
  };

  // 2. Escolher da Galeria
  const pickImage = async () => {
    setOcrStatus("idle");
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      processImageWithOCR(result.assets[0].uri); // Inicia a OCR
    }
  };

  // --- O "MOTOR" DA OCR (O diferencial do CRUD) ---
  const processImageWithOCR = async (imageUri: string) => {
    setLoading(true);

    // SIMULAÇÃO DE PROCESSAMENTO (Aqui entraria o ML Kit ou sua API em .NET no Azure)
    // Para teste, vamos fingir que lemos uma receita padrão
    console.log("Processando OCR para:", imageUri);

    await new Promise((resolve) => setTimeout(resolve, 2500)); // Simula tempo de rede

    // Dados simulados extraídos da imagem
    const dadosExtraidos = {
      nome: "DIPIRONA 500MG",
      dosagem: "1 comprimido",
      frequencia: "8 em 8 horas",
    };

    setLoading(false);
    setOcrStatus("success"); // Feedback visual VERDE

    // Navega para a tela de confirmação do CRUD enviando os dados lidos
    router.push({
      pathname: "/novo-remedio",
      params: {
        ...dadosExtraidos,
        imagemDaReceita: imageUri, // Envia a URI para salvar no "Model"
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Título na barra superior (Azul #004080) */}
      <Stack.Screen
        options={{
          title: "Escanear Receita",
          headerShown: true,
          headerTintColor: Colors.primary,
        }}
      />

      <View style={styles.content}>
        {/* Área de Visualização da Imagem/Câmera */}
        <View
          style={[
            styles.imagePreview,
            {
              borderColor:
                ocrStatus === "success"
                  ? Colors.success
                  : ocrStatus === "error"
                    ? Colors.error
                    : Colors.border,
            },
          ]}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>Lendo sua receita...</Text>
            </View>
          ) : image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.placeholderContainer}>
              <Ionicons
                name="receipt-outline"
                size={80}
                color={Colors.border}
              />
              <Text style={styles.placeholderText}>
                Tire uma foto nítida da sua receita ou caixa do remédio.
              </Text>
            </View>
          )}
        </View>

        {/* Botões de Ação (C do CRUD via OCR) */}
        {!loading && (
          <View style={styles.actionSection}>
            <TouchableOpacity
              style={[styles.mainButton, { backgroundColor: Colors.primary }]}
              onPress={takePhoto}
            >
              <Ionicons name="camera" size={24} color="#FFF" />
              <Text style={styles.mainButtonText}>TIRAR FOTO AGORA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={pickImage}
            >
              <Ionicons name="images" size={20} color={Colors.primary} />
              <Text style={styles.secondaryButtonText}>
                Escolher da Galeria
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, padding: 24, justifyContent: "space-between" },

  // Estilo da borda dinâmica baseado no status da OCR
  imagePreview: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 20,
    borderWidth: 3, // Borda grossa para feedback visual
    marginBottom: 24,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4, // Sombra no Android
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },

  loadingContainer: { alignItems: "center" },
  loadingText: {
    color: Colors.primary,
    fontWeight: "bold",
    marginTop: 15,
    fontSize: 16,
  },

  placeholderContainer: { alignItems: "center", padding: 30 },
  placeholderText: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
    fontSize: 15,
    lineHeight: 22,
  },

  actionSection: { gap: 12 }, // Espaçamento entre os botões

  // Botão Primário (Azul #004080)
  mainButton: {
    flexDirection: "row",
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    elevation: 3,
  },
  mainButtonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },

  // Botão Secundário (Borda Cinza #dadde0, Texto Azul #004080)
  secondaryButton: {
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: "#FFF",
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: "600",
  },
});
