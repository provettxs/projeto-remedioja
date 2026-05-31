import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Alert,
    KeyboardAvoidingView,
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

export default function AlternarSenhaScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { cores } = useTema();
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [mostrar, setMostrar] = useState({
    atual: false,
    nova: false,
    confirma: false,
  });
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    if (!senhaAtual || !novaSenha || !confirma) {
      Alert.alert(t("common.atencao"), t("alterarSenha.alertas.preenchaCampos"));
      return;
    }
    if (novaSenha.length < 6) {
      Alert.alert(t("common.atencao"), t("alterarSenha.alertas.minimoCaractere"));
      return;
    }
    if (novaSenha !== confirma) {
      Alert.alert(t("common.atencao"), t("alterarSenha.alertas.senhasNaoCoincidem"));
      return;
    }
    setSalvando(true);
    try {
      const json = await AsyncStorage.getItem("@sessao_ativa");
      if (!json) {
        Alert.alert(t("common.erro"), t("alterarSenha.alertas.sessaoNaoEncontrada"));
        return;
      }
      const usuario = JSON.parse(json);

      if (usuario.senha !== senhaAtual) {
        Alert.alert(t("common.erro"), t("alterarSenha.alertas.senhaAtualIncorreta"));
        return;
      }

      const atualizado = { ...usuario, senha: novaSenha };
      await AsyncStorage.setItem("@sessao_ativa", JSON.stringify(atualizado));
      await AsyncStorage.setItem(
        `@user_${usuario.email.toLowerCase().trim()}`,
        JSON.stringify(atualizado),
      );

      Alert.alert(t("common.sucesso"), t("alterarSenha.alertas.sucesso"), [
        { text: t("common.ok"), onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert(t("common.erro"), t("alterarSenha.alertas.erro"));
    } finally {
      setSalvando(false);
    }
  };

  const campos = [
    {
      label: t("alterarSenha.campos.atual"),
      value: senhaAtual,
      onChange: setSenhaAtual,
      key: "atual" as const,
    },
    {
      label: t("alterarSenha.campos.nova"),
      value: novaSenha,
      onChange: setNovaSenha,
      key: "nova" as const,
    },
    {
      label: t("alterarSenha.campos.confirma"),
      value: confirma,
      onChange: setConfirma,
      key: "confirma" as const,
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
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={cores.primaria} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: cores.primaria }]}>
          Alterar Senha
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.conteudo}>
          <View style={[styles.iconeBg, { backgroundColor: cores.badgeFundo }]}>
            <Ionicons name="lock-closed" size={40} color={cores.primaria} />
          </View>
          <Text style={[styles.descricao, { color: cores.textoSub }]}>
            {t("alterarSenha.descricao")}
          </Text>

          {campos.map(({ label, value, onChange, key }) => (
            <View key={key} style={styles.campo}>
              <Text style={[styles.campoLabel, { color: cores.textoSub }]}>
                {label}
              </Text>
              <View
                style={[
                  styles.campoInput,
                  {
                    backgroundColor: cores.fundoInput,
                    borderColor: cores.bordaInput,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={cores.textoMuted}
                  style={{ marginRight: 10 }}
                />
                <TextInput
                  style={[styles.input, { color: cores.texto }]}
                  value={value}
                  onChangeText={onChange}
                  secureTextEntry={!mostrar[key]}
                  placeholder="••••••"
                  placeholderTextColor={cores.textoMuted}
                />
                <TouchableOpacity
                  onPress={() => setMostrar((p) => ({ ...p, [key]: !p[key] }))}
                >
                  <Ionicons
                    name={mostrar[key] ? "eye-off-outline" : "eye-outline"}
                    size={18}
                    color={cores.textoMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.btnSalvar, { backgroundColor: cores.primaria }]}
            onPress={salvar}
            disabled={salvando}
          >
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={styles.btnSalvarTexto}>
              {salvando ? t("common.salvar") + "..." : t("alterarSenha.titulo")}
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
  titulo: { fontSize: 18, fontWeight: "bold" },
  conteudo: { padding: 24 },
  iconeBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 16,
  },
  descricao: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 28,
    lineHeight: 20,
  },
  campo: { marginBottom: 18 },
  campoLabel: { fontSize: 13, fontWeight: "600", marginBottom: 8 },
  campoInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { flex: 1, fontSize: 15 },
  btnSalvar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 12,
    gap: 8,
  },
  btnSalvarTexto: { color: "white", fontWeight: "bold", fontSize: 16 },
});
