import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react"; // Adicionado useEffect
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

const Colors = {
  primary: "#004080",
  success: "#3eed47",
  border: "#dadde0",
  accent: "#f5fc19",
  error: "#fc1919",
  background: "#F5F7FA",
  white: "#FFFFFF",
};

export default function NewRemedyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // ESTADOS DO FORMULÁRIO
  const [nome, setNome] = useState("");
  const [dosagem, setDosagem] = useState("");
  const [frequencia, setFrequencia] = useState("");
  const [horario, setHorario] = useState("08:00");
  const [observacoes, setObservacoes] = useState("");
  const [imagemReceita, setImagemReceita] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  // --- CORREÇÃO: SINCRONIZAR PARÂMETROS COM OS CAMPOS ---
  // Este useEffect garante que toda vez que o Scan enviar novos dados, os campos sejam preenchidos
  useEffect(() => {
    if (params.nome) setNome(params.nome as string);
    if (params.dosagem) setDosagem(params.dosagem as string);
    if (params.frequencia) setFrequencia(params.frequencia as string);
    if (params.horario) setHorario(params.horario as string);
    if (params.imagemDaReceita)
      setImagemReceita(params.imagemDaReceita as string);
  }, [params]); // Executa sempre que os parâmetros mudarem

  const handleSalvarRemedio = async () => {
    if (!nome || !horario || !frequencia) {
      setErro("Os campos Nome, Horário e Frequência são obrigatórios.");
      return;
    }

    setErro("");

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

    Alert.alert("Sucesso!", "Lembrete de remédio salvo com sucesso.", [
      { text: "OK", onPress: () => router.replace("/(tabs)/home") },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: params.nome ? "Confirmar Remédio" : "Novo Lembrete",
          headerShown: true,
          headerTintColor: Colors.primary,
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
          {imagemReceita && (
            <View style={styles.imagePreview}>
              <Text style={styles.imageLabel}>
                Receita Original (Lida por OCR)
              </Text>
              <Image source={{ uri: imagemReceita }} style={styles.image} />
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Verifique e confirme os dados</Text>

            {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

            {/* Nome do Remédio */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Nome do Remédio <Text style={{ color: Colors.error }}>*</Text>
              </Text>
              <View
                style={[
                  styles.inputWrapper,
                  { borderColor: nome ? Colors.success : Colors.border },
                ]}
              >
                <TextInput
                  style={styles.input}
                  value={nome}
                  onChangeText={setNome}
                  placeholder="Ex: Dipirona"
                />
                {nome.length > 2 && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={Colors.success}
                  />
                )}
              </View>
            </View>

            {/* Dosagem */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Dosagem (opcional)</Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={dosagem}
                onChangeText={setDosagem}
                placeholder="Ex: 20mg, 1 comprimido"
              />
            </View>

            {/* Horário */}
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
              />
            </View>

            {/* Frequência */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Repetir a cada... <Text style={{ color: Colors.error }}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={frequencia}
                onChangeText={setFrequencia}
                placeholder="Ex: AO DIA, 8 em 8 horas"
              />
            </View>

            {/* Observações */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Observações (opcional)</Text>
              <TextInput
                style={[styles.input, styles.simpleInput, { height: 80 }]}
                value={observacoes}
                onChangeText={setObservacoes}
                placeholder="Ex: Tomar em jejum"
                multiline
              />
            </View>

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
    borderWidth: 1,
    borderColor: Colors.border,
  },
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
  errorText: {
    color: Colors.error,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  saveButton: {
    flexDirection: "row",
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 20,
  },
  saveButtonText: { color: Colors.white, fontSize: 18, fontWeight: "bold" },
});
