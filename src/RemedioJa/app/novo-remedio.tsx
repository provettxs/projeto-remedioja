import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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
import { MedicamentoService } from "../database/medicamento_db";

import AsyncStorage from "@react-native-async-storage/async-storage";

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
  const [frequencia, setFrequencia] = useState("8");
  const [horario, setHorario] = useState("08:00");
  const [observacoes, setObservacoes] = useState("");
  const [imagemReceita, setImagemReceita] = useState<string | null>(null);
  const [duracaoDias, setDuracaoDias] = useState("7");
  const [erro, setErro] = useState("");

  const opcoesFrequencia = [
    { label: "4h", valor: "4" },
    { label: "6h", valor: "6" },
    { label: "8h", valor: "8" },
    { label: "12h", valor: "12" },
    { label: "24h", valor: "24" },
  ];

  // --- CORREÇÃO: SINCRONIZAR PARÂMETROS COM OS CAMPOS ---
  // Este useEffect garante que toda vez que o Scan enviar novos dados, os campos sejam preenchidos
  useEffect(() => {
    if (params.nome) setNome(params.nome as string);
    if (params.dosagem) setDosagem(params.dosagem as string);
    if (params.frequencia) setFrequencia(params.frequencia as string);
    if (params.horario) setHorario(params.horario as string);
    if (params.imagemDaReceita)
      setImagemReceita(params.imagemDaReceita as string);
    if (params.duracaoDias) setDuracaoDias(params.duracaoDias as string);
  }, [params]); // Executa sempre que os parâmetros mudarem

  const handleSalvarRemedio = async () => {
    const horaRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!horaRegex.test(horario)) {
      setErro("Formato de hora inválido. Use 00:00");
      return;
    }

    try {
      setErro("");

      // RECUPERAR ID DO USUÁRIO LOGADO
      const userData = await AsyncStorage.getItem("@usuario_logado");
      const user = userData ? JSON.parse(userData) : null;

      if (!user?.id) {
        Alert.alert("Erro", "Sessão expirada. Faça login novamente.");
        router.replace("/login");
        return;
      }

      const novoMedicamento = {
        idoso_id: user.id, // Usa o ID do usuário logado
        nome: nome.toUpperCase(),
        dosagem: dosagem,
        unidade: "UN", // Ou extraia do texto se desejar
        quantidade_estoque: 0,
        quantidade_alerta: 3,
        foto: imagemReceita,
        observacoes: observacoes,
        duracao_dias: parseInt(duracaoDias),
      };

      await MedicamentoService.create(
        novoMedicamento,
        horario,
        parseInt(frequencia),
        parseInt(duracaoDias),
      );

      Alert.alert("Sucesso!", "Remédio e horários configurados.");
      router.replace("/TelaIdoso");
    } catch (e) {
      setErro("Erro ao salvar. Verifique se o banco de dados foi atualizado.");
    }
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

            {/* Duração (em dias) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Duração (em dias)</Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={duracaoDias}
                onChangeText={setDuracaoDias}
                placeholder="Ex: 7"
                keyboardType="numeric"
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
              <Text style={styles.label}>Repetir a cada quantos horas?</Text>
              <View style={styles.frequenciaContainer}>
                {opcoesFrequencia.map((item) => (
                  <TouchableOpacity
                    key={item.valor}
                    style={[
                      styles.chip,
                      frequencia === item.valor && styles.chipSelected,
                    ]}
                    onPress={() => setFrequencia(item.valor)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        frequencia === item.valor && styles.chipTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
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

  frequenciaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "#FFF",
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: { color: Colors.primary, fontWeight: "bold" },
  chipTextSelected: { color: "#FFF" },
});
