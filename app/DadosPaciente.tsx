import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState, useRef} from "react";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  Alert,
  Linking,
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

import firestore, {
  FirebaseFirestoreTypes,
} from "@react-native-firebase/firestore";
import BarraNavegacaoCuidador from "../src/RemedioJa/components/BarraNavegacaoCuidador";

export default function DadosPaciente() {
  const { t } = useTranslation();
    const router = useRouter();
    const scrollViewRef = useRef<ScrollView>(null);
  const { pacienteId, paciente, cuidadorId } = useLocalSearchParams();


  const [dados, setDados] = useState<DashboardMedico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [nomePaciente, setNomePaciente] = useState<string>("");
  const pacienteIdRef = useRef<number | null>(null);

  // 🗑️ FUNÇÃO PARAR APAGAR UM ALERTA INDIVIDUAL NO FIRESTORE
  const apagarAlertaIndividual = async (textoAlerta: string) => {
    try {
      // Extrai o dia, mês, hora e minuto do padrão "🚨 SOS: 31/05 às 22:44"
      const match = textoAlerta.match(
        /(\d{2})\/(\d{2})\s+às\s+(\d{2}):(\d{2})/,
      );
      if (!match) return;

      const [_, diaStr, mesStr, horaStr, minStr] = match;
      const pId = pacienteIdRef.current;
      if (!pId) return;

      // Define a janela exata do minuto em que o SOS ocorreu
      const agora = new Date();
      const dataFiltroInicio = new Date(
        agora.getFullYear(),
        Number(mesStr) - 1,
        Number(diaStr),
        Number(horaStr),
        Number(minStr),
        0,
      );
      const dataFiltroFim = new Date(
        agora.getFullYear(),
        Number(mesStr) - 1,
        Number(diaStr),
        Number(horaStr),
        Number(minStr),
        59,
      );

      // Procura o documento gerado naquele minuto exato para este idoso
      const snapshot = await firestore()
        .collection("alertas_sos")
        .where("idoso_id", "==", pId)
        .where(
          "criado_em",
          ">=",
          firestore.Timestamp.fromDate(dataFiltroInicio),
        )
        .where("criado_em", "<=", firestore.Timestamp.fromDate(dataFiltroFim))
        .limit(1)
        .get();

      if (!snapshot.empty) {
        // Apaga do Firestore
        const docId = snapshot.docs[0].id;
        await firestore().collection("alertas_sos").doc(docId).delete();

        // Atualiza o estado da tela removendo o item e decrementando os contadores
        setDados((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            alertas: prev.alertas.filter((a) => a !== textoAlerta),
            frequenciaSOS: {
              ultimos7Dias: Math.max(0, prev.frequenciaSOS.ultimos7Dias - 1),
              ultimos30Dias: Math.max(0, prev.frequenciaSOS.ultimos30Dias - 1),
            },
          };
        });

        Alert.alert("Sucesso", "Alerta de emergência removido.");
      } else {
        // Se for um item temporário de tempo real recém-gerado sem timestamp de histórico estruturado
        setDados((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            alertas: prev.alertas.filter((a) => a !== textoAlerta),
          };
        });
      }
    } catch (error) {
      console.error("Erro ao apagar alerta:", error);
      Alert.alert("Erro", "Não foi possível apagar o alerta.");
    }
  };

    useEffect(() => {
        let unsubscribe: () => void = () => { };

        const inicializarDados = async () => {
            try {
                setCarregando(true);
                setErro("");

                let pId = Number(pacienteId);
                let cId = Number(cuidadorId);
                let pNome = paciente as string;

                if (pId && cId) {
                    await AsyncStorage.setItem("@RemedioJa:pacienteId", String(pId));
                    await AsyncStorage.setItem("@RemedioJa:cuidadorId", String(cId));
                    if (pNome) await AsyncStorage.setItem("@RemedioJa:pacienteNome", pNome);
                } else {
                    const storagePId = await AsyncStorage.getItem("@RemedioJa:pacienteId");
                    const storageCId = await AsyncStorage.getItem("@RemedioJa:cuidadorId");
                    const storagePNome = await AsyncStorage.getItem("@RemedioJa:pacienteNome");

                    pId = storagePId ? Number(storagePId) : 0;
                    cId = storageCId ? Number(storageCId) : 0;
                    pNome = storagePNome || "";
                }

                if (!pId || !cId) {
                    setErro(t("dadosPaciente.alertas.dadosInsuficientes"));
                    setCarregando(false);
                    return;
                }

                setNomePaciente(pNome);
                pacienteIdRef.current = pId;


        const dadosDashboard = await buscarDashboardMedico(cId, pId);

        const agora = new Date();

        const limite7Dias = new Date();
        limite7Dias.setDate(agora.getDate() - 7);
        limite7Dias.setHours(0, 0, 0, 0);

        const limite30Dias = new Date();
        limite30Dias.setDate(agora.getDate() - 30);
        limite30Dias.setHours(0, 0, 0, 0);

        const limite7Ms = limite7Dias.getTime();
        const limite30Ms = limite30Dias.getTime();

        const snapshotSOS = await firestore()
          .collection("alertas_sos")
          .where("idoso_id", "==", Number(pId))
          .orderBy("criado_em", "desc")
          .get();

        let total7Dias = 0;
        let total30Dias = 0;
        const alertasRecentesCarregados: string[] = [];

        snapshotSOS.docs.forEach((doc) => {
          const dadosDoc = doc.data();

          if (dadosDoc.criado_em) {
            const dataSOSMs = dadosDoc.criado_em.seconds
              ? dadosDoc.criado_em.seconds * 1000
              : new Date(dadosDoc.criado_em).getTime();

            if (dataSOSMs >= limite7Ms) total7Dias++;
            if (dataSOSMs >= limite30Ms) total30Dias++;

            if (alertasRecentesCarregados.length < 5) {
              const dataObjeto = new Date(dataSOSMs);
              const horaStr = dataObjeto.getHours().toString().padStart(2, "0");
              const minStr = dataObjeto
                .getMinutes()
                .toString()
                .padStart(2, "0");
              const diaStr = dataObjeto.getDate().toString().padStart(2, "0");
              const mesStr = (dataObjeto.getMonth() + 1)
                .toString()
                .padStart(2, "0");

              alertasRecentesCarregados.push(
                `🚨 SOS: ${diaStr}/${mesStr} às ${horaStr}:${minStr}`,
              );
            }
          }
        });

        setDados({
          ...dadosDashboard,
          alertas:
            alertasRecentesCarregados.length > 0
              ? alertasRecentesCarregados
              : dadosDashboard.alertas,
          frequenciaSOS: {
            get ultimos7Dias() {
              return total7Dias;
            },
            set ultimos7Dias(value) {
              total7Dias = value;
            },
            get ultimos30Dias() {
              return total30Dias;
            },
            set ultimos30Dias(value) {
              total30Dias = value;
            },
          },
        });

         console.log(
         `[FirebaseSync] Escutando emergências nativas para o idoso ID: ${pId}`,
           );

            const momentoAberturaTela = Date.now();

            const q = firestore()
                    .collection("alertas_sos")
                    .where("idoso_id", "==", pId)
                    .orderBy("criado_em", "desc")
                    .limit(1);

            unsubscribe = q.onSnapshot(
            (snapshot: FirebaseFirestoreTypes.QuerySnapshot) => {
             if (!snapshot || snapshot.empty) return;
             snapshot
            .docChanges()
            .forEach((change: FirebaseFirestoreTypes.DocumentChange) => {
               if (change.type === "added") {
                                    const dadosAlerta = change.doc.data();

                                    let timestampAlerta = 0;
                                    if (dadosAlerta.criado_em?.seconds) {
                                        timestampAlerta = dadosAlerta.criado_em.seconds * 1000;
                                    } else if (dadosAlerta.criado_em) {
                                        timestampAlerta = new Date(dadosAlerta.criado_em).getTime();
                                    }

                                    if (timestampAlerta < momentoAberturaTela - 5000) {
                                        return;
                                    }

                                    console.log(
                                        "🔥 NOVO ALERTA DE EMERGÊNCIA EM TEMPO REAL:",
                                        dadosAlerta,
                                    );

                                    const urlMapa = `https://www.google.com/maps/search/?api=1&query=${dadosAlerta.latitude},${dadosAlerta.longitude}`;

                                    Alert.alert(
                                        "🚨 EMERGÊNCIA DETECTADA!",
                                        `O paciente ${paciente || dadosAlerta.idoso_nome || "Leandro"} acionou o botão de pânico!`,
                                        [
                                            {
                                                text: "Ligar para o Paciente",
                                                onPress: () => {
                                                    if (
                                                        dadosAlerta.idoso_telefone &&
                                                        dadosAlerta.idoso_telefone !== "Telefone não cadastrado"
                                                    ) {
                                                        Linking.openURL(`tel:${dadosAlerta.idoso_telefone}`);
                                                    } else {
                                                        Alert.alert(
                                                            "Atenção",
                                                            "Telefone do paciente não cadastrado no alerta.",
                                                        );
                                                    }
                                                },
                                                style: "destructive",
                                            },
                                            {
                                                text: "📍 Ver no Mapa / Rota",
                                                style: "default",
                                                onPress: async () => {
                                                    if (dadosAlerta.latitude && dadosAlerta.longitude) {
                                                        const suportado = await Linking.canOpenURL(urlMapa);
                                                        if (suportado) {
                                                            await Linking.openURL(urlMapa);
                                                        } else {
                                                            Alert.alert(
                                                                "Erro",
                                                                "Não foi possível abrir o Google Maps.",
                                                            );
                                                        }
                                                    } else {
                                                        Alert.alert(
                                                            "Atenção",
                                                            "Coordenadas de localização indisponíveis para este alerta.",
                                                        );
                                                    }
                                                },
                                            },
                                            { text: "Dispensar", style: "cancel" },
                                        ],
                                        { cancelable: false },
                                    );

                                    setDados((prev) => {
                                        if (!prev) return prev;
                                        const agoraData = new Date();
                                        const hora = agoraData.getHours().toString().padStart(2, "0");
                                        const min = agoraData.getMinutes().toString().padStart(2, "0");
                                        const dia = agoraData.getDate().toString().padStart(2, "0");
                                        const mes = (agoraData.getMonth() + 1)
                                            .toString()
                                            .padStart(2, "0");

                                        return {
                                            ...prev,
                                            alertas: [
                                                `🚨 SOS: ${dia}/${mes} às ${hora}:${min}`,
                                                ...prev.alertas,
                                            ],
                                            frequenciaSOS: {
                                                ultimos7Dias: prev.frequenciaSOS.ultimos7Dias + 1,
                                                ultimos30Dias: prev.frequenciaSOS.ultimos30Dias + 1,
                                            },
                                        };
                                    });
                                }
                            });
                    },
                    (error: Error) => {
                        console.error("[FirebaseSync] Erro no listener nativo de SOS:", error);
                    },
                );

      } catch (err) {
        console.error(
          "[Firestore] Erro crítico ao buscar histórico no login:",
          err,
        );
        setErro(t("dadosPaciente.alertas.erroCarregar"));
      } finally {
        setCarregando(false);
      }
    };

    inicializarDados();

    return () => unsubscribe();
  }, [pacienteId, cuidadorId, t, paciente]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => router.replace("/TelaCuidador")}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={28} color="#0F0F0F" />
          </TouchableOpacity>
          <Text style={styles.titulo}>{nomePaciente}</Text>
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
          {/* Card de Adesão */}
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>
              {t("dadosPaciente.adesaoTitulo")}
            </Text>
            <Text
              style={[
                styles.percentual,
                {
                  color:
                    dados.adesao.percentual >= 80
                      ? "#22C55E"
                      : dados.adesao.percentual >= 50
                        ? "#F59E0B"
                        : "#EF4444",
                },
              ]}
            >
              {dados.adesao.percentual}%
            </Text>
            <View style={styles.row}>
              <Text style={styles.textoOk}>
                {t("dadosPaciente.diasCorretos", {
                  count: dados.adesao.diasCorretos,
                })}
              </Text>
              <Text style={styles.textoErroMed}>
                {t("dadosPaciente.diasFalha", {
                  count: dados.adesao.diasFalha,
                })}
              </Text>
            </View>
          </View>

          {/* Card de Eventos SOS */}
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>Eventos SOS</Text>
            <Text style={styles.textoInfo}>
              Ultimos 7 dias: {dados.frequenciaSOS.ultimos7Dias}
            </Text>
            <Text style={styles.textoInfo}>
              Ultimos 30 dias: {dados.frequenciaSOS.ultimos30Dias}
            </Text>
          </View>

          {/* Card de Alertas Recentes com Lixeira Unica por Linha */}
          <View style={[styles.card, { backgroundColor: "#FEF2F2" }]}>
            <Text style={styles.cardTitulo}>Alertas recentes</Text>
            {dados.alertas.length > 0 ? (
              dados.alertas.map((a, i) => (
                <View key={i} style={styles.linhaAlertaItem}>
                  <Text style={styles.textoAlerta}>{a}</Text>

                  <TouchableOpacity
                    style={styles.botaoLixeira}
                    onPress={() => {
                      Alert.alert(
                        "Excluir Alerta",
                        "Tem certeza que deseja apagar este registro de SOS?",
                        [
                          { text: "Cancelar", style: "cancel" },
                          {
                            text: "Apagar",
                            style: "destructive",
                            onPress: () => apagarAlertaIndividual(a),
                          },
                        ],
                      );
                    }}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text style={styles.textoVazio}>Nenhum alerta recente.</Text>
            )}
          </View>

          {/* Histórico Recente */}
          {/* Histórico Recente Completo */}
          <View style={styles.card}>
            <Text style={styles.cardTitulo}>Histórico recente</Text>
            {dados.historico.length > 0 ? (
              dados.historico.map((h) => (
                <TouchableOpacity
                  key={h.id}
                  activeOpacity={0.6}
                  style={styles.containerItemHistorico}
                  onPress={() => {
                    // Define o ícone/título baseado no status vindo do Firestore
                    const statusLower = h.status?.toLowerCase();
                    const tituloModal =
                      statusLower === "ok" || statusLower === "no horário"
                        ? "✅ No Horário"
                        : statusLower === "atrasado" || statusLower === "alerta"
                          ? "⚠️ Medicamento Atrasado"
                          : "❌ Não Tomou / Falha";

                    // Formata a mensagem detalhada puxando os campos exatos do documento
                    const detalhesMedicamento = `
💊 Medicamento: ${h.medicamento_nome || "Não informado"}
⚖️ Dosagem: ${h.dosagem || "Não informada"}

⏰ Horário Planejado: ${h.horario_planejado || "--:--"}
⏱️ Horário Real: ${h.horario_real || "--:--"}

📝 Detalhes:
${h.mensagem || h.texto || "Sem observações adicionais."}
`.trim();

                    Alert.alert(tituloModal, detalhesMedicamento, [
                      { text: "Fechar", style: "cancel" },
                    ]);
                  }}
                >
                  <Text
                    style={[
                      styles.textoHistorico,
                      h.status?.toLowerCase() === "ok" ||
                      h.status?.toLowerCase() === "no horário"
                        ? { color: "#22C55E" }
                        : h.status?.toLowerCase() === "atrasado" ||
                            h.status?.toLowerCase() === "alerta"
                          ? { color: "#F59E0B" }
                          : { color: "#EF4444" },
                    ]}
                  >
                    {/* Exibe o nome do remédio e o status logo na lista primária */}
                    {h.medicamento_nome
                      ? `${h.medicamento_nome} - ${h.status}`
                      : h.texto}
                  </Text>

                  <Ionicons
                    name="chevron-forward-outline"
                    size={14}
                    color={
                      h.status?.toLowerCase() === "ok" ||
                      h.status?.toLowerCase() === "no horário"
                        ? "#22C55E"
                        : h.status?.toLowerCase() === "atrasado" ||
                            h.status?.toLowerCase() === "alerta"
                          ? "#F59E0B"
                          : "#EF4444"
                    }
                  />
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.textoVazio}>Sem histórico.</Text>
            )}
          </View>
        </ScrollView>
          ) : null}
          <BarraNavegacaoCuidador
              onInicioPress={() => {
                  scrollViewRef.current?.scrollTo({ y: 0, animated: true });
              }}
          />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7F7" },
  header: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerTop: { flexDirection: "row", alignItems: "center" },
  botaoVoltar: { marginRight: 14 },
  titulo: { fontSize: 22, fontWeight: "700", color: "#0F0F0F" },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    elevation: 2,
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },
  percentual: {
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  textoOk: { color: "#22C55E", fontSize: 13 },
  textoErroMed: { color: "#EF4444", fontSize: 13 },
  textoInfo: { color: "#374151", fontSize: 14, marginBottom: 4 },

  // Estilos da lista de alertas estruturada com botão lateral
  linhaAlertaItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  textoAlerta: {
    color: "#B91C1C",
    fontSize: 13,
    flex: 1,
  },
  botaoLixeira: {
    padding: 4,
    marginLeft: 8,
  },

  // Adicione este estilo junto com os outros no final do arquivo
  containerItemHistorico: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6", // Linha bem sutil divisória entre os históricos
  },

  textoHistorico: { fontSize: 13, marginBottom: 6 },
  textoVazio: { color: "#9CA3AF", fontSize: 13, fontStyle: "italic" },
  centro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  textoErro: { color: "#EF4444", fontSize: 15, textAlign: "center" },
});
