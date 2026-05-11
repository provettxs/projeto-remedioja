import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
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
import { UserService } from "../src/RemedioJa/database/databaseService";

export default function EditarPerfilScreen() {
  const router = useRouter();
  const { cores } = useTema();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [emailOriginal, setEmailOriginal] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const json = await AsyncStorage.getItem("@usuario_logado");
      if (json) {
        const u = JSON.parse(json);
        setNome(u.nome ?? "");
        setEmail(u.email ?? "");
        setTelefone(u.telefone ?? "");
        setFoto(u.foto_perfil ?? null);
        setEmailOriginal(u.email ?? "");
      }
    })();
  }, []);

  const escolherFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão negada", "Precisamos de acesso à galeria.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setFoto(result.assets[0].uri);
  };

  const salvar = async () => {
    if (!nome.trim()) {
      Alert.alert("Atenção", "O nome não pode estar vazio.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Atenção", "O e-mail não pode estar vazio.");
      return;
    }

    setSalvando(true);
    try {
      // Atualiza sessão ativa
      const json = await AsyncStorage.getItem("@usuario_logado");
      const usuario = json ? JSON.parse(json) : {};

      await UserService.updateUsuario(
        usuario.id,
        nome.trim(),
        telefone.trim(),
        foto,
      );

      const atualizado = {
        ...usuario,
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        foto_perfil: foto,
      };

      await AsyncStorage.setItem("@usuario_logado", JSON.stringify(atualizado));

      // Atualiza chave do usuário (se email mudou, cria nova chave e remove antiga)
      const chaveNova = `@user_${email.toLowerCase().trim()}`;
      await AsyncStorage.setItem(chaveNova, JSON.stringify(atualizado));
      if (
        emailOriginal &&
        emailOriginal.toLowerCase().trim() !== email.toLowerCase().trim()
      ) {
        await AsyncStorage.removeItem(
          `@user_${emailOriginal.toLowerCase().trim()}`,
        );
      }

      Alert.alert("Sucesso", "Perfil atualizado!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert("Erro", "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  };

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
        <Text style={[styles.titulo, { color: cores.primaria }]}>
          Editar Perfil
        </Text>
        <TouchableOpacity onPress={salvar} disabled={salvando}>
          <Text style={[styles.btnSalvarTexto, { color: cores.secundaria }]}>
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
          {/* FOTO */}
          <View style={styles.fotoContainer}>
            <TouchableOpacity onPress={escolherFoto} style={styles.fotoWrapper}>
              {foto ? (
                <Image source={{ uri: foto }} style={styles.foto} />
              ) : (
                <View
                  style={[
                    styles.fotoPlaceholder,
                    {
                      backgroundColor: cores.badgeFundo,
                      borderColor: cores.primaria,
                    },
                  ]}
                >
                  <Ionicons name="person" size={48} color={cores.primaria} />
                </View>
              )}
              <View
                style={[
                  styles.fotoEditBtn,
                  { backgroundColor: cores.primaria },
                ]}
              >
                <Ionicons name="camera" size={16} color="white" />
              </View>
            </TouchableOpacity>
            <Text style={[styles.fotoLabel, { color: cores.textoSub }]}>
              Toque para alterar a foto
            </Text>
          </View>

          {/* CAMPOS */}
          {[
            {
              label: "Nome completo",
              value: nome,
              onChange: setNome,
              placeholder: "Seu nome",
              icon: "person-outline" as const,
            },
            {
              label: "E-mail",
              value: email,
              onChange: setEmail,
              placeholder: "seu@email.com",
              icon: "mail-outline" as const,
              keyboard: "email-address" as const,
            },
            {
              label: "Telefone",
              value: telefone,
              onChange: setTelefone,
              placeholder: "(11) 99999-0000",
              icon: "call-outline" as const,
              keyboard: "phone-pad" as const,
            },
          ].map(({ label, value, onChange, placeholder, icon, keyboard }) => (
            <View key={label} style={styles.campo}>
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
                  name={icon}
                  size={18}
                  color={cores.textoMuted}
                  style={{ marginRight: 10 }}
                />
                <TextInput
                  style={[styles.input, { color: cores.texto }]}
                  value={value}
                  onChangeText={onChange}
                  placeholder={placeholder}
                  placeholderTextColor={cores.textoMuted}
                  keyboardType={keyboard}
                  autoCapitalize="none"
                />
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.btnSalvar, { backgroundColor: cores.primaria }]}
            onPress={salvar}
            disabled={salvando}
          >
            <Ionicons name="checkmark-circle" size={20} color="white" />
            <Text style={styles.btnSalvarLabel}>
              {salvando ? "Salvando..." : "Salvar Alterações"}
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
  titulo: { fontSize: 18, fontWeight: "bold" },
  btnSalvarTexto: { fontSize: 15, fontWeight: "700" },
  conteudo: { padding: 24 },
  fotoContainer: { alignItems: "center", marginBottom: 32 },
  fotoWrapper: { position: "relative" },
  foto: { width: 100, height: 100, borderRadius: 50 },
  fotoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  fotoEditBtn: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  fotoLabel: { marginTop: 10, fontSize: 13 },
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
    marginTop: 8,
    gap: 8,
  },
  btnSalvarLabel: { color: "white", fontWeight: "bold", fontSize: 16 },
});
