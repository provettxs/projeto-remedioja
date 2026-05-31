import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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

export default function CuidadorScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { cores, escalaFonte } = useTema();
  const [dados, setDados] = useState<DadosCuidador>(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [mostrarOpcoes, setMostrarOpcoes] = useState(false);

  const OPCOES_PARENTESCO = [
    t("cuidador.parentesco.filho"),
    t("cuidador.parentesco.conjuge"),
    t("cuidador.parentesco.paiMae"),
    t("cuidador.parentesco.irmao"),
    t("cuidador.parentesco.amigo"),
    t("cuidador.parentesco.profissional"),
    t("cuidador.parentesco.outro"),
  ];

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
      Alert.alert(t("common.sucesso"), t("cuidador.alertas.salvo"), [
        { text: t("common.ok"), onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert(t("common.erro"), t("cuidador.alertas.erroSalvar"));
    } finally {
      setSalvando(false);
    }
  };

  const ligar = () => {
    const numero = dados.telefone.replace(/\D/g, "");
    if (!numero) {
      Alert.alert(t("common.atencao"), t("cuidador.alertas.semTelefone"));
      return;
    }
    Linking.openURL(`tel:${numero}`);
  };

  const enviarEmail = () => {
    if (!dados.email) {
      Alert.alert(t("common.atencao"), t("cuidador.alertas.semEmail"));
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
          {t("cuidador.titulo")}
        </Text>
        <TouchableOpacity onPress={salvar} disabled={salvando}>
          <Text
            style={[
              styles.btnSalvarTexto,
              { color: cores.secundaria, fontSize: fs(15) },
            ]}
          >
            {salvando ? t("cuidador.salvando") : t("cuidador.salvar")}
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
                    {t("cuidador.acoes.ligar")}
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
                    {t("cuidador.acoes.email")}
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
            {t("cuidador.secoes.dados")}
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
                {t("cuidador.labels.nome")}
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
                  placeholder={t("cuidador.placeholders.nome")}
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
                {t("cuidador.labels.parentesco")}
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
                  {dados.parentesco || t("cuidador.placeholders.parentesco")}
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
                {t("cuidador.labels.telefone")}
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
                  placeholder={t("cuidador.placeholders.telefone")}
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
                {t("cuidador.labels.email")}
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
                  placeholder={t("cuidador.placeholders.email")}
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
                {t("cuidador.labels.endereco")}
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
                  placeholder={t("cuidador.placeholders.endereco")}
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
            {t("cuidador.secoes.observacoes")}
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
                  placeholder={t("cuidador.placeholders.observacoes")}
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
              {salvando ? t("cuidador.salvando") : t("cuidador.salvarCuidador")}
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
