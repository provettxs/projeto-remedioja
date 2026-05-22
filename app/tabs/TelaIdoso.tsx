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
  const carregarDados = useCallback(async () => {
    try {
      // 1. Busca os dados da sessão salvos no login
      const jsonValue = await AsyncStorage.getItem("@sessao_ativa");

      if (jsonValue !== null) {
        const usuarioLogado = JSON.parse(jsonValue);

        if (usuarioLogado?.id) {
          // 2. Atualiza o estado com o nome real
          setNomeIdoso(usuarioLogado.nome);
          setIdosoId(usuarioLogado.id);
          setPerfilFoto(
            usuarioLogado.foto_perfil || usuarioLogado.foto || null,
          );
          setNomePlano(usuarioLogado.plano || "Gratuito");

          // 3. Busca a lista de remédios usando o ID real do usuário
          const dados = await MedicamentoService.getByIdoso(usuarioLogado.id);
          setRemedios(dados);
        }
      } else {
        // Caso não encontre a sessão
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
      await MedicamentoService.updateStatusTomado(id, novoStatus);

      // Atualiza apenas o item específico que tem aquele ID E aquele HORÁRIO
      setRemedios((prev) =>
        prev.map((r) =>
          r.id === id && r.horario === horario
            ? { ...r, tomado: novoStatus }
            : r,
        ),
      );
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
                    { text: "Agora não", style: "cancel" }
                ]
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
                    { text: "Agora não", style: "cancel" }
                ]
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
                    { text: "Agora não", style: "cancel" }
                ]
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
                    { text: "Cancelar", style: "cancel" }
                ]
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
          remedios.map((item) => (
            <View key={`${item.id}-${item.horario}`} style={styles.cardRemedio}>
              <View style={styles.row}>
                <Ionicons
                  name={item.foto ? "camera" : "medical"}
                  size={22}
                  color="#003366"
                />
                <Text style={styles.nomeMedicamento}>{item.nome}</Text>
                <Text style={styles.horario}>{item.horario}</Text>
              </View>

              <View style={styles.dosagemBadge}>
                <Text style={styles.textoDosagem}>
                  {item.dosagem} {item.unidade || "UN"}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.botaoAcao,
                  item.tomado ? styles.btnTomado : styles.btnPendente,
                ]}
                onPress={() => alternarTomado(item.id, item.horario)}
              >
                <Ionicons
                  name={item.tomado ? "checkbox" : "checkmark-circle"}
                  size={20}
                  color="white"
                />
                <Text style={styles.textoBrancoBotao}>
                  {item.tomado ? "TOMADO" : "MARCAR COMO TOMADO"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => editarRemedio(item.id)}
                style={{ padding: 5, marginLeft: 5 }}
              >
                <Text
                  style={{
                    position: "absolute",
                    left: 30,
                    top: 0,
                    fontSize: 18,
                    color: "#000000",
                  }}
                >
                  Editar
                </Text>
                <Ionicons name="create" size={20} color="#0081c9" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => excluirRemedio(item.id)}
                style={{ padding: 5, marginLeft: 5 }}
              >
                <Text
                  style={{
                    position: "absolute",
                    left: 30,
                    top: 0,
                    fontSize: 18,
                    color: "#000000",
                  }}
                >
                  Excluir
                </Text>
                <Ionicons name="trash" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
          {/* BOTÃO DE ADICIONAR REMÉDIO */}
          <TouchableOpacity
              style={styles.btnAdicionarPrincipal}
              onPress={handleAdicionarRemedio}
          >
              <Ionicons name="add-circle" size={24} color="white" />
              <Text style={styles.btnTexto}>ADICIONAR NOVO REMÉDIO</Text>
          </TouchableOpacity>

          {/* BOTÃO SOS */}
          <TouchableOpacity
              style={[
                  styles.btnSOS,
                  isSosBloqueado && { backgroundColor: "#A1A1A1" } 
              ]}
              onPress={handleSOS}
              activeOpacity={0.8}
          >
              <Ionicons name="warning" size={24} color="white" />
              <Text style={styles.btnTexto}>PEDIR AJUDA (EMERGÊNCIA)</Text>
          </TouchableOpacity>

        {/*<TouchableOpacity
          onPress={exportarBanco}
          style={{
            backgroundColor: "#6c757d",
            padding: 10,
            borderRadius: 10,
            marginHorizontal: 40,
            marginTop: 20,
            alignItems: "center",
            opacity: 0.8,
          }}
        >
           <Text style={{ color: "white", fontSize: 12, fontWeight: "bold" }}>
            🛠️ EXPORTAR SQLITE PARA DEBUG
          </Text>
        </TouchableOpacity>*/}
      </View>
      <BarraNavegacao />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f2f5" },
  scrollContent: { paddingBottom: 180 },
  header: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 5,
  },
  perfilContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  bordaAvatar: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    borderWidth: 3,
    borderColor: "#0081c9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  avatarImage: { width: 55, height: 55, borderRadius: 27 },
  textoNome: {
    color: "#333",
    fontSize: 22,
    fontWeight: "bold",
    marginRight: 5,
    flexShrink: 1,
  },
  subtextoPerfil: { color: "#666", fontSize: 16 },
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
  row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  nomeMedicamento: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
    flex: 1,
    marginLeft: 10,
  },
  horario: { fontSize: 16, fontWeight: "bold", color: "#333" },
  dosagemBadge: {
    backgroundColor: "#F0F2F5",
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  textoDosagem: { color: "#555" },
  botaoAcao: {
    padding: 12,
    borderRadius: 25,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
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

  badgePlano: {
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  textoBadgePlano: {
    fontSize: 10,
    fontWeight: "bold",
  },

  textosPerfil: {
    flex: 1,
    marginLeft: 5,
  },
  btnPlanoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    marginTop: 15,
    gap: 8,
  },
});

export default TelaIdoso;
