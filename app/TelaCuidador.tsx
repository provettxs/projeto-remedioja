import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { buscarPacientesDoCuidador } from "../src/RemedioJa/services/medicoDashboardService";

type Paciente = {
  id: number;
  nome: string;
};

export default function CuidadorScreen() {
  const router = useRouter();
  const [cuidadorId, setCuidadorId] = useState<number | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("@sessao_ativa").then((json) => {
      if (json) {
        const u = JSON.parse(json);
        if (u?.id) setCuidadorId(u.id);
      }
    });
  }, []);

  const carregarPacientes = useCallback(async () => {
    if (!cuidadorId) return;
    try {
      setCarregando(true);
      setErro("");
      const lista = await buscarPacientesDoCuidador(cuidadorId);
      setPacientes(lista);
      if (lista.length === 0) setErro("Nenhum paciente vinculado à sua conta.");
    } catch {
      setErro("Erro ao carregar pacientes.");
    } finally {
      setCarregando(false);
    }
  }, [cuidadorId]);

  useEffect(() => {
    carregarPacientes();
  }, [carregarPacientes]);

  const abrirPaciente = (paciente: Paciente) => {
    router.push({
      pathname: "./DadosPaciente",
      params: { pacienteId: paciente.id, paciente: paciente.nome, cuidadorId },
    });
  };

  const renderPaciente = ({ item }: { item: Paciente }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => abrirPaciente(item)}
    >
      <View style={styles.cardTopo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{item.nome.charAt(0)}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.subtexto}>Toque para ver o dashboard</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.btnVoltar}
            onPress={() => router.push("./cuidador")}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#0F0F0F" />
          </TouchableOpacity>
          <Text style={styles.titulo}>Meus Pacientes</Text>
        </View>
      </View>

      <Text style={styles.subtitulo}>
        Confira abaixo os pacientes vinculados à sua conta.
      </Text>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#0A4C97" />
          <Text style={styles.textoInfo}>Carregando...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Text style={styles.textoErro}>{erro}</Text>
          <TouchableOpacity style={styles.btnRecarregar} onPress={carregarPacientes}>
            <Text style={styles.btnRecarregarTexto}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.listaWrapper}>
          <FlatList
            data={pacientes}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderPaciente}
            contentContainerStyle={styles.lista}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7F7" },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTop: { flexDirection: "row", alignItems: "center" },
  btnVoltar: { padding: 4 },
  titulo: { fontSize: 20, fontWeight: "bold", color: "#0F0F0F", marginLeft: 12 },
  subtitulo: { paddingHorizontal: 24, paddingTop: 18, fontSize: 14, color: "#6B7280", lineHeight: 20 },
  listaWrapper: { flex: 1 },
  lista: { padding: 20, gap: 16, paddingBottom: 30 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 18 },
  cardTopo: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#7B61FF20",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarTexto: { color: "#7B61FF", fontSize: 22, fontWeight: "bold" },
  info: { flex: 1, marginLeft: 14 },
  nome: { color: "#111827", fontSize: 17, fontWeight: "700" },
  subtexto: { color: "#6B7280", marginTop: 3, fontSize: 13 },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 32 },
  textoInfo: { marginTop: 12, color: "#6B7280", fontSize: 15 },
  textoErro: { color: "#EF4444", fontSize: 15, textAlign: "center", marginBottom: 16 },
  btnRecarregar: { backgroundColor: "#0A4C97", paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  btnRecarregarTexto: { color: "white", fontWeight: "bold" },
});

