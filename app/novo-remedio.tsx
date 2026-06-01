import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
import { MedicamentoService } from "../src/RemedioJa/database/medicamento_db";
import { sincronizarAlertas } from "../src/RemedioJa/services/monitorRemedios";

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
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams();

  // ESTADOS DO FORMULÁRIO
  const [nome, setNome] = useState("");
  const [dosagem, setDosagem] = useState("");
  const [unidade, setUnidade] = useState("UN");
  const [frequencia, setFrequencia] = useState("8");
  const [horario, setHorario] = useState("08:00");
  const [observacoes, setObservacoes] = useState("");
  const [imagemReceita, setImagemReceita] = useState<string | null>(null);
  const [duracaoDias, setDuracaoDias] = useState("7");
  const [showPicker, setShowPicker] = useState(false);
  const [date, setDate] = useState(new Date());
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
    console.log("PARAMETROS RECEBIDOS:", params);
    if (params.nome) setNome(params.nome as string);
    if (params.dosagem) setDosagem(params.dosagem as string);
    if (params.unidade) setUnidade(params.unidade as string);
    if (params.frequencia) setFrequencia(params.frequencia as string);
    if (params.horario) {
      setHorario(params.horario as string);
      const [h, m] = (params.horario as string).split(":").map(Number);
      const d = new Date();
      d.setHours(h, m);
      setDate(d);
    }
    if (params.imagemDaReceita)
      setImagemReceita(params.imagemDaReceita as string);
    if (params.duracaoDias) setDuracaoDias(params.duracaoDias as string);
  }, [params]); // Executa sempre que os parâmetros mudarem

  const handleSalvarRemedio = async () => {
    if (!nome) {
      setErro(t("novoRemedio.alertas.nomeObrigatorio"));
      return;
    }
    const horaRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!horaRegex.test(horario)) {
      setErro(t("novoRemedio.alertas.horaInvalida"));
      return;
    }

    try {
      setErro("");

      // RECUPERAR ID DO USUÁRIO LOGADO
      const userData = await AsyncStorage.getItem("@sessao_ativa");
      const user = userData ? JSON.parse(userData) : null;

      if (!user?.id) {
        Alert.alert(t("common.erro"), t("novoRemedio.alertas.sessaoExpirada"));
        router.replace("/login");
        return;
      }

      await MedicamentoService.create(
        {
          idoso_id: user.id,
          nome: nome.toUpperCase().trim(),
          dosagem: dosagem,
          unidade: unidade.toUpperCase().trim(),
          foto: imagemReceita,
          observacoes: observacoes,
        },
        horario,
        parseInt(frequencia),
        parseInt(duracaoDias),
      );

      await sincronizarAlertas(user.id);

      // 2. Feedback profissional
      Alert.alert(t("common.sucesso"), t("novoRemedio.alertas.sucesso"), [
        {
          text: t("common.ok"),
          onPress: () => router.replace("/tabs/TelaIdoso"),
        },
      ]);
    } catch (e) {
      setErro(t("novoRemedio.alertas.erroSalvar"));
    }
  };

  // Função para lidar com a escolha da hora
  const onChangeTime = (event: any, selectedDate?: Date) => {
    setShowPicker(false); // Fecha o picker
    if (selectedDate) {
      setDate(selectedDate);
      // Formata o horário para HH:mm para salvar no estado e no banco
      const horas = selectedDate.getHours().toString().padStart(2, "0");
      const minutos = selectedDate.getMinutes().toString().padStart(2, "0");
      setHorario(`${horas}:${minutos}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: params.nome
            ? t("novoRemedio.confirmarTitulo")
            : t("novoRemedio.novoTitulo"),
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
                {t("novoRemedio.imagemLabel")}
              </Text>
              <Image source={{ uri: imagemReceita }} style={styles.image} />
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {t("Verifique e confirme os dados")}
            </Text>

            {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

            {/* Nome do Remédio */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t("Nome do Rémedio")}{" "}
                <Text style={{ color: Colors.error }}>*</Text>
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
                  placeholder={t("Ex: Dipirona, Carga de Insulina, etc.")}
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
              <Text style={styles.label}>{t("Dosagem (opcional)")} </Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={dosagem}
                onChangeText={setDosagem}
                placeholder={t("Ex: 20mg, 1 comprimido, etc.")}
              />
            </View>

            {/* Duração (em dias) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t("Duração (em dias)")}</Text>
              <TextInput
                style={[styles.input, styles.simpleInput]}
                value={duracaoDias}
                onChangeText={setDuracaoDias}
                placeholder={t("Duração (em dias)")}
                keyboardType="numeric"
              />
            </View>

            {/* Horário */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t("A que horas deseja tomar a primeira dose?")}{" "}
                <Text style={{ color: Colors.error }}>*</Text>
              </Text>

              <TouchableOpacity
                style={styles.timeButton}
                onPress={() => setShowPicker(true)}
              >
                <Ionicons
                  name="time-outline"
                  size={24}
                  color={Colors.primary}
                />
                <Text style={styles.timeButtonText}>{horario}</Text>
                <Text style={styles.timeButtonSub}>
                  {t("novoRemedio.toqueAlterar")}
                </Text>
              </TouchableOpacity>

              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode="time"
                  is24Hour={true}
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={onChangeTime}
                />
              )}
            </View>

            {/* Frequência */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t("Repitir a cada quantas horas?")}{" "}
              </Text>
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
              <Text style={styles.label}>{t("Observações(opcional)")}</Text>
              <TextInput
                style={[styles.input, styles.simpleInput, { height: 80 }]}
                value={observacoes}
                onChangeText={setObservacoes}
                placeholder={t(
                  "Ex: Tomar junto com alimentos, evitar dirigir após tomar, etc.",
                )}
                multiline
              />
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSalvarRemedio}
            >
              <Ionicons name="save" size={24} color="#FFF" />
              <Text style={styles.saveButtonText}>{t("Salvar Remédio")}</Text>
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

  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 15,
    padding: 15,
    backgroundColor: "#FAFBFC",
    gap: 12,
  },
  timeButtonText: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.primary,
  },
  timeButtonSub: {
    fontSize: 12,
    color: "#888",
    marginLeft: "auto",
  },
});
