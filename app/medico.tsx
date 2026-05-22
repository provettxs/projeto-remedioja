import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../src/RemedioJa/contexts/TemaContext";

const MEDICO_KEY = "@dados_medico";

interface DadosMedico {
  nomeMedico: string;
  especialidade: string;
  telefoneMedico: string;
  nomeHospital: string;
  enderecoHospital: string;
  telefoneHospital: string;
  planoSaude: string;
  numeroCarteirinha: string;
  observacoes: string;
}

const VAZIO: DadosMedico = {
  nomeMedico: "",
  especialidade: "",
  telefoneMedico: "",
  nomeHospital: "",
  enderecoHospital: "",
  telefoneHospital: "",
  planoSaude: "",
  numeroCarteirinha: "",
  observacoes: "",
};

export default function MedicoScreen() {
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const [dados, setDados] = useState<DadosMedico>(VAZIO);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(MEDICO_KEY).then((json) => {
      if (json) setDados(JSON.parse(json));
    });
  }, []);

  const set = (key: keyof DadosMedico) => (val: string) =>
    setDados((prev) => ({ ...prev, [key]: val }));

  const salvar = async () => {
    setSalvando(true);
    try {
      await AsyncStorage.setItem(MEDICO_KEY, JSON.stringify(dados));
      Alert.alert("Salvo", "Dados médicos atualizados!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Erro", "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  };

  const ligar = (tel: string) => {
    const numero = tel.replace(/\D/g, "");
    if (!numero) {
      Alert.alert("Atenção", "Nenhum telefone cadastrado.");
      return;
    }
    Linking.openURL(`tel:${numero}`);
  };

  const fs = (base: number) => base * escalaFonte;

  const secoes: {
    titulo: string;
    campos: {
      label: string;
      key: keyof DadosMedico;
      icon: any;
      keyboard?: any;
      telefone?: boolean;
    }[];
  }[] = [
    {
      titulo: "Médico Responsável",
      campos: [
        { label: "Nome do médico", key: "nomeMedico", icon: "person-outline" },
        {
          label: "Especialidade",
          key: "especialidade",
          icon: "medical-outline",
        },
        {
          label: "Telefone do médico",
          key: "telefoneMedico",
          icon: "call-outline",
          keyboard: "phone-pad",
          telefone: true,
        },
      ],
    },
    {
      titulo: "Hospital / Clínica",
      campos: [
        {
          label: "Nome do hospital",
          key: "nomeHospital",
          icon: "business-outline",
        },
        {
          label: "Endereço",
          key: "enderecoHospital",
          icon: "location-outline",
        },
        {
          label: "Telefone do hospital",
          key: "telefoneHospital",
          icon: "call-outline",
          keyboard: "phone-pad",
          telefone: true,
        },
      ],
    },
    {
      titulo: "Plano de Saúde",
      campos: [
        {
          label: "Plano de saúde",
          key: "planoSaude",
          icon: "shield-checkmark-outline",
        },
        {
          label: "Nº da carteirinha",
          key: "numeroCarteirinha",
          icon: "card-outline",
        },
      ],
    },
    {
      titulo: "Observações",
      campos: [
        {
          label: "Alergias, observações médicas...",
          key: "observacoes",
          icon: "document-text-outline",
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: cores.fundo }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View
        style={[
          styles.header,
          {
            backgroundColor: cores.headerBg,
            borderBottomColor: cores.headerBorda,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.btnVoltar}
        >
          <Ionicons name="arrow-back" size={24} color={cores.primaria} />
        </TouchableOpacity>
        <Text
          style={[styles.titulo, { color: cores.primaria, fontSize: fs(18) }]}
        >
          Médico / Hospital
        </Text>
        <TouchableOpacity onPress={salvar} disabled={salvando}>
          <Text
            style={[
              styles.btnSalvarTexto,
              { color: cores.secundaria, fontSize: fs(15) },
            ]}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.conteudo}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.iconeBg, { backgroundColor: cores.badgeFundo }]}>
            <Ionicons name="medical" size={38} color="#FF6B35" />
          </View>

          {secoes.map((secao) => (
            <View key={secao.titulo}>
              <Text
                style={[
                  styles.secaoTitulo,
                  { color: cores.textoMuted, fontSize: fs(11) },
                ]}
              >
                {secao.titulo.toUpperCase()}
              </Text>
              <View style={[styles.card, { backgroundColor: cores.fundoCard }]}>
                {secao.campos.map(
                  ({ label, key, icon, keyboard, telefone }, i) => (
                    <View key={key}>
                      {i > 0 && (
                        <View
                          style={[
                            styles.divisor,
                            { backgroundColor: cores.separador },
                          ]}
                        />
                      )}
                      <View style={styles.campoRow}>
                        <Text
                          style={[
                            styles.campoLabel,
                            { color: cores.textoSub, fontSize: fs(13) },
                          ]}
                        >
                          {label}
                        </Text>
                        <View style={styles.inputRow}>
                          <Ionicons
                            name={icon}
                            size={16}
                            color={cores.textoMuted}
                            style={{ marginRight: 8 }}
                          />
                          <TextInput
                            style={[
                              styles.input,
                              { color: cores.texto, fontSize: fs(15), flex: 1 },
                            ]}
                            value={dados[key]}
                            onChangeText={set(key)}
                            placeholder={label}
                            placeholderTextColor={cores.textoMuted}
                            keyboardType={keyboard}
                            multiline={key === "observacoes"}
                            numberOfLines={key === "observacoes" ? 3 : 1}
                          />
                          {telefone && dados[key] ? (
                            <TouchableOpacity
                              onPress={() => ligar(dados[key])}
                              style={[
                                styles.btnLigar,
                                { backgroundColor: "#00796B20" },
                              ]}
                            >
                              <Ionicons name="call" size={16} color="#00796B" />
                            </TouchableOpacity>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  ),
                )}
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.btnSalvar, { backgroundColor: cores.primaria }]}
            onPress={salvar}
            disabled={salvando}
          >
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={[styles.btnSalvarLabel, { fontSize: fs(16) }]}>
              {salvando ? "Salvando..." : "Salvar Informações"}
            </Text>
          </TouchableOpacity>

          </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  btnVoltar: { padding: 4 },
  titulo: { fontWeight: "bold" },
  btnSalvarTexto: { fontWeight: "700" },
  conteudo: { padding: 20, paddingBottom: 40 },
  iconeBg: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 24,
  },
  secaoTitulo: {
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
    marginLeft: 4,
  },
  card: { borderRadius: 16, overflow: "hidden", marginBottom: 4 },
  divisor: { height: 1, marginHorizontal: 16 },
  campoRow: { paddingHorizontal: 16, paddingVertical: 12 },
  campoLabel: { fontWeight: "600", marginBottom: 6 },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { paddingVertical: 4 },
  btnLigar: { padding: 8, borderRadius: 20, marginLeft: 8 },
  btnSalvar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 24,
    gap: 8,
  },
  btnSalvarLabel: { color: "white", fontWeight: "bold" },
});
