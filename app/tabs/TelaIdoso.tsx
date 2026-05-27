import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { useFocusEffect, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useCallback, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import BarraNavegacao from "../../src/RemedioJa/components/BarraNavegacao";
import Calendario from "../../src/RemedioJa/components/Calendario";
import HeaderPerfil from "../../src/RemedioJa/components/HeaderPerfil";
import { UserService } from "../../src/RemedioJa/database/databaseService";
import { MedicamentoService } from "../../src/RemedioJa/database/medicamento_db";
import { FirebaseSyncService } from "../../src/RemedioJa/services/FirebaseSyncService";

const TelaIdoso = () => {
  const router = useRouter();

  // --- ESTADOS ---
  const [nomeIdoso, setNomeIdoso] = useState("Usuário");
  const [idosoId, setIdosoId] = useState<number | null>(null);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [remedios, setRemedios] = useState<any[]>([]);
  const [perfilFoto, setPerfilFoto] = useState<string | null>(null);
  const [nomePlano, setNomePlano] = useState<string>("Gratuito");

  // --- BUSCA DE DADOS NO BANCO ---
  // --- BUSCA DE DADOS NO BANCO ---
  const carregarDados = useCallback(async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@sessao_ativa");

      if (jsonValue !== null) {
        const usuarioLogado = JSON.parse(jsonValue);

        if (usuarioLogado?.id) {
          setNomeIdoso(usuarioLogado.nome);
          setIdosoId(usuarioLogado.id);
          setPerfilFoto(
            usuarioLogado.foto_perfil || usuarioLogado.foto || null,
          );
          setNomePlano(usuarioLogado.plano || "Gratuito");

          // 3. Busca a lista de remédios usando o ID real do usuário
          console.log(
            `[TelaIdoso] Buscando remédios no banco para o Idoso ID: ${usuarioLogado.id}`,
          );
          const dados = await MedicamentoService.getByIdoso(usuarioLogado.id);

          // 👇 LOG CRÍTICO PARA DETECTAR O HYABAK 👇
          console.log(
            "[TelaIdoso] Retorno bruto do SQLite:",
            JSON.stringify(dados, null, 2),
          );

          setRemedios(dados);
        }
      } else {
        console.log("Nenhum usuário logado encontrado no AsyncStorage");
        setNomeIdoso("Usuário não identificado");
      }
    } catch (error) {
      console.error("Erro ao carregar dados do AsyncStorage:", error);
      setNomeIdoso("Erro ao carregar");
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [carregarDados]),
  );

  // --- ALTERNAR STATUS E SALVAR NO BANCO ---
  const alternarTomado = async (id: number, horario: string) => {
    const remedio = remedios.find((r) => r.id === id && r.horario === horario);
    if (!remedio) return;

    const novoStatus = !remedio.tomado;

    try {
      await MedicamentoService.updateStatusTomado(id, horario, novoStatus);

      // Atualiza apenas o item específico que tem aquele ID E aquele HORÁRIO
      setRemedios((prev) =>
        prev.map((r) =>
          r.id === id && r.horario === horario
            ? { ...r, tomado: novoStatus }
            : r,
        ),
      );

      if (novoStatus === true) {
        console.log(
          `[FirebaseSync] Disparando alerta de configuração para o medicamento: ${remedio.nome}`,
        );
        await FirebaseSyncService.dispararAlertaCuidador({
          idosoId: String(idosoId || 1),
          medicamentoNome: remedio.nome,
          dosagem: `${remedio.dosagem} ${remedio.unidade || "UN"}`,
          horarioPlanejado: remedio.horario,
        });
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar o status.");
    }
  };

  // --- FUNÇÃO PARA EXCLUIR ---
  const excluirRemedio = (id: number) => {
    Alert.alert("Excluir", "Deseja remover este remédio?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await MedicamentoService.delete(id);
            setRemedios((prev) => prev.filter((r) => r.id !== id));
          } catch (e) {
            Alert.alert("Erro", "Não foi possível excluir.");
          }
        },
      },
    ]);
  };

  // --- FUNÇÃO PARA EDITAR ---
  const editarRemedio = (id: number) => {
    router.push({
      pathname: "./novo-remedio",
      params: { id: id, modo: "editar" },
    });
  };

  const exportarBanco = async () => {
    try {
      const baseDir = (FileSystem as any).documentDirectory;
      const dbUri = `${baseDir}SQLite/remedioja_v6.db`;

      console.log("DEBUG - PROCURANDO EM:", dbUri);

      const info = await FileSystem.getInfoAsync(dbUri);

      if (info.exists) {
        console.log("✅ ARQUIVO ENCONTRADO! Abrindo menu de compartilhar...");
        await Sharing.shareAsync(dbUri);
      } else {
        console.log("❌ ARQUIVO NÃO EXISTE NO CAMINHO ACIMA.");
        Alert.alert(
          "Aviso",
          "O banco ainda não foi criado. Cadastre um remédio primeiro!",
        );
      }
    } catch (error) {
      console.error("Erro técnico:", error);
    }
  };

  // TRAVA 1: LIMITE DE 2 REMÉDIOS
  const handleAdicionarRemedio = () => {
    const quantidadeRemediosUnicos = new Set(remedios.map((r) => r.id)).size;

    //Regra para o Plano Gratuito
    if (nomePlano === "Gratuito" && quantidadeRemediosUnicos >= 2) {
      Alert.alert(
        "Limite Atingido 🔒",
        "O plano atual permite cadastrar até 2 medicamentos. Faça um upgrade de plano para liberar mais cadastros!",
        [
          { text: "Ver Planos", onPress: () => router.push("../TelaPlanos") },
          { text: "Agora não", style: "cancel" },
        ],
      );
      return;
    }

    //Regra para o Plano Base
    if (nomePlano === "Base" && quantidadeRemediosUnicos >= 3) {
      Alert.alert(
        "Limite Atingido 🔒",
        "O plano atual permite cadastrar até 3 medicamentos. Faça um upgrade de plano para liberar mais cadastros!",
        [
          { text: "Ver Planos", onPress: () => router.push("../TelaPlanos") },
          { text: "Agora não", style: "cancel" },
        ],
      );
      return;
    }

    //Regra para o Plano Premium
    if (nomePlano === "Premium" && quantidadeRemediosUnicos >= 4) {
      Alert.alert(
        "Limite Atingido 🔒",
        "O plano atual permite cadastrar até 4 medicamentos. Faça um upgrade de plano para liberar cadastros ilimitados!",
        [
          { text: "Ver Planos", onPress: () => router.push("../TelaPlanos") },
          { text: "Agora não", style: "cancel" },
        ],
      );
      return;
    }

    setModalVisivel(true);
  };

  // TRAVA 2: BOTÃO SOS
  const handleSOS = () => {
    if (nomePlano === "Gratuito" || nomePlano === "Base") {
      Alert.alert(
        "Recurso Bloqueado 🔒",
        "O botão de Emergência (SOS) está disponível a partir do plano Premium.",
        [
          { text: "Ver Planos", onPress: () => router.push("../TelaPlanos") },
          { text: "Cancelar", style: "cancel" },
        ],
      );
      return;
    }
    Alert.alert(
      "⚠️ Emergência",
      "Deseja enviar um alerta SOS para seus cuidadores/médicos?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Enviar SOS",
          style: "destructive",
          onPress: async () => {
            if (!idosoId) return;
            try {
              await UserService.acionarSOS(idosoId);
              Alert.alert(
                "SOS Enviado",
                "Seus cuidadores e médicos foram notificados!",
              );
            } catch {
              Alert.alert("Erro", "Não foi possível enviar o SOS.");
            }
          },
        },
      ],
    );
  };

  const isSosBloqueado = nomePlano === "Gratuito" || nomePlano === "Base";

  return (
    <SafeAreaProvider style={styles.container}>
      <HeaderPerfil nome={nomeIdoso} fotoUrl={perfilFoto} plano={nomePlano} />
      <Modal animationType="slide" transparent={true} visible={modalVisivel}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisivel(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Como deseja adicionar?</Text>
              <TouchableOpacity onPress={() => setModalVisivel(false)}>
                <Ionicons name="close-circle" size={30} color="#999" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalOpcoes}>
              <TouchableOpacity
                style={styles.opcaoBotao}
                onPress={() => {
                  setModalVisivel(false);
                  router.push("../novo-remedio");
                }}
              >
                <View
                  style={[styles.iconeCirculo, { backgroundColor: "#003366" }]}
                >
                  <Ionicons name="create" size={30} color="white" />
                </View>
                <Text style={styles.opcaoTexto}>Digitar Manual</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.opcaoBotao}
                onPress={() => {
                  setModalVisivel(false);
                  router.push("../scan");
                }}
              >
                <View
                  style={[styles.iconeCirculo, { backgroundColor: "#28A745" }]}
                >
                  <Ionicons name="camera" size={30} color="white" />
                </View>
                <Text style={styles.opcaoTexto}>Tirar Foto</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Calendario />

        <Text style={styles.tituloPlano}>📋 Plano de hoje</Text>

        {remedios.length === 0 ? (
          <Text style={styles.textoVazio}>Nenhum remédio para hoje.</Text>
        ) : (
          remedios.map((item) => {
            const isTomado = item.tomado === 1 || item.tomado === true;

            return (
              // 👇 Altera dinamicamente o fundo do card para cinza e reduz opacidade se tomado
              <View
                key={`${item.id}-${item.horario}`}
                style={[styles.cardRemedio, isTomado && styles.cardTomadoCinza]}
              >
                <View style={styles.row}>
                  <Ionicons
                    name={item.foto ? "camera" : "medical"}
                    size={22}
                    color={isTomado ? "#757575" : "#003366"}
                  />
                  {/* 👇 Aplica linha riscada (line-through) e cor cinza no texto do remédio */}
                  <Text
                    style={[
                      styles.nomeMedicamento,
                      isTomado && styles.textoTomadoRiscado,
                    ]}
                  >
                    {item.nome}
                  </Text>
                  <Text
                    style={[
                      styles.horario,
                      isTomado && styles.textoTomadoRiscado,
                    ]}
                  >
                    {item.horario}
                  </Text>
                </View>

                <View
                  style={[
                    styles.dosagemBadge,
                    isTomado && styles.dosagemBadgeTomado,
                  ]}
                >
                  <Text
                    style={[
                      styles.textoDosagem,
                      isTomado && styles.textoTomadoRiscado,
                    ]}
                  >
                    {item.dosagem} {item.unidade || "UN"}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.botaoAcao,
                    isTomado ? styles.btnTomado : styles.btnPendente,
                  ]}
                  onPress={() => alternarTomado(item.id, item.horario)}
                >
                  <Ionicons
                    name={isTomado ? "checkbox" : "checkmark-circle"}
                    size={20}
                    color="white"
                  />
                  <Text style={styles.textoBrancoBotao}>
                    {isTomado ? "TOMADO" : "MARCAR COMO TOMADO"}
                  </Text>
                </TouchableOpacity>

                <View style={styles.acoesContainer}>
                  <TouchableOpacity
                    onPress={() => editarRemedio(item.id)}
                    style={styles.botaoEditarExcluir}
                  >
                    <Ionicons name="create" size={18} color="#0081c9" />
                    <Text style={styles.textoBotaoSecundario}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => excluirRemedio(item.id)}
                    style={styles.botaoEditarExcluir}
                  >
                    <Ionicons name="trash" size={18} color="#FF3B30" />
                    <Text style={styles.textoBotaoSecundario}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.btnAdicionarPrincipal}
          onPress={handleAdicionarRemedio}
        >
          <Ionicons name="add-circle" size={24} color="white" />
          <Text style={styles.btnTexto}>ADICIONAR NOVO REMÉDIO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.btnSOS,
            isSosBloqueado && { backgroundColor: "#A1A1A1" },
          ]}
          onPress={handleSOS}
          activeOpacity={0.8}
        >
          <Ionicons name="warning" size={24} color="white" />
          <Text style={styles.btnTexto}>PEDIR AJUDA (EMERGÊNCIA)</Text>
        </TouchableOpacity>
      </View>
      <BarraNavegacao />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5" },
  scrollContent: { paddingBottom: 180 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitulo: { fontSize: 20, fontWeight: "bold", color: "#333" },
  modalOpcoes: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
  opcaoBotao: { alignItems: "center" },
  iconeCirculo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 5,
  },
  opcaoTexto: { fontWeight: "bold", color: "#555" },
  tituloPlano: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003366",
    marginLeft: 20,
    marginVertical: 15,
  },
  cardRemedio: {
    backgroundColor: "white",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 20,
    padding: 15,
    elevation: 2,
  },
  // 👇 Estilo aplicado quando o status for Tomado
  cardTomadoCinza: {
    backgroundColor: "#E5E5E5",
    opacity: 0.65,
    elevation: 0,
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  nomeMedicamento: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
    flex: 1,
    marginLeft: 10,
  },
  horario: { fontSize: 16, fontWeight: "bold", color: "#333" },
  // 👇 Risca e muda a cor dos textos principais para cinza escuro
  textoTomadoRiscado: {
    textDecorationLine: "line-through",
    color: "#757575",
  },
  dosagemBadge: {
    backgroundColor: "#F0F2F5",
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  dosagemBadgeTomado: {
    backgroundColor: "#D6D6D6",
  },
  textoDosagem: { color: "#555" },
  botaoAcao: {
    padding: 12,
    borderRadius: 25,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  btnPendente: { backgroundColor: "#32D74B" },
  btnTomado: { backgroundColor: "#A1A1A1" },
  textoBrancoBotao: { color: "white", fontWeight: "bold", marginLeft: 8 },
  textoVazio: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
    fontSize: 16,
  },
  // Container técnico para alinhar os botões lado a lado de forma limpa
  acoesContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 20,
    marginTop: 5,
    paddingHorizontal: 5,
  },
  botaoEditarExcluir: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  textoBotaoSecundario: {
    fontSize: 16,
    color: "#333",
  },
  footer: { padding: 15, backgroundColor: "transparent" },
  btnAdicionarPrincipal: {
    backgroundColor: "#0081c9",
    padding: 18,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  btnSOS: {
    backgroundColor: "#FF3B30",
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTexto: { color: "white", fontWeight: "bold", marginLeft: 8 },
});

export default TelaIdoso;
