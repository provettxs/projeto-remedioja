import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp } from "@react-native-firebase/app";
import {
  collection,
  getFirestore,
  onSnapshot,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BarraNavegacaoCuidador from "../src/RemedioJa/components/BarraNavegacaoCuidador";
import { enviarNotificacaoNativa } from "../src/RemedioJa/services/notificacaoNativa";

type Paciente = {
  id: number;
  nome: string;
};

export default function ListaPacientesCuidadorScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [cuidadorId, setCuidadorId] = useState<number | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const scrollViewRef = useRef<ScrollView>(null);

  // 1. Recupera o ID do cuidador logado localmente
  useEffect(() => {
    AsyncStorage.getItem("@sessao_ativa")
      .then((json) => {
        if (json) {
          const u = JSON.parse(json);
          if (u?.id) {
            setCuidadorId(Number(u.id));
          } else {
            setCarregando(false);
            setErro(t("cuidador.alertas.sessaoInvalida"));
          }
        } else {
          setCarregando(false);
          setErro(t("cuidador.alertas.sessaoNaoEncontrada"));
        }
      })
      .catch((err) => {
        console.error("Erro ao ler AsyncStorage:", err);
        setCarregando(false);
        setErro(t("cuidador.alertas.erroCarregarDadosLocais"));
      });
  }, [t]);

  // 2. Escuta os pacientes vinculados e gerencia os alertas de medicamentos
  useEffect(() => {
    if (!cuidadorId) return;

    setCarregando(true);
    setErro("");

    const db = getFirestore(getApp());
    const vinculosRef = collection(db, "vinculos");
    const qVinculos = query(
      vinculosRef,
      where("cuidador_id", "==", Number(cuidadorId)),
    );

    // Array para armazenar as funções de limpeza (unsubscribe) dos remédios de cada paciente
    let unsubscribesRemedios: (() => void)[] = [];

    const unsubscribeVinculos = onSnapshot(
      qVinculos,
      (snapshot) => {
        const listaPacientes: Paciente[] = [];
        const idsAdicionados = new Set<number>(); // 🔥 Conjunto para rastrear IDs únicos

        snapshot.forEach((doc) => {
          const dados = doc.data();
          if (dados.idoso_id) {
            let idIdoso = parseInt(String(dados.idoso_id), 10);

            // Se for um NaN legado do banco e houver o 'id_remoto' salvo, usamos como backup
            if (isNaN(idIdoso) && dados.id_remoto) {
              idIdoso = parseInt(String(dados.id_remoto), 10);
            }

            // Se ainda assim for NaN (como o documento corrompido da imagem), ignora o registro para não quebrar a lista
            if (isNaN(idIdoso)) {
              console.warn(
                `[Aviso] Ignorando idoso_id inválido (${dados.idoso_id}) no documento: ${doc.id}`,
              );
              return;
            }

            // Só adiciona na lista se esse ID de idoso já não tiver entrado
            if (!idsAdicionados.has(idIdoso)) {
              idsAdicionados.add(idIdoso);

              listaPacientes.push({
                id: idIdoso,
                nome: dados.idoso_nome || t("cuidador.pacientes.semNome"),
              });
            }
          }
        });

        setPacientes(listaPacientes);
        setCarregando(false);

        if (listaPacientes.length === 0) {
          setErro(t("cuidador.alertas.nenhumPacienteVinculado"));
          // Limpa escutas anteriores se a lista esvaziar
          unsubscribesRemedios.forEach((unsub) => unsub());
          return;
        }

        setErro("");

        // --- Atualiza as escutas de remédios em tempo real para os novos pacientes encontrados ---
        // Limpa escutas antigas antes de criar novas para evitar duplicidade de listeners
        unsubscribesRemedios.forEach((unsub) => unsub());

        console.log(
          `[FirebaseSync] Configurando alertas para ${listaPacientes.length} paciente(s).`,
        );

        unsubscribesRemedios = listaPacientes.map((paciente) => {
          const qHistorico = query(
            collection(db, "historico_medicamentos"),
            where("idoso_id", "==", paciente.id),
          );

          return onSnapshot(qHistorico, (snapshotHistorico) => {
            snapshotHistorico.docChanges().forEach((change) => {
              if (change.type === "added") {
                const dados = change.doc.data();

                // Tratamento seguro do Timestamp do Firestore
                let timestampFirebase: number | null = null;
                if (dados.criado_em?.toDate) {
                  timestampFirebase = dados.criado_em.toDate().getTime();
                } else if (dados.criado_em?.seconds) {
                  timestampFirebase = dados.criado_em.seconds * 1000;
                }

                const agora = new Date().getTime();

                // Janela de 15 segundos para pegar apenas os registros novos em tempo real
                if (
                  timestampFirebase &&
                  Math.abs(agora - timestampFirebase) < 15000
                ) {
                  console.log(
                    `[Alerta Remoto] Nova dose de ${paciente.nome}: ${dados.medicamento_nome}`,
                  );

                  enviarNotificacaoNativa(
                    "ALERTA_DOSE",
                    dados.mensagem ||
                      `O idoso tomou o medicamento ${dados.medicamento_nome}.`,
                  );
                }
              }
            });
          });
        });
      },
      (error) => {
        console.error("Erro ao escutar pacientes no Firebase: ", error);
        setErro(t("cuidador.alertas.erroCarregarPacientesTempoReal"));
        setCarregando(false);
      },
    );

    // Limpa absolutamente tudo ao desmontar a tela
    return () => {
      console.log("[FirebaseSync] Cancelando todas as escutas ativas.");
      unsubscribeVinculos();
      unsubscribesRemedios.forEach((unsub) => unsub());
    };
  }, [cuidadorId, t]);

  const abrirPaciente = (paciente: Paciente) => {
    router.push({
      pathname: "./DadosPaciente",
      params: { pacienteId: paciente.id, paciente: paciente.nome, cuidadorId },
    });
  };

  const abrirCameraVinculo = () => {
    router.push("/vincular");
  };

  const renderPaciente = ({ item }: { item: Paciente }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => abrirPaciente(item)}
    >
      <View style={styles.cardTopo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>
            {item.nome ? item.nome.charAt(0).toUpperCase() : "P"}
          </Text>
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
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.titulo}>Meus Pacientes</Text>
        </View>
      </View>

      <Text style={styles.subtitulo}>
        Confira abaixo os pacientes vinculados à sua conta.
      </Text>

      <View style={{ flex: 1 }}>
        {carregando ? (
          <View style={styles.centro}>
            <ActivityIndicator size="large" color="#0A4C97" />
            <Text style={styles.textoInfo}>Carregando em tempo real...</Text>
          </View>
        ) : erro ? (
          <View style={styles.centro}>
            <Text style={styles.textoErro}>{erro}</Text>
            <Text style={styles.textoDica}>
              Toque no botão abaixo para escanear um código QR e vincular um
              novo paciente.
            </Text>
          </View>
        ) : (
          <View style={styles.listaWrapper}>
            <FlatList
              data={pacientes}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderPaciente}
              contentContainerStyle={styles.lista}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}

        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={abrirCameraVinculo}
        >
          <Ionicons name="qr-code" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      <BarraNavegacaoCuidador />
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
  titulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0F0F0F",
    marginLeft: 12,
  },
  subtitulo: {
    paddingHorizontal: 24,
    paddingTop: 18,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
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
  centro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  textoInfo: { marginTop: 12, color: "#6B7280", fontSize: 15 },
  textoErro: {
    color: "#EF4444",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 16,
  },
  textoDica: {
    color: "#9CA3AF",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 16,
  },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 90,
    backgroundColor: "#7B61FF",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
