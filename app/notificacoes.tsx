import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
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
import BarraNavegacao from "../src/RemedioJa/components/BarraNavegacao";
import {
  buscarPorUsuario,
  criarNotificacao,
  deletarNotificacao,
  deletarTodasNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
} from "../src/RemedioJa/database/notificacao_db";
import {
  agendarNotificacaoTeste,
  enviarNotificacaoNativa,
} from "../src/RemedioJa/services/notificacaoNativa";
import {
  Notificacao,
  TipoNotificacao,
} from "../src/RemedioJa/types/Notificacao";

// TODO: buscar do AsyncStorage/@sessao_ativa após integrar autenticação
const USUARIO_ID = 1;

type Filtro = "TODAS" | TipoNotificacao;

const FILTROS: { key: Filtro; label: string }[] = [
  { key: "TODAS", label: "Todas" },
  { key: "ALERTA_DOSE", label: "Dose" },
  { key: "DOSE_PERDIDA", label: "Perdidas" },
  { key: "ESTOQUE_BAIXO", label: "Estoque" },
  { key: "SOS", label: "SOS" },
];

const TIPO_CONFIG: Record<
  TipoNotificacao,
  { icon: string; cor: string; corBg: string; label: string }
> = {
  ALERTA_DOSE: {
    icon: "alarm",
    cor: "#004080",
    corBg: "#E8F4FD",
    label: "Lembrete de Dose",
  },
  DOSE_PERDIDA: {
    icon: "alert-circle",
    cor: "#CC7000",
    corBg: "#FFF3CD",
    label: "Dose Perdida",
  },
  ESTOQUE_BAIXO: {
    icon: "warning",
    cor: "#B8860B",
    corBg: "#FFF9C4",
    label: "Estoque Baixo",
  },
  SOS: {
    icon: "medkit",
    cor: "#FF3B30",
    corBg: "#FFE8ED",
    label: "Emergência SOS",
  },
};

function formatarTempo(isoString: string): string {
  // SQLite retorna 'YYYY-MM-DD HH:MM:SS' (sem T e sem Z); JS new Date precisa do formato ISO
  const normalizado = isoString.includes("T")
    ? isoString
    : isoString.replace(" ", "T") + "Z";
  const data = new Date(normalizado);
  if (isNaN(data.getTime())) return "agora";
  const diff = Date.now() - data.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "agora";
  if (mins < 60) return `${mins} min atrás`;
  const horas = Math.floor(mins / 60);
  if (horas < 24) return `${horas}h atrás`;
  return `${Math.floor(horas / 24)}d atrás`;
}

export default function NotificacoesScreen() {
  const router = useRouter();
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroAtivo, setFiltroAtivo] = useState<Filtro>("TODAS");
  const isWeb = Platform.OS === "web";

  const carregarNotificacoes = useCallback(async () => {
    if (isWeb) {
      setCarregando(false);
      return;
    }
    try {
      setCarregando(true);
      const dados = await buscarPorUsuario(USUARIO_ID);
      setNotificacoes(dados);
    } catch (e) {
      console.error("Erro ao buscar notificações:", e);
    } finally {
      setCarregando(false);
    }
  }, [isWeb]);

  useEffect(() => {
    carregarNotificacoes();
  }, [carregarNotificacoes]);

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  const notificacoesFiltradas =
    filtroAtivo === "TODAS"
      ? notificacoes
      : notificacoes.filter((n) => n.tipo === filtroAtivo);

  const marcarTodasLidas = async () => {
    await marcarTodasComoLidas(USUARIO_ID);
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
    await deletarTodasNotificacoes(USUARIO_ID);
    setNotificacoes([]);
  };

  const adicionarTeste = async () => {
    if (isWeb) return;
    const tipos: TipoNotificacao[] = [
      "ALERTA_DOSE",
      "DOSE_PERDIDA",
      "ESTOQUE_BAIXO",
      "SOS",
    ];
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const mensagem = `Notificação de teste — ${new Date().toLocaleTimeString("pt-BR")}`;

    // Salva no banco local
    const id = await criarNotificacao({
      usuario_id: USUARIO_ID,
      tipo,
      mensagem,
    });

    // Dispara notificação nativa no celular (aparece na barra de status)
    await enviarNotificacaoNativa(tipo, mensagem);

    setNotificacoes((prev) => [
      {
        id,
        usuario_id: USUARIO_ID,
        tipo,
        mensagem,
        lida: false,
        criado_em: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  // Teste: agenda notificação para daqui a 10 segundos (feche o app para ver)
  const testarAgendamento = async () => {
    if (isWeb) return;
    await agendarNotificacaoTeste(
      "ALERTA_DOSE",
      "💊 Teste agendado — tome seu remédio!",
      10,
    );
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
        <Text style={styles.titulo}>Notificações</Text>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <TouchableOpacity onPress={testarAgendamento} hitSlop={8}>
            <Ionicons name="timer-outline" size={22} color="#0081c9" />
          </TouchableOpacity>
          <TouchableOpacity onPress={adicionarTeste} hitSlop={8}>
            <Ionicons name="add-circle-outline" size={24} color="#0081c9" />
          </TouchableOpacity>
          <TouchableOpacity onPress={limparTodas}>
            <Text style={styles.btnLimpar}>Limpar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* RESUMO */}
      {naoLidas > 0 && (
        <View style={styles.resumoRow}>
          <View style={styles.badgeNaoLidas}>
            <Text style={styles.badgeNaoLidasText}>{naoLidas} não lidas</Text>
          </View>
          <TouchableOpacity onPress={marcarTodasLidas}>
            <Text style={styles.btnMarcarTodas}>Marcar todas como lidas</Text>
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
        {FILTROS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filtroBotao,
              filtroAtivo === f.key && styles.filtroAtivo,
            ]}
            onPress={() => setFiltroAtivo(f.key)}
          >
            <Text
              style={[
                styles.filtroTexto,
                filtroAtivo === f.key && styles.filtroTextoAtivo,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* AVISO WEB */}
      {isWeb ? (
        <View style={styles.avisoWeb}>
          <Ionicons name="phone-portrait-outline" size={48} color="#0081c9" />
          <Text style={styles.avisoWebTitulo}>
            Banco de dados não disponível no navegador
          </Text>
          <Text style={styles.avisoWebTexto}>
            O SQLite funciona apenas no celular ou emulador (Android/iOS).{"\n"}
            Execute com:{" "}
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
              <Text style={styles.vazioTexto}>Carregando...</Text>
            </View>
          ) : notificacoesFiltradas.length === 0 ? (
            <View style={styles.vazio}>
              <Ionicons name="notifications-off" size={64} color="#CCC" />
              <Text style={styles.vazioTexto}>Nenhuma notificação</Text>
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
                        {config.label}
                      </Text>
                      {!notif.lida && <View style={styles.ponto} />}
                    </View>
                    <Text style={styles.mensagem}>{notif.mensagem}</Text>
                    <Text style={styles.tempo}>
                      {formatarTempo(notif.criado_em)}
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
