import { Ionicons } from "@expo/vector-icons";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
  return "";
};

const extrairDosagemInteligente = (texto: string): string => {
  const textoUpper = texto.toUpperCase();
  const regexDosagem =
    /(\d+(?:\s?(?:E|AND)?\s?\d\/\d)?)\s?(?:\([^)]*\))?\s?(GOTAS|GOTA|COMPRIMIDOS|COMPRIMIDO|CP|ML|MG|G|UN|CAPSULAS|JATOS)/i;
  const match = textoUpper.match(regexDosagem);

  if (match) {
    // match[1] será o '18' e match[2] será 'GOTAS'
    return `${match[1]} ${match[2]}`.toUpperCase();
  }

  const unidadesIsoladas = /\b(FCO|FRASCO|SPRAY|POMADA|CREME|BISNAGA)\b/i;
  const matchIsolado = textoUpper.match(unidadesIsoladas);
  if (matchIsolado) {
    return matchIsolado[1].toUpperCase(); // Retorna "FCO"
  }

  return "";
};

const extrairUnidadeInteligente = (texto: string): string => {
  const textoUpper = texto.toUpperCase();
  const regexUnidade =
    /\b(GOTAS|GOTA|COMPRIMIDOS|COMPRIMIDO|CP|ML|MG|G|UN|CAPSULAS|JATOS|FCO|FRASCO|SPRAY|POMADA|CREME|BISNAGA)\b/i;
  const match = textoUpper.match(regexUnidade);

  if (match) {
    let uni = match[1].toUpperCase();
    // Padronizações para o seu banco de dados se necessário:
    if (uni === "COMPRIMIDO" || uni === "COMPRIMIDOS" || uni === "CP")
      return "COMPRIMIDO";
    if (uni === "GOTA") return "GOTAS";
    if (uni === "FRASCO") return "FCO";
    return uni;
  }
  return "UN"; // Padrão caso não ache na receita
};

const extrairFrequenciaInteligente = (texto: string): string => {
  const textoUpper = texto.toUpperCase();

  // 1. Procura por "Nx ao dia" ou "N vezes ao dia"
  const regexVezes = /(\d+)\s?(X|VEZES)\s?(AO|POR)?\s?DIA/i;
  const matchVezes = textoUpper.match(regexVezes);

  if (matchVezes) {
    const numVezes = parseInt(matchVezes[1]);
    if (numVezes > 0) return String(Math.floor(24 / numVezes));
  }

  if (textoUpper.includes("SID")) return "24";
  if (textoUpper.includes("BID")) return "12";
  if (textoUpper.includes("TID")) return "8";

  // 3. Procura por "8/8H", "12/12H" ou apenas "8H", "12H" isolado
  // Mudamos para capturar o número antes do 'H' de forma mais flexível
  const regexHoras = /(\d{1,2})\s?([\/E]\s?\d{1,2}\s?)?H\b/i;
  const matchHoras = textoUpper.match(regexHoras);

  if (matchHoras) {
    return matchHoras[1]; // Retorna o primeiro número (ex: 8)
  }

  return "24"; // Padrão: 1x ao dia se não achar nada
};

/**
 * NOVA: Calcula a duração baseada na diferença entre
 * a data da receita e a data de retorno
 */
const extrairDuracaoInteligente = (texto: string): string => {
  const textoUpper = texto.toUpperCase();

  // 1. Tenta encontrar padrões como "6 DIAS", "DURANTE 10 DIAS", "POR 5 DIAS"
  const regexDiasEscritos = /(?:DURANTE|POR|PELO PERÍODO DE)?\s?(\d+)\s?DIAS/i;
  const matchDias = textoUpper.match(regexDiasEscritos);

  if (matchDias) {
    return matchDias[1]; // Retorna o "6" se encontrar "6 dias"
  }

  // 2. Se não encontrar o texto "X dias", tenta o cálculo pelas datas (Plano B)
  const regexData = /\b(\d{1,2}\/\d{1,2}\/\d{2,4})\b/g;
  const matches = texto.match(regexData);

  if (matches && matches.length >= 2) {
    const parseData = (d: string) => {
      const p = d.split("/");
      let ano = parseInt(p[2]);
      if (ano < 100) ano += 2000;
      return new Date(ano, parseInt(p[1]) - 1, parseInt(p[0]));
    };

    try {
      const dataInicio = parseData(matches[0]);
      const dataFim = parseData(matches[matches.length - 1]);
      const diff = Math.ceil(
        (dataFim.getTime() - dataInicio.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diff > 0 && diff < 365) return String(diff);
    } catch (e) {
      console.log("Erro ao calcular data");
    }
  }

  return ""; // Retorno padrão se tudo falhar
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
    "FARMÁCIA",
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
      return linhaUpper.replace(/^\d+\s*[-.]\s*/, "");
    }
  }
  return "MEDICAMENTO";
};

// --- COMPONENTE PRINCIPAL ---

export default function ScanRecipeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(t("common.atencao"), t("scan.alertas.permissaoCamera"));
      }
    })();
  }, []);

  const processImageWithOCR = async (imageUri: string) => {
    setLoading(true);
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1000 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
      );

      const formData = new FormData();
      formData.append("file", {
        uri: manipResult.uri,
        type: "image/jpeg",
        name: "recipe.jpg",
      } as any);
      formData.append("language", "por");
      formData.append("apikey", "K88617392588957");

      const response = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Erro na comunicação com o servidor.");

      const result = await response.json();

      if (result.IsErroredOnProcessing) {
        throw new Error(result.ErrorMessage[0] || "Erro ao processar imagem.");
      }

      if (result.ParsedResults?.[0]) {
        const textoLido = result.ParsedResults[0].ParsedText;

        // Extração Inteligente
        const nomeFinal = extrairNomeRemedioInteligente(textoLido);
        const frequenciaCalculada = extrairFrequenciaInteligente(textoLido);
        const duracaoCalculada = extrairDuracaoInteligente(textoLido);

        router.push({
          pathname: "./novo-remedio",
          params: {
            nome: String(nomeFinal),
            horario: extrairHorarioTratado(textoLido),
            dosagem: extrairDosagemInteligente(textoLido),
            frequencia: frequenciaCalculada,
            duracaoDias: duracaoCalculada,
            imagemDaReceita: manipResult.uri,
          },
        });
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert(t("common.erro"), t("scan.alertas.falhaLeitura"));
    } finally {
      setLoading(false);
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
        options={{ title: t("scan.titulo"), headerTintColor: "#004080" }}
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
                  Alinhe o nome do remédio no quadro verde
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
          <Text style={styles.buttonText}>TIRAR FOTO DA RECEITA</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  content: { flex: 1, padding: 20, justifyContent: "center" },
  imagePreview: {
    height: 350,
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
    height: 100,
    borderWidth: 3,
    borderColor: "#3eed47",
    borderRadius: 12,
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
});
