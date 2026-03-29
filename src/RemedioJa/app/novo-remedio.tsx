import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Image,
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

// --- SUA PALETA DE CORES ---
const Colors = {
  primary: "#004080", // Azul Profundo (Botão Salvar)
  success: "#3eed47", // Verde Sucesso (Destaque de campo verificado)
  border: "#dadde0", // Cinza Neutro (Inputs e Divisores)
  accent: "#f5fc19", // Amarelo Alerta
  error: "#fc1919", // Vermelho Urgência (Borda de erro)
  background: "#F5F7FA", // Fundo Claro
  white: "#FFFFFF",
};

export default function NewRemedyScreen() {
  const router = useRouter();

  // 1. RECEBER DADOS DO SCAN (useLocalSearchParams)
  // Estes parâmetros vêm da tela app/scan.tsx
  const params = useLocalSearchParams();

  // 2. ESTADOS DO FORMULÁRIO (Vazios ou preenchidos pelo Scan)
  const [nome, setNome] = useState((params.nome as string) || "");
  const [dosagem, setDosagem] = useState((params.dosagem as string) || "");
  const [frequencia, setFrequencia] = useState(
    (params.frequencia as string) || "",
  );
  const [horario, setHorario] = useState("08:00"); // Valor padrão para exemplo
  const [observacoes, setObservacoes] = useState("");
  const [imagemReceita, setImagemReceita] = useState(
    (params.imagemDaReceita as string) || null,
  );

  // Estados de erro (Uso do Vermelho #fc1919)
  const [erro, setErro] = useState("");

  // 3. AÇÃO DE SALVAR (C/U do CRUD)
  const handleSalvarRemedio = async () => {
    // Validação Simples (Obrigatoriedade)
    if (!nome || !horario || !frequencia) {
      setErro("Os campos Nome, Horário e Frequência são obrigatórios.");
      return;
    }

    setErro(""); // Limpa erro

    // Objeto final a ser salvo (Aqui você enviaria para a API .NET no Azure)
    const remedioData = {
      nome: nome.toUpperCase(),
      dosagem,
      frequencia,
      horario,
      observacoes,
      imagemReceita,
      status: "ativo",
    };

    console.log("Salvando no Banco (CRUD):", remedioData);

    Alert.alert(
      "Sucesso!",
      "Lembrete de remédio salvo com sucesso.",
      [{ text: "OK", onPress: () => router.replace("/(tabs)/home") }], // Vai para a Home do usuário
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Título e Botões na Barra Superior (Azul #004080) */}
      <Stack.Screen
        options={{
          title: params.nome ? "Confirmar Remédio" : "Novo Lembrete",
          headerShown: true,
          headerTintColor: Colors.primary,
          headerBackTitle: "Voltar",
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* SEÇÃO DA IMAGEM DO SCAN (Opcional) */}
          {imagemReceita && (
            <View style={styles.imagePreview}>
              <Text style={styles.imageLabel}>
                Receita Original (Lida por OCR)
              </Text>
              <Image source={{ uri: imagemReceita }} style={styles.image} />
            </View>
          )}

          {/* SEÇÃO DO FORMULÁRIO (VIEW) */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Verifique e confirme os dados</Text>

            {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

            {/* Input Group: Nome */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Nome do Remédio <Text style={{ color: Colors.error }}>*</Text>
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: params.nome ? Colors.success : Colors.border },
                ]}
              >
                <TextInput
                  style={styles.input}
                  value={nome}
                  onChangeText={setNome}
                  placeholder="Ex: Dipirona 500mg"
                  placeholderTextColor="#BBB"
                />
                {params.nome && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={Colors.success}
                    style={styles.inputIcon}
                  />
                )}
              </View>
            </View>

            {/* Input Group: Dosagem */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Dosagem (opcional)</Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={dosagem}
                onChangeText={setDosagem}
                placeholder="Ex: 1 comprimido, 5ml"
                placeholderTextColor="#BBB"
              />
            </View>

            {/* Input Group: Horário (Coração do Lembrete) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Primeiro Horário do Dia{" "}
                <Text style={{ color: Colors.error }}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={horario}
                onChangeText={setHorario}
                placeholder="Ex: 08:00"
                keyboardType="numbers-and-punctuation"
              />
            </View>

            {/* Input Group: Frequência */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Repetir a cada... <Text style={{ color: Colors.error }}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={frequencia}
                onChangeText={setFrequencia}
                placeholder="Ex: 8 em 8 horas, 1 vez ao dia"
                placeholderTextColor="#BBB"
              />
            </View>

            {/* Input Group: Observações */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Observações (opcional)</Text>
              <TextInput
                style={[styles.input, styles.simpleInput, { height: 80 }]}
                value={observacoes}
                onChangeText={setObservacoes}
                placeholder="Ex: Tomar após o café da manhã"
                placeholderTextColor="#BBB"
                multiline
                numberOfLines={3}
              />
            </View>

            {/* BOTÃO SALVAR (Uso do Azul Profundo #004080) */}
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSalvarRemedio}
            >
              <Ionicons name="save" size={24} color="#FFF" />
              <Text style={styles.saveButtonText}>SALVAR NO BANCO</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20 },

  // Preview da Imagem Original
  imagePreview: { marginBottom: 20, alignItems: "center" },
  imageLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 5,
    fontWeight: "500",
  },
  image: {
    width: "100%",
    height: 120,
    borderRadius: 10,
    resizeMode: "cover",
    opacity: 0.7,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  // Card do Formulário
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.primary,
    marginBottom: 20,
    textAlign: "center",
  },

  // Inputs e Feedback de OCR (Uso do Verde #3eed47)
  inputGroup: { marginBottom: 15 },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
    marginBottom: 5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: "#FAFBFC",
    paddingHorizontal: 12,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: "#333" },
  simpleInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  inputIcon: { marginLeft: 10 },

  // Erros (Uso do Vermelho #fc1919)
  errorText: {
    color: Colors.error,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },

  // Botão de Salvar (Uso do Azul #004080)
  saveButton: {
    flexDirection: "row",
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 20,
    elevation: 3,
  },
  saveButtonText: { color: Colors.white, fontSize: 18, fontWeight: "bold" },
});
