import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import BarraNavegacao from "../src/RemedioJa/components/BarraNavegacao";
import {
  buscarPorUsuario,
  criarNotificacao,
  deletarNotificacao,
  deletarTodasNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
} from "../src/RemedioJa/database/notificacao_db";
import { useUsuarioId } from "../src/RemedioJa/hooks/useUsuarioId";
import {
  Notificacao,
  TipoNotificacao,
} from "../src/RemedioJa/types/Notificacao";

type Filtro = "TODAS" | TipoNotificacao;

const TIPO_CONFIG: Record<
  TipoNotificacao,
  { icon: string; cor: string; corBg: string; labelKey: string }
> = {
  ALERTA_DOSE: {
    icon: "alarm",
    cor: "#004080",
    corBg: "#E8F4FD",
    labelKey: "notificacoes.tipos.alertaDose",
  },
  DOSE_PERDIDA: {
    icon: "alert-circle",
    cor: "#CC7000",
    corBg: "#FFF3CD",
    labelKey: "notificacoes.tipos.dosePerdida",
  },
  ESTOQUE_BAIXO: {
    icon: "warning",
    cor: "#B8860B",
    corBg: "#FFF9C4",
    labelKey: "notificacoes.tipos.estoqueBaixo",
  },
  SOS: {
    icon: "medkit",
    cor: "#FF3B30",
    corBg: "#FFE8ED",
    labelKey: "notificacoes.tipos.sos",
  },
};

function formatarTempo(isoString: string, t: ReturnType<typeof import("react-i18next").useTranslation>["t"]): string {
  // SQLite retorna 'YYYY-MM-DD HH:MM:SS' (sem T e sem Z); JS new Date precisa do formato ISO
  const normalizado = isoString.includes("T")
    ? isoString
    : isoString.replace(" ", "T") + "Z";
  const data = new Date(normalizado);
  if (isNaN(data.getTime())) return t("notificacoes.tempo.agora");
  const diff = Date.now() - data.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t("notificacoes.tempo.agora");
  if (mins < 60) return t("notificacoes.tempo.minAtras", { count: mins });
  const horas = Math.floor(mins / 60);
  if (horas < 24) return t("notificacoes.tempo.hAtras", { count: horas });
  return t("notificacoes.tempo.dAtras", { count: Math.floor(horas / 24) });
}

export default function NotificacoesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const usuarioId = useUsuarioId();
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroAtivo, setFiltroAtivo] = useState<Filtro>("TODAS");
  const isWeb = Platform.OS === "web";

  const carregarNotificacoes = useCallback(async () => {
    if (isWeb) {
      setCarregando(false);
      return;
    }
    // usuarioId === null significa que o AsyncStorage ainda está carregando — aguarda
    if (usuarioId === null) return;
    // usuarioId === -1 significa sem sessão ativa
    if (usuarioId < 0) {
      setCarregando(false);
      return;
    }
    try {
      setCarregando(true);
      const dados = await buscarPorUsuario(usuarioId);
      setNotificacoes(dados);
    } catch (e) {
      console.error("Erro ao buscar notificações:", e);
    } finally {
      setCarregando(false);
    }
  }, [isWeb, usuarioId]);

  useFocusEffect(
    useCallback(() => {
      carregarNotificacoes();
    }, [carregarNotificacoes]),
  );

  // Garante recarregamento quando usuarioId termina de carregar do AsyncStorage
  // (caso a tela já estivesse focada antes do hook retornar o valor real)
  useEffect(() => {
    carregarNotificacoes();
  }, [carregarNotificacoes]);

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  const notificacoesFiltradas =
    filtroAtivo === "TODAS"
      ? notificacoes
      : notificacoes.filter((n) => n.tipo === filtroAtivo);

  const marcarTodasLidas = async () => {
    if (usuarioId === null || usuarioId < 0) return;
    await marcarTodasComoLidas(usuarioId);
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
  };

  const marcarLida = async (id: number) => {
    await marcarComoLida(id);
    setNotificacoes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n)),
    );
  };

  const deletarNotif = async (id: number) => {
    await deletarNotificacao(id);
    setNotificacoes((prev) => prev.filter((n) => n.id !== id));
  };

  const limparTodas = async () => {
    if (usuarioId === null || usuarioId < 0) return;
    await deletarTodasNotificacoes(usuarioId);
    setNotificacoes([]);
  };

  const gerarDemo = async () => {
    if (usuarioId === null || usuarioId < 0) return;
    const demos: { tipo: TipoNotificacao; mensagem: string }[] = [
      { tipo: "ALERTA_DOSE", mensagem: "Está na hora de tomar Paracetamol 500mg" },
      { tipo: "DOSE_PERDIDA", mensagem: "Você perdeu a dose das 14:00 de Ibuprofeno" },
      { tipo: "ESTOQUE_BAIXO", mensagem: "Dipirona está acabando — apenas 3 comprimidos restantes" },
      { tipo: "SOS", mensagem: "Contato de emergência acionado" },
    ];
    for (const d of demos) {
      await criarNotificacao({ usuario_id: usuarioId, ...d });
    }
    await carregarNotificacoes();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.btnVoltar}
        >
          <Ionicons name="arrow-back" size={24} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.titulo}>{t("notificacoes.titulo")}</Text>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          {!isWeb && (
            <TouchableOpacity onPress={gerarDemo} style={styles.btnDemo}>
              <Ionicons name="add-circle-outline" size={18} color="#fff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={limparTodas}>
            <Text style={styles.btnLimpar}>{t("notificacoes.limpar")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* RESUMO */}
      {naoLidas > 0 && (
        <View style={styles.resumoRow}>
          <View style={styles.badgeNaoLidas}>
              <Text style={styles.badgeNaoLidasText}>{t("notificacoes.naoLidas", { count: naoLidas })}</Text>
            </View>
            <TouchableOpacity onPress={marcarTodasLidas}>
              <Text style={styles.btnMarcarTodas}>{t("notificacoes.marcarTodasLidas")}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FILTROS */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtrosScroll}
        contentContainerStyle={styles.filtrosContent}
      >
        {(["TODAS", "ALERTA_DOSE", "DOSE_PERDIDA", "ESTOQUE_BAIXO", "SOS"] as Filtro[]).map((key) => {
          const labelMap: Record<Filtro, string> = {
            TODAS: t("notificacoes.filtros.todas"),
            ALERTA_DOSE: t("notificacoes.filtros.dose"),
            DOSE_PERDIDA: t("notificacoes.filtros.perdidas"),
            ESTOQUE_BAIXO: t("notificacoes.filtros.estoque"),
            SOS: t("notificacoes.filtros.sos"),
          };
          return (
            <TouchableOpacity
              key={key}
              style={[
                styles.filtroBotao,
                filtroAtivo === key && styles.filtroAtivo,
              ]}
              onPress={() => setFiltroAtivo(key)}
            >
              <Text
                style={[
                  styles.filtroTexto,
                  filtroAtivo === key && styles.filtroTextoAtivo,
                ]}
              >
                {labelMap[key]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* AVISO WEB */}
      {isWeb ? (
        <View style={styles.avisoWeb}>
          <Ionicons name="phone-portrait-outline" size={48} color="#0081c9" />
          <Text style={styles.avisoWebTitulo}>
            {t("notificacoes.avisoWeb.titulo")}
          </Text>
          <Text style={styles.avisoWebTexto}>
            {t("notificacoes.avisoWeb.texto")}{"\n"}
            {t("notificacoes.avisoWeb.execute")}{" "}
            <Text style={styles.avisoWebCodigo}>npx expo start --android</Text>
          </Text>
        </View>
      ) : (
        /* LISTA */
        <ScrollView
          style={styles.lista}
          contentContainerStyle={styles.listaContent}
          showsVerticalScrollIndicator={false}
        >
          {carregando ? (
            <View style={styles.vazio}>
              <ActivityIndicator size="large" color="#004080" />
              <Text style={styles.vazioTexto}>{t("notificacoes.carregando")}</Text>
            </View>
          ) : notificacoesFiltradas.length === 0 ? (
            <View style={styles.vazio}>
              <Ionicons name="notifications-off" size={64} color="#CCC" />
              <Text style={styles.vazioTexto}>{t("notificacoes.nenhuma")}</Text>
            </View>
          ) : (
            notificacoesFiltradas.map((notif) => {
              const config = TIPO_CONFIG[notif.tipo];
              return (
                <TouchableOpacity
                  key={notif.id}
                  style={[styles.card, !notif.lida && styles.cardNaoLido]}
                  onPress={() => marcarLida(notif.id)}
                  activeOpacity={0.85}
                >
                  <View
                    style={[styles.iconeBg, { backgroundColor: config.corBg }]}
                  >
                    <Ionicons
                      name={config.icon as any}
                      size={22}
                      color={config.cor}
                    />
                  </View>
                  <View style={styles.cardConteudo}>
                    <View style={styles.cardCabecalho}>
                      <Text style={[styles.tipoLabel, { color: config.cor }]}>
                            {t(config.labelKey)}
                          </Text>
                      {!notif.lida && <View style={styles.ponto} />}
                    </View>
                    <Text style={styles.mensagem}>{notif.mensagem}</Text>
                    <Text style={styles.tempo}>
                      {formatarTempo(notif.criado_em, t)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => deletarNotif(notif.id)}
                    style={{ padding: 6 }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#CC0000" />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })
          )}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}

      <BarraNavegacao notificacoesNaoLidas={naoLidas} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E8ECF2",
  },
  btnVoltar: { padding: 4 },
  titulo: { fontSize: 18, fontWeight: "bold", color: "#004080" },
  btnLimpar: { fontSize: 14, color: "#004080", fontWeight: "600" },
  btnDemo: {
    backgroundColor: "#004080",
    borderRadius: 16,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  avisoWeb: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 16,
  },
  avisoWebTitulo: {
    fontSize: 17,
    fontWeight: "700",
    color: "#003366",
    textAlign: "center",
  },
  avisoWebTexto: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    lineHeight: 22,
  },
  avisoWebCodigo: {
    fontFamily: "monospace",
    backgroundColor: "#EEE",
    color: "#003366",
    fontSize: 13,
  },
  resumoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#EBF4FF",
  },
  badgeNaoLidas: {
    backgroundColor: "#004080",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeNaoLidasText: { color: "white", fontWeight: "bold", fontSize: 13 },
  btnMarcarTodas: { color: "#004080", fontSize: 13, fontWeight: "600" },
  filtrosScroll: { maxHeight: 52, backgroundColor: "#fff" },
  filtrosContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  filtroBotao: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F0F2F5",
  },
  filtroAtivo: { backgroundColor: "#004080" },
  filtroTexto: { fontSize: 13, color: "#555", fontWeight: "500" },
  filtroTextoAtivo: { color: "white", fontWeight: "bold" },
  lista: { flex: 1 },
  listaContent: { padding: 16 },
  vazio: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  vazioTexto: { marginTop: 15, color: "#AAA", fontSize: 16 },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  cardNaoLido: {
    borderLeftWidth: 3,
    borderLeftColor: "#004080",
  },
  iconeBg: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    flexShrink: 0,
  },
  cardConteudo: { flex: 1 },
  cardCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  tipoLabel: { fontSize: 12, fontWeight: "bold", textTransform: "uppercase" },
  ponto: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#004080",
  },
  mensagem: { fontSize: 14, color: "#333", lineHeight: 20, marginBottom: 6 },
  tempo: { fontSize: 12, color: "#999" },
});
