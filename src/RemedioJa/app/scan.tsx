import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// --- FUNÇÕES DE EXTRAÇÃO (REGEX) ---

const extrairHorarioTratado = (texto: string): string => {
  const regex = /\b([01]?\d|2[0-3])[:h]([0-5]\d)?\b/i;
  const match = texto.match(regex);
  if (match) {
    let horas = match[1].padStart(2, "0");
    let minutos = match[2] ? match[2] : "00";
    return `${horas}:${minutos}`;
  }
  return "08:00";
};

const extrairDosagem = (texto: string): string => {
  // Busca padrões como "20 MG", "1 CP", "5ML", "10MG"
  const regex = /(\d+\s?(MG|ML|G|CP|COMPRIMIDO|JATOS|GOTAS))/i;
  const match = texto.match(regex);
  return match ? match[0].toUpperCase() : "";
};

const extrairFrequencia = (texto: string): string => {
  // Busca padrões como "12/12H", "8 EM 8 HORAS", "UMA VEZ AO DIA"
  const regex = /(\d+\s?[\/e]\s?\d+\s?H|DIARIAMENTE|UMA VEZ AO DIA|AO DIA)/i;
  const match = texto.match(regex);
  return match ? match[0].toUpperCase() : "";
};

const extrairNomeRemedioInteligente = (textoBruto: string): string => {
  const termosParaIgnorar = [
    "USO ORAL",
    "USO EXTERNO",
    "RECEITUARIO",
    "PACIENTE",
    "MEDICO",
    "CRM",
    "DATA",
    "ESTADO DE",
    "PREFEITURA",
    "CONTÍNUO",
  ];

  const linhas = textoBruto
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 3);

  for (const linha of linhas) {
    const linhaUpper = linha.toUpperCase();
    const ehCabecalho = termosParaIgnorar.some((termo) =>
      linhaUpper.includes(termo),
    );

    if (!ehCabecalho) {
      // Remove números de lista (ex: "2 - ") e mantém o nome
      return linhaUpper.replace(/^\d+\s*[-.]\s*/, "");
    }
  }
  return "MEDICAMENTO";
};

// --- COMPONENTE PRINCIPAL ---

export default function ScanRecipeScreen() {
  const router = useRouter();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Atenção", "Precisamos de permissão para usar a câmera.");
      }
    })();
  }, []);

  const processImageWithOCR = async (imageUri: string) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: imageUri,
        type: "image/jpeg",
        name: "recipe.jpg",
      } as any);
      formData.append("language", "por");
      formData.append("apikey", "OCR_API_KEY");

      const response = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok)
        throw new Error("Erro na comunicação com o servidor de OCR.");

      const result = await response.json();

      if (result.IsErroredOnProcessing) {
        throw new Error(result.ErrorMessage[0] || "Erro ao processar imagem.");
      }

      if (result.ParsedResults?.[0]) {
        const textoLido = result.ParsedResults[0].ParsedText;

        // Extração com validação básica
        const nomeFinal = extrairNomeRemedioInteligente(textoLido);
        if (nomeFinal === "MEDICAMENTO") {
          Alert.alert(
            "Aviso",
            "Não conseguimos ler o nome com clareza. Por favor, verifique os campos.",
          );
        }

        setLoading(false);

        // ENVIO PARA A PRÓXIMA TELA
        router.push({
          pathname: "/novo-remedio",
          params: {
            nome: nomeFinal,
            horario: extrairHorarioTratado(textoLido),
            dosagem: extrairDosagem(textoLido),
            frequencia: extrairFrequencia(textoLido),
            imagemDaReceita: imageUri,
          },
        });
      } else {
        throw new Error("Falha no processamento.");
      }
    } catch (error) {
      setLoading(false);
      console.error(error);
      Alert.alert(
        "Erro de Leitura",
        "Tente tirar a foto bem de perto apenas do remédio.",
      );
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 5],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      processImageWithOCR(result.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{ title: "Escanear Receita", headerTintColor: "#004080" }}
      />

      <View style={styles.content}>
        <View style={styles.imagePreview}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#004080" />
              <Text style={styles.loadingText}>Lendo medicamento...</Text>
            </View>
          ) : image ? (
            <Image
              source={{ uri: image }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.scannerWrapper}>
              <View style={styles.overlayMascara}>
                <View style={styles.furoFoco} />
              </View>

              <View style={styles.placeholderContainer}>
                <Ionicons name="receipt-outline" size={60} color="#dadde0" />
                <Text style={styles.guiaTexto}>
                  Aproxime a câmera e alinhe o nome e dosagem no quadro verde
                </Text>
              </View>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.mainButton, loading && { opacity: 0.6 }]}
          onPress={takePhoto}
          disabled={loading}
        >
          <Ionicons name="camera" size={24} color="#FFF" />
          <Text style={styles.buttonText}>TIRAR FOTO DO NOME</Text>
        </TouchableOpacity>

        <Text style={styles.footerHint}>
          O app tentará identificar nome, dosagem e frequência automaticamente.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  content: { flex: 1, padding: 20, justifyContent: "center" },
  imagePreview: {
    height: 300,
    backgroundColor: "#000",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#dadde0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    overflow: "hidden",
  },
  scannerWrapper: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  overlayMascara: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  furoFoco: {
    width: width * 0.85,
    height: 80,
    borderWidth: 3,
    borderColor: "#3eed47",
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  image: { width: "100%", height: "100%" },
  placeholderContainer: {
    alignItems: "center",
    zIndex: 2,
    position: "absolute",
    bottom: 40,
  },
  guiaTexto: {
    marginTop: 15,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 40,
    fontSize: 14,
    fontWeight: "500",
  },
  loadingContainer: { alignItems: "center" },
  loadingText: {
    marginTop: 15,
    color: "#004080",
    fontWeight: "bold",
    fontSize: 16,
  },
  mainButton: {
    backgroundColor: "#004080",
    flexDirection: "row",
    padding: 22,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    elevation: 4,
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  footerHint: {
    marginTop: 15,
    color: "#888",
    textAlign: "center",
    fontSize: 12,
  },
});
