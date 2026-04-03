import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Battery from "expo-battery";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Componente de Status de Bateria
const BateriaStatus = ({
  nivel,
  carregando,
}: {
  nivel: number;
  carregando: boolean;
}) => {
  const isLow = nivel <= 20 && !carregando;
  return (
    <View style={[styles.bateriaTag, isLow && { backgroundColor: "#FF3B30" }]}>
      <Text style={[styles.textoBateria, isLow && { color: "white" }]}>
        {carregando ? "⚡" : "🔋"} {nivel}% -{" "}
        {carregando
          ? "Carregando"
          : isLow
            ? "Conectar carregador"
            : "Bateria OK"}
      </Text>
    </View>
  );
};

const TelaIdoso = () => {
  const navigation = useNavigation<any>();
  const hoje = useMemo(() => new Date(), []);

  // --- ESTADOS ---
  const [modalVisivel, setModalVisivel] = useState(false); // Controle do Modal
  const [nivelBateria, setNivelBateria] = useState<number>(0);
  const [estaCarregando, setEstaCarregando] = useState(false);
  const [remedios, setRemedios] = useState([
    {
      id: 1,
      nome: "Dipirona Sódica",
      horario: "12:00",
      dosagem: "500 mg/mL · 20 gotas",
      estoque: "1 frasco",
      tomado: true,
      tipoAdicao: "manual",
    },
    {
      id: 2,
      nome: "Sinvastatina",
      horario: "18:30",
      dosagem: "5.0 mg · 1 comprimido",
      estoque: "2 comprimidos",
      tomado: false,
      tipoAdicao: "ocr",
    },
  ]);

  // --- LÓGICA DE BATERIA ---
  useEffect(() => {
    let subscription: Battery.Subscription;
    const configurarBateria = async () => {
      const nivel = await Battery.getBatteryLevelAsync();
      const status = await Battery.getBatteryStateAsync();
      setNivelBateria(Math.round(nivel * 100));
      setEstaCarregando(status === Battery.BatteryState.CHARGING);
      subscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
        setNivelBateria(Math.round(batteryLevel * 100));
      });
    };
    configurarBateria();
    return () => subscription?.remove();
  }, []);

  // --- LÓGICA DO CALENDÁRIO ---
  const { semana, dataFormatada } = useMemo(() => {
    const dias = [];
    const nomesDias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const primeiroDiaSemana = new Date(hoje);
    primeiroDiaSemana.setDate(hoje.getDate() - hoje.getDay());
    for (let i = 0; i < 7; i++) {
      const dataTemp = new Date(primeiroDiaSemana);
      dataTemp.setDate(primeiroDiaSemana.getDate() + i);
      dias.push({
        nome: nomesDias[i],
        numero: dataTemp.getDate(),
        isHoje: dataTemp.toDateString() === hoje.toDateString(),
      });
    }
    return {
      semana: dias,
      dataFormatada: hoje.toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
      }),
    };
  }, [hoje]);

  const alternarTomado = (id: number) => {
    setRemedios((prev) =>
      prev.map((r) => (r.id === id ? { ...r, tomado: !r.tomado } : r)),
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- MODAL DE ADIÇÃO --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisivel}
        onRequestClose={() => setModalVisivel(false)}
      >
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
                  navigation.navigate("novo-remedio");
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
                  navigation.navigate("scan");
                }}
              >
                <View
                  style={[styles.iconeCirculo, { backgroundColor: "#28A745" }]}
                >
                  <Ionicons name="camera" size={30} color="white" />
                </View>
                <Text style={styles.opcaoTexto}>Ler Bula (AI)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.perfilContainer}>
            <View style={styles.bordaAvatar}>
              <Image
                source={require("../assets/Image/Foto-Perfil/FOTO (251).jpg")}
                style={styles.avatarImage}
              />
            </View>
            <View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.textoNome}>Leandro</Text>
                <Ionicons name="chevron-down" size={18} color="#0081c9" />
              </View>
              <Text style={styles.subtextoPerfil}>Plano de hoje</Text>
            </View>
          </View>
          <BateriaStatus nivel={nivelBateria} carregando={estaCarregando} />
        </View>

        {/* CALENDÁRIO */}
        <View style={styles.calendarioContainer}>
          <View style={styles.diasSemana}>
            {semana.map((dia, index) => (
              <View key={index} style={styles.diaItem}>
                <Text style={styles.textoDia}>{dia.nome}</Text>
                <View style={dia.isHoje ? styles.diaAtivo : null}>
                  <Text
                    style={[
                      styles.textoNumero,
                      dia.isHoje && styles.textoNumeroAtivo,
                    ]}
                  >
                    {dia.numero}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={styles.hojeTexto}>Hoje, {dataFormatada}</Text>
        </View>

        <Text style={styles.tituloPlano}>📋 Plano de hoje</Text>

        {/* LISTA DE REMÉDIOS */}
        {remedios.map((item) => (
          <View key={item.id} style={styles.cardRemedio}>
            <View style={styles.row}>
              <Ionicons
                name={item.tipoAdicao === "ocr" ? "camera" : "pencil"}
                size={22}
                color="#003366"
              />
              <Text style={styles.nomeMedicamento}>{item.nome}</Text>
              <Text style={styles.horario}>{item.horario}</Text>
            </View>
            <View style={styles.dosagemBadge}>
              <Text style={styles.textoDosagem}>{item.dosagem}</Text>
            </View>
            <View style={styles.alertaEstoque}>
              <Text style={styles.textoAlerta}>⚠️ Estoque: {item.estoque}</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.botaoAcao,
                item.tomado ? styles.btnTomado : styles.btnPendente,
              ]}
              onPress={() => alternarTomado(item.id)}
            >
              <Ionicons name="checkmark-circle" size={20} color="white" />
              <Text style={styles.textoBrancoBotao}>
                {item.tomado ? "TOMADO" : "MARCAR COMO TOMADO"}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* RODAPÉ COM BOTÃO ÚNICO */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.btnAdicionarPrincipal}
          onPress={() => setModalVisivel(true)}
        >
          <Ionicons name="add-circle" size={24} color="white" />
          <Text style={styles.btnTexto}>ADICIONAR NOVO REMÉDIO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSOS}
          onPress={() => Alert.alert("Emergência", "Ajuda enviada!")}
        >
          <Ionicons name="warning" size={24} color="white" />
          <Text style={styles.btnTexto}>PEDIR AJUDA (EMERGÊNCIA)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#dadde0" },
  scrollContent: { paddingBottom: 180 },
  header: {
    backgroundColor: "#daadde0",
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  perfilContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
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
    color: "#0081c9",
    fontSize: 22,
    fontWeight: "bold",
    marginRight: 5,
  },
  subtextoPerfil: { color: "#0081c9", fontSize: 16, fontWeight: "bold" },
  bateriaTag: {
    backgroundColor: "#F9F10E",
    padding: 5,
    borderRadius: 5,
    alignSelf: "flex-start",
  },
  textoBateria: { fontWeight: "bold", fontSize: 12 },

  // Estilos do Modal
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

  calendarioContainer: {
    backgroundColor: "white",
    paddingVertical: 15,
    borderRadius: 21,
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 15,
    elevation: 4,
  },
  diasSemana: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  diaItem: { alignItems: "center" },
  textoDia: { color: "#999", fontSize: 12 },
  textoNumero: { fontSize: 16, fontWeight: "bold", color: "#333" },
  diaAtivo: {
    backgroundColor: "#0081C9",
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  textoNumeroAtivo: { color: "white" },
  hojeTexto: {
    textAlign: "center",
    color: "#0081C9",
    fontWeight: "bold",
    fontSize: 15,
  },
  tituloPlano: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#003366",
    marginLeft: 20,
    marginVertical: 10,
  },
  cardRemedio: {
    backgroundColor: "white",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 20,
    padding: 15,
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  nomeMedicamento: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003366",
    flex: 1,
    marginLeft: 10,
  },
  horario: { fontSize: 16, fontWeight: "bold" },
  dosagemBadge: {
    backgroundColor: "#F0F2F5",
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  textoDosagem: { color: "#555" },
  alertaEstoque: {
    backgroundColor: "#F9F10E",
    padding: 6,
    borderRadius: 10,
    marginBottom: 15,
  },
  textoAlerta: { fontWeight: "bold", fontSize: 13 },
  botaoAcao: {
    padding: 12,
    borderRadius: 25,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnPendente: { backgroundColor: "#32D74B" },
  btnTomado: { backgroundColor: "#888" },
  textoBrancoBotao: { color: "white", fontWeight: "bold", marginLeft: 5 },

  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 15,
    backgroundColor: "#DDE3ED",
  },
  btnAdicionarPrincipal: {
    backgroundColor: "#0081c9",
    padding: 18,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 3,
  },
  btnSOS: {
    backgroundColor: "#FF2D55",
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTexto: { color: "white", fontWeight: "bold", marginLeft: 8 },
});

export default TelaIdoso;
