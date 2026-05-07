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

const CUIDADOR_KEY = "@dados_cuidador";

interface DadosCuidador {
  nome: string;
  parentesco: string;
  telefone: string;
  email: string;
  endereco: string;
  observacoes: string;
}

const VAZIO: DadosCuidador = {
  nome: "",
  parentesco: "",
  telefone: "",
  email: "",
  endereco: "",
  observacoes: "",
};

const OPCOES_PARENTESCO = [
  "Filho(a)",
  "Cônjuge",
  "Pai/Mãe",
  "Irmão/Irmã",
  "Amigo(a)",
  "Profissional",
  "Outro",
];

export default function CuidadorScreen() {
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const [dados, setDados] = useState<DadosCuidador>(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [mostrarOpcoes, setMostrarOpcoes] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CUIDADOR_KEY).then((json) => {
      if (json) setDados(JSON.parse(json));
    });
  }, []);

  const set = (key: keyof DadosCuidador) => (val: string) =>
    setDados((prev) => ({ ...prev, [key]: val }));

  const salvar = async () => {
    setSalvando(true);
    try {
      await AsyncStorage.setItem(CUIDADOR_KEY, JSON.stringify(dados));
      Alert.alert("Salvo", "Cuidador atualizado!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert("Erro", "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  };

  const ligar = () => {
    const numero = dados.telefone.replace(/\D/g, "");
    if (!numero) {
      Alert.alert("Atenção", "Nenhum telefone cadastrado.");
      return;
    }
    Linking.openURL(`tel:${numero}`);
  };

  const enviarEmail = () => {
    if (!dados.email) {
      Alert.alert("Atenção", "Nenhum e-mail cadastrado.");
      return;
    }
    Linking.openURL(`mailto:${dados.email}`);
  };

  const fs = (base: number) => base * escalaFonte;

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
          Cuidador Vinculado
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
          {/* Ícone */}
          <View style={[styles.iconeBg, { backgroundColor: "#9B59B620" }]}>
            <Ionicons name="people" size={38} color="#9B59B6" />
          </View>

          {/* Ações rápidas se já tiver dados */}
          {dados.telefone || dados.email ? (
            <View style={styles.acoesRow}>
              {dados.telefone ? (
                <TouchableOpacity
                  style={[styles.btnAcao, { backgroundColor: "#00796B20" }]}
                  onPress={ligar}
                >
                  <Ionicons name="call" size={20} color="#00796B" />
                  <Text
                    style={[
                      styles.btnAcaoTexto,
                      { color: "#00796B", fontSize: fs(13) },
                    ]}
                  >
                    Ligar
                  </Text>
                </TouchableOpacity>
              ) : null}
              {dados.email ? (
                <TouchableOpacity
                  style={[
                    styles.btnAcao,
                    { backgroundColor: "#004080" + "20" },
                  ]}
                  onPress={enviarEmail}
                >
                  <Ionicons name="mail" size={20} color={cores.primaria} />
                  <Text
                    style={[
                      styles.btnAcaoTexto,
                      { color: cores.primaria, fontSize: fs(13) },
                    ]}
                  >
                    E-mail
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Dados pessoais */}
          <Text
            style={[
              styles.secaoTitulo,
              { color: cores.textoMuted, fontSize: fs(11) },
            ]}
          >
            DADOS DO CUIDADOR
          </Text>
          <View style={[styles.card, { backgroundColor: cores.fundoCard }]}>
            {/* Nome */}
            <View style={styles.campoRow}>
              <Text
                style={[
                  styles.campoLabel,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Nome completo
              </Text>
              <View style={styles.inputRow}>
                <Ionicons
                  name="person-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[
                    styles.input,
                    { color: cores.texto, fontSize: fs(15) },
                  ]}
                  value={dados.nome}
                  onChangeText={set("nome")}
                  placeholder="Nome do cuidador"
                  placeholderTextColor={cores.textoMuted}
                />
              </View>
            </View>

            <View
              style={[styles.divisor, { backgroundColor: cores.separador }]}
            />

            {/* Parentesco */}
            <View style={styles.campoRow}>
              <Text
                style={[
                  styles.campoLabel,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Parentesco / Relação
              </Text>
              <TouchableOpacity
                style={styles.inputRow}
                onPress={() => setMostrarOpcoes((v) => !v)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="people-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <Text
                  style={[
                    { flex: 1, fontSize: fs(15) },
                    dados.parentesco
                      ? { color: cores.texto }
                      : { color: cores.textoMuted },
                  ]}
                >
                  {dados.parentesco || "Selecionar..."}
                </Text>
                <Ionicons
                  name={mostrarOpcoes ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={cores.textoMuted}
                />
              </TouchableOpacity>
              {mostrarOpcoes && (
                <View
                  style={[
                    styles.opcoesDropdown,
                    {
                      backgroundColor: cores.fundoInput,
                      borderColor: cores.borda,
                    },
                  ]}
                >
                  {OPCOES_PARENTESCO.map((op) => (
                    <TouchableOpacity
                      key={op}
                      style={[
                        styles.opcaoItem,
                        dados.parentesco === op && {
                          backgroundColor: cores.primaria + "18",
                        },
                      ]}
                      onPress={() => {
                        set("parentesco")(op);
                        setMostrarOpcoes(false);
                      }}
                    >
                      <Text
                        style={[
                          { fontSize: fs(14) },
                          dados.parentesco === op
                            ? { color: cores.primaria, fontWeight: "700" }
                            : { color: cores.texto },
                        ]}
                      >
                        {op}
                      </Text>
                      {dados.parentesco === op && (
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={cores.primaria}
                        />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View
              style={[styles.divisor, { backgroundColor: cores.separador }]}
            />

            {/* Telefone */}
            <View style={styles.campoRow}>
              <Text
                style={[
                  styles.campoLabel,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Telefone
              </Text>
              <View style={styles.inputRow}>
                <Ionicons
                  name="call-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[
                    styles.input,
                    { color: cores.texto, fontSize: fs(15) },
                  ]}
                  value={dados.telefone}
                  onChangeText={set("telefone")}
                  placeholder="(11) 99999-0000"
                  placeholderTextColor={cores.textoMuted}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View
              style={[styles.divisor, { backgroundColor: cores.separador }]}
            />

            {/* E-mail */}
            <View style={styles.campoRow}>
              <Text
                style={[
                  styles.campoLabel,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                E-mail
              </Text>
              <View style={styles.inputRow}>
                <Ionicons
                  name="mail-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[
                    styles.input,
                    { color: cores.texto, fontSize: fs(15) },
                  ]}
                  value={dados.email}
                  onChangeText={set("email")}
                  placeholder="email@exemplo.com"
                  placeholderTextColor={cores.textoMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View
              style={[styles.divisor, { backgroundColor: cores.separador }]}
            />

            {/* Endereço */}
            <View style={styles.campoRow}>
              <Text
                style={[
                  styles.campoLabel,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Endereço
              </Text>
              <View style={styles.inputRow}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[
                    styles.input,
                    { color: cores.texto, fontSize: fs(15) },
                  ]}
                  value={dados.endereco}
                  onChangeText={set("endereco")}
                  placeholder="Rua, número, bairro..."
                  placeholderTextColor={cores.textoMuted}
                />
              </View>
            </View>
          </View>

          {/* Observações */}
          <Text
            style={[
              styles.secaoTitulo,
              { color: cores.textoMuted, fontSize: fs(11), marginTop: 16 },
            ]}
          >
            OBSERVAÇÕES
          </Text>
          <View style={[styles.card, { backgroundColor: cores.fundoCard }]}>
            <View style={styles.campoRow}>
              <View style={styles.inputRow}>
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color={cores.textoMuted}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  style={[
                    styles.input,
                    { color: cores.texto, fontSize: fs(15), flex: 1 },
                  ]}
                  value={dados.observacoes}
                  onChangeText={set("observacoes")}
                  placeholder="Informações adicionais sobre o cuidador..."
                  placeholderTextColor={cores.textoMuted}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btnSalvar, { backgroundColor: "#9B59B6" }]}
            onPress={salvar}
            disabled={salvando}
          >
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={[styles.btnSalvarLabel, { fontSize: fs(16) }]}>
              {salvando ? "Salvando..." : "Salvar Cuidador"}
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
    marginBottom: 16,
  },
  acoesRow: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    marginBottom: 20,
  },
  btnAcao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  btnAcaoTexto: { fontWeight: "600" },
  secaoTitulo: {
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: { borderRadius: 16, overflow: "hidden", marginBottom: 4 },
  divisor: { height: 1, marginHorizontal: 16 },
  campoRow: { paddingHorizontal: 16, paddingVertical: 12 },
  campoLabel: { fontWeight: "600", marginBottom: 6 },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { paddingVertical: 4 },
  opcoesDropdown: {
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 8,
    overflow: "hidden",
  },
  opcaoItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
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
