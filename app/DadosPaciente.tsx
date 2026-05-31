import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    buscarDashboardMedico,
    DashboardMedico,
} from "../src/RemedioJa/services/medicoDashboardService";

export default function DadosPaciente() {
  const { t } = useTranslation();
  const router = useRouter();
  const { pacienteId, paciente, cuidadorId } = useLocalSearchParams();

  const [dados, setDados] = useState<DashboardMedico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const pId = Number(pacienteId);
    const cId = Number(cuidadorId);
    if (!pId || !cId) {
      setErro(t("dadosPaciente.alertas.dadosInsuficientes"));
      setCarregando(false);
      return;
    }
    buscarDashboardMedico(cId, pId)
      .then(setDados)
      .catch(() => setErro(t("dadosPaciente.alertas.erroCarregar")))
      .finally(() => setCarregando(false));
  }, [pacienteId, cuidadorId, t]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={28} color="#0F0F0F" />
          </TouchableOpacity>
          <Text style={styles.titulo}>{paciente}</Text>
        </View>
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#0A4C97" />
          <Text style={styles.textoInfo}>{t("dadosPaciente.carregando")}</Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Text style={styles.textoErro}>{erro}</Text>
        </View>
      ) : dados ? (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>{t("dadosPaciente.adesaoTitulo")}</Text>
            <Text style={[styles.percentual, { color: dados.adesao.percentual >= 80 ? "#22C55E" : dados.adesao.percentual >= 50 ? "#F59E0B" : "#EF4444" }]}>
              {dados.adesao.percentual}%
            </Text>
            <View style={styles.row}>
              <Text style={styles.textoOk}>
                {t("dadosPaciente.diasCorretos", { count: dados.adesao.diasCorretos })}
              </Text>
              <Text style={styles.textoErroMed}>
                {t("dadosPaciente.diasFalha", { count: dados.adesao.diasFalha })}
              </Text>
            </View>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>Eventos SOS</Text>
            <Text style={styles.textoInfo}>Ultimos 7 dias: {dados.frequenciaSOS.ultimos7Dias}</Text>
            <Text style={styles.textoInfo}>Ultimos 30 dias: {dados.frequenciaSOS.ultimos30Dias}</Text>
          </View>
          <View style={[styles.card, { backgroundColor: "#FEF2F2" }]}>
            <Text style={styles.cardTitulo}>Alertas recentes</Text>
            {dados.alertas.length > 0
              ? dados.alertas.map((a, i) => <Text key={i} style={styles.textoAlerta}>{a}</Text>)
              : <Text style={styles.textoVazio}>Nenhum alerta recente.</Text>}
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>Historico recente</Text>
            {dados.historico.length > 0
              ? dados.historico.map((h) => (
                  <Text key={h.id} style={[styles.textoHistorico, h.status === "ok" ? { color: "#22C55E" } : h.status === "alerta" ? { color: "#F59E0B" } : { color: "#EF4444" }]}>
                    {h.texto}
                  </Text>
                ))
              : <Text style={styles.textoVazio}>Sem historico.</Text>}
          </View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7F7" },
  header: { width: "100%", backgroundColor: "#FFFFFF", paddingHorizontal: 24, paddingTop: 40, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: "#E5E7EB" },
  headerTop: { flexDirection: "row", alignItems: "center" },
  botaoVoltar: { marginRight: 14 },
  titulo: { fontSize: 22, fontWeight: "700", color: "#0F0F0F" },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 18, elevation: 2 },
  cardTitulo: { fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 10 },
  percentual: { fontSize: 40, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  textoOk: { color: "#22C55E", fontSize: 13 },
  textoErroMed: { color: "#EF4444", fontSize: 13 },
  textoInfo: { color: "#374151", fontSize: 14, marginBottom: 4 },
  textoAlerta: { color: "#B91C1C", fontSize: 13, marginBottom: 4 },
  textoHistorico: { fontSize: 13, marginBottom: 6 },
  textoVazio: { color: "#9CA3AF", fontSize: 13, fontStyle: "italic" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", padding: 32 },
  textoErro: { color: "#EF4444", fontSize: 15, textAlign: "center" },
});
