import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../src/RemedioJa/contexts/TemaContext";
import { UserService } from "../src/RemedioJa/database/databaseService";

type TipoVinculo = "cuidador" | "medico" | null;

const CHAVES: Record<NonNullable<TipoVinculo>, string> = {
  cuidador: "@dados_cuidador",
  medico: "@dados_medico",
};

const SCAN_JANELA = 250;
const SCAN_CANTO = 24;

export default function VincularScreen() {
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const [permission, requestPermission] = useCameraPermissions();

  // Estados de controle de perfil
  const [perfilLogado, setPerfilLogado] = useState<
    "idoso" | "cuidador" | "medico" | null
  >(null);
  const [usuarioAtual, setUsuarioAtual] = useState<any>(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true); // GATILHO CONTRA TELA BRANCA

  const [tipoSelecionado, setTipoSelecionado] = useState<TipoVinculo>(null);
  const [modoEntrada, setModoEntrada] = useState<"qr" | "codigo" | null>(null);
  const [codigo, setCodigo] = useState("");
  const [processando, setProcessando] = useState(false);
  const [scanAtivo, setScanAtivo] = useState(true);

  const fs = (b: number) => b * escalaFonte;

  // Carrega e identifica quem está usando o aplicativo
  useEffect(() => {
    const checarSessao = async () => {
      try {
        const json = await AsyncStorage.getItem("@sessao_ativa");
        if (json) {
          const usuario = JSON.parse(json);
          setPerfilLogado(usuario.tipo); // 'idoso' ou 'cuidador'
          setUsuarioAtual(usuario);

          // Se for Cuidador logado, o "alvo" do vínculo é o idoso (usa a chave de cuidador no banco)
          if (usuario.tipo === "cuidador") {
            setTipoSelecionado("cuidador");
          }
        }
      } catch (e) {
        console.error("Erro ao ler sessão na tela Vincular", e);
      } finally {
        setCarregandoSessao(false); // Fim do carregamento
      }
    };
    checarSessao();
  }, []);

  const processarCodigo = async (raw: string) => {
    if (processando || !tipoSelecionado) return;
    setProcessando(true);
    setScanAtivo(false);

    const limpo = raw.trim().toUpperCase();

    // ── 1. Fluxo Novo: Vínculo via Banco SQLite (Formato RJ-XXXXXX) ──
    if (/^RJ-[A-Z0-9]{6}$/.test(limpo)) {
      try {
        if (!usuarioAtual) {
          Alert.alert("Erro", "Você precisa estar logado.", [
            {
              text: "OK",
              onPress: () => {
                setProcessando(false);
                setScanAtivo(true);
              },
            },
          ]);
          return;
        }

        let resultado;

        if (perfilLogado === "cuidador") {
          console.log(
            `[Vincular] Cuidador logado tentando ler o código do Paciente: ${limpo}`,
          );
          resultado = await UserService.vincularCuidador(
            limpo,
            usuarioAtual.id,
          );
        } else {
          if (tipoSelecionado === "cuidador") {
            console.log(
              `[Vincular] Idoso logado tentando vincular código do Cuidador: ${limpo}`,
            );
            resultado = await UserService.vincularCuidador(
              limpo,
              usuarioAtual.id,
            );
          } else {
            console.log(
              `[Vincular] Idoso logado tentando vincular código do Médico: ${limpo}`,
            );
            resultado = await UserService.vincularMedico(
              limpo,
              usuarioAtual.id,
            );
          }
        }

        Alert.alert(resultado.ok ? "Vinculado!" : "Erro", resultado.mensagem, [
          {
            text: "OK",
            onPress: () => {
              if (resultado.ok) {
                router.back();
              } else {
                setProcessando(false);
                setScanAtivo(true);
              }
            },
          },
        ]);
      } catch (error) {
        console.error("Erro ao criar vínculo:", error);
        Alert.alert(
          "Erro",
          "Não foi possível criar o vínculo no banco local.",
          [
            {
              text: "OK",
              onPress: () => {
                setProcessando(false);
                setScanAtivo(true);
              },
            },
          ],
        );
      }
      return;
    }

    // ── 2. Fluxo Legado: QR Code estruturado em String/JSON ──
    try {
      let dados: Record<string, string> & {
        id?: string;
        codigo?: string;
        nome?: string;
      } = {};

      try {
        dados = JSON.parse(raw);
      } catch {
        if (!raw.startsWith("REMEDIOJA:")) {
          Alert.alert(
            "Código inválido",
            "Este código não é reconhecido pelo RemédioJá.",
            [
              {
                text: "OK",
                onPress: () => {
                  setProcessando(false);
                  setScanAtivo(true);
                },
              },
            ],
          );
          return;
        }

        const partes = raw.replace("REMEDIOJA:", "").split(":");
        const tipoNoCodigo = partes[0].toLowerCase();

        if (perfilLogado === "idoso" && tipoNoCodigo !== tipoSelecionado) {
          Alert.alert(
            "Tipo incorreto",
            `Este código pertence a um ${tipoNoCodigo === "cuidador" ? "cuidador" : "médico"}. Altere a seleção se necessário.`,
            [
              {
                text: "OK",
                onPress: () => {
                  setProcessando(false);
                  setScanAtivo(true);
                },
              },
            ],
          );
          return;
        }

        partes
          .slice(1)
          .join(":")
          .split("|")
          .forEach((par) => {
            const idx = par.indexOf(":");
            if (idx > -1) {
              const chave = par.slice(0, idx);
              const valor = par.slice(idx + 1);
              dados[chave] = valor;
            }
          });
      }

      if (usuarioAtual) {
        const codigoVinculo = dados.codigo || dados.id || limpo;

        if (perfilLogado === "cuidador") {
          await UserService.vincularCuidador(codigoVinculo, usuarioAtual.id);
        } else {
          if (tipoSelecionado === "cuidador") {
            await UserService.vincularCuidador(codigoVinculo, usuarioAtual.id);
          } else {
            await UserService.vincularMedico(codigoVinculo, usuarioAtual.id);
          }
        }
      }

      await AsyncStorage.setItem(
        CHAVES[tipoSelecionado],
        JSON.stringify(dados),
      );

      const rotuloSucesso =
        perfilLogado === "cuidador"
          ? "Paciente"
          : tipoSelecionado === "cuidador"
            ? "Cuidador"
            : "Médico";

      Alert.alert(
        "Vinculado!",
        `${rotuloSucesso} vinculado com sucesso${dados.nome ? `: ${dados.nome}` : ""}.`,
        [
          {
            text: "OK",
            onPress: () => {
              setProcessando(false);
              setScanAtivo(true);
              router.back();
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Erro",
        "Não foi possível processar este tipo de código e salvar no banco local.",
        [
          {
            text: "OK",
            onPress: () => {
              setProcessando(false);
              setScanAtivo(true);
            },
          },
        ],
      );
    }
  };

  const handleBarCodeScanned = ({ data }: BarcodeScanningResult) => {
    if (!scanAtivo || processando) return;
    processarCodigo(data);
  };

  const confirmarCodigo = () => {
    if (!codigo.trim()) {
      Alert.alert("Atenção", "Digite o código para continuar.");
      return;
    }
    processarCodigo(codigo.trim());
  };

  // Enquanto checa o AsyncStorage, exibe um loading discreto em vez de retornar null bruto
  if (carregandoSessao) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: cores.fundo,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  // Definições visuais dinâmicas
  const cor = tipoSelecionado === "medico" ? "#FF6B35" : "#9B59B6";
  const icone = tipoSelecionado === "medico" ? "medical" : "people";

  const rotuloAlvo =
    perfilLogado === "cuidador"
      ? "Paciente"
      : tipoSelecionado === "cuidador"
        ? "Cuidador"
        : "Médico";

  const tituloPasso2 =
    perfilLogado === "cuidador"
      ? "Vincular novo Paciente"
      : "Como prefere inserir o código?";

  // ── Passo 1: Selecionar o Tipo de Perfil (EXCLUSIVO DO IDOSO) ──
  if (!tipoSelecionado && perfilLogado === "idoso") {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: cores.fundo }]}
      >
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
          <Text
            style={[
              styles.headerTitulo,
              { color: cores.primaria, fontSize: fs(18) },
            ]}
          >
            Vincular Perfil
          </Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.selecaoContainer}>
          <View style={[styles.iconeBg, { backgroundColor: cores.badgeFundo }]}>
            <Ionicons name="qr-code" size={48} color={cores.primaria} />
          </View>
          <Text
            style={[
              styles.selecaoTitulo,
              { color: cores.texto, fontSize: fs(20) },
            ]}
          >
            O que deseja vincular?
          </Text>
          <Text
            style={[
              styles.selecaoSub,
              { color: cores.textoSub, fontSize: fs(14) },
            ]}
          >
            Escaneie o QR code gerado ou insira o código manual enviado pelo seu
            cuidador ou médico.
          </Text>

          {/* Opção Cuidador */}
          <TouchableOpacity
            style={[
              styles.btnTipo,
              { backgroundColor: "#9B59B620", borderColor: "#9B59B6" },
            ]}
            onPress={() => setTipoSelecionado("cuidador")}
            activeOpacity={0.8}
          >
            <View
              style={[styles.btnTipoIcone, { backgroundColor: "#9B59B620" }]}
            >
              <Ionicons name="people" size={32} color="#9B59B6" />
            </View>
            <View style={styles.btnTipoTextos}>
              <Text
                style={[
                  styles.btnTipoLabel,
                  { color: "#9B59B6", fontSize: fs(17) },
                ]}
              >
                Vincular Cuidador
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Familiar, amigo ou profissional que cuida de você
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9B59B6" />
          </TouchableOpacity>

          {/* Opção Médico */}
          <TouchableOpacity
            style={[
              styles.btnTipo,
              { backgroundColor: "#FF6B3520", borderColor: "#FF6B35" },
            ]}
            onPress={() => setTipoSelecionado("medico")}
            activeOpacity={0.8}
          >
            <View
              style={[styles.btnTipoIcone, { backgroundColor: "#FF6B3520" }]}
            >
              <Ionicons name="medical" size={32} color="#FF6B35" />
            </View>
            <View style={styles.btnTipoTextos}>
              <Text
                style={[
                  styles.btnTipoLabel,
                  { color: "#FF6B35", fontSize: fs(17) },
                ]}
              >
                Vincular Médico
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Médico ou especialista responsável pelas receitas
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Se caiu aqui e ainda não tem tipo selecionado (segurança extra se perfil logado for inválido)
  if (!tipoSelecionado) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: cores.fundo,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: cores.texto }}>
          Perfil não identificado para vínculo.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 10 }}
        >
          <Text style={{ color: cores.primaria }}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Passo 2: Escolher o Método de Entrada ──
  if (!modoEntrada) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: cores.fundo }]}
      >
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
            onPress={() => {
              if (perfilLogado === "cuidador") {
                router.back();
              } else {
                setTipoSelecionado(null);
              }
            }}
            style={styles.btnVoltar}
          >
            <Ionicons name="arrow-back" size={24} color={cores.primaria} />
          </TouchableOpacity>
          <Text
            style={[
              styles.headerTitulo,
              { color: cores.primaria, fontSize: fs(18) },
            ]}
          >
            {perfilLogado === "cuidador"
              ? "Adicionar Paciente"
              : "Opções de Vínculo"}
          </Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.selecaoContainer}>
          <View style={[styles.iconeBg, { backgroundColor: cor + "20" }]}>
            <Ionicons name={icone} size={48} color={cor} />
          </View>
          <Text
            style={[
              styles.selecaoTitulo,
              { color: cores.texto, fontSize: fs(20) },
            ]}
          >
            {tituloPasso2}
          </Text>
          {perfilLogado === "cuidador" && (
            <Text
              style={[
                styles.selecaoSub,
                { color: cores.textoSub, fontSize: fs(14), marginBottom: 8 },
              ]}
            >
              Escolha se prefere escanear o QR Code gerado no celular do idoso
              ou digitar a chave de texto.
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.btnTipo,
              { backgroundColor: cor + "15", borderColor: cor },
            ]}
            onPress={() => {
              if (!permission?.granted) {
                requestPermission().then((r) => {
                  if (r.granted) setModoEntrada("qr");
                });
              } else {
                setModoEntrada("qr");
              }
            }}
            activeOpacity={0.8}
          >
            <View
              style={[styles.btnTipoIcone, { backgroundColor: cor + "20" }]}
            >
              <Ionicons name="qr-code" size={32} color={cor} />
            </View>
            <View style={styles.btnTipoTextos}>
              <Text
                style={[styles.btnTipoLabel, { color: cor, fontSize: fs(17) }]}
              >
                Usar Câmera (QR Code)
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Abre a câmera para ler a tela do aparelho do{" "}
                {rotuloAlvo.toLowerCase()}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={cor} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.btnTipo,
              { backgroundColor: cores.fundoCard, borderColor: cores.borda },
            ]}
            onPress={() => setModoEntrada("codigo")}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.btnTipoIcone,
                { backgroundColor: cores.badgeFundo },
              ]}
            >
              <Ionicons name="keypad" size={32} color={cores.primaria} />
            </View>
            <View style={styles.btnTipoTextos}>
              <Text
                style={[
                  styles.btnTipoLabel,
                  { color: cores.primaria, fontSize: fs(17) },
                ]}
              >
                Digitar Código Manual
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Para chaves de texto recebidas por mensagem
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={cores.textoMuted}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Passo 3a: Escaneamento via Câmera (QR) ──
  if (modoEntrada === "qr") {
    if (!permission?.granted) {
      return (
        <SafeAreaView
          style={[styles.container, { backgroundColor: cores.fundo }]}
        >
          <Stack.Screen options={{ headerShown: false }} />
          <View style={styles.semPermissao}>
            <Ionicons name="videocam-off" size={64} color={cores.textoMuted} />
            <Text
              style={[
                styles.semPermissaoTexto,
                { color: cores.texto, fontSize: fs(16) },
              ]}
            >
              Precisamos do acesso à câmera para ler o código.
            </Text>
            <TouchableOpacity
              style={[styles.btnPermissao, { backgroundColor: cores.primaria }]}
              onPress={requestPermission}
            >
              <Text style={[styles.btnPermissaoTexto, { fontSize: fs(15) }]}>
                Ativar Câmera
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setModoEntrada(null)}
              style={{ marginTop: 16 }}
            >
              <Text style={{ color: cores.textoMuted, fontSize: fs(14) }}>
                Voltar às opções
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <Stack.Screen options={{ headerShown: false }} />
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          onBarcodeScanned={scanAtivo ? handleBarCodeScanned : undefined}
        />

        <View style={styles.scanOverlay} pointerEvents="none">
          <View style={styles.scanTop} />
          <View style={styles.scanMeio}>
            <View style={styles.scanLado} />
            <View style={styles.scanJanela}>
              <View
                style={[
                  styles.scanCanto,
                  styles.scanCantoTL,
                  { borderColor: cor },
                ]}
              />
              <View
                style={[
                  styles.scanCanto,
                  styles.scanCantoTR,
                  { borderColor: cor },
                ]}
              />
              <View
                style={[
                  styles.scanCanto,
                  styles.scanCantoBL,
                  { borderColor: cor },
                ]}
              />
              <View
                style={[
                  styles.scanCanto,
                  styles.scanCantoBR,
                  { borderColor: cor },
                ]}
              />
            </View>
            <View style={styles.scanLado} />
          </View>
          <View style={styles.scanBottom} />
        </View>

        <SafeAreaView style={styles.scanControles} pointerEvents="box-none">
          <TouchableOpacity
            style={styles.scanBtnVoltar}
            onPress={() => setModoEntrada(null)}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.scanInfo}>
            <Ionicons name={icone} size={20} color={cor} />
            <Text style={[styles.scanInfoTexto, { fontSize: fs(14) }]}>
              Escaneando {rotuloAlvo} — Centralize o QR code acima
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Passo 3b: Entrada de Texto Manual ──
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
          onPress={() => setModoEntrada(null)}
          style={styles.btnVoltar}
        >
          <Ionicons name="arrow-back" size={24} color={cores.primaria} />
        </TouchableOpacity>
        <Text
          style={[
            styles.headerTitulo,
            { color: cores.primaria, fontSize: fs(18) },
          ]}
        >
          Inserir Chave
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.codigoContainer}>
          <View style={[styles.iconeBg, { backgroundColor: cor + "20" }]}>
            <Ionicons name="keypad" size={40} color={cor} />
          </View>
          <Text
            style={[
              styles.selecaoTitulo,
              { color: cores.texto, fontSize: fs(18) },
            ]}
          >
            Digite a chave identificadora do {rotuloAlvo.toLowerCase()}
          </Text>
          <Text
            style={[
              styles.selecaoSub,
              { color: cores.textoSub, fontSize: fs(13) },
            ]}
          >
            Insira o código enviado (Exemplo: RJ-ABC123) para vincular à sua
            conta.
          </Text>

          <View
            style={[
              styles.inputCodigo,
              {
                backgroundColor: cores.fundoCard,
                borderColor: cor,
                alignItems: "center",
              },
            ]}
          >
            <Ionicons
              name="key-outline"
              size={20}
              color={cor}
              style={{ marginRight: 10 }}
            />
            <TextInput
              style={[
                styles.inputCodigoTexto,
                { color: cores.texto, fontSize: fs(16) },
              ]}
              value={codigo}
              onChangeText={setCodigo}
              placeholder="Digite o código aqui"
              placeholderTextColor={cores.textoMuted}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.btnConfirmar,
              { backgroundColor: cor },
              processando && { opacity: 0.6 },
            ]}
            onPress={confirmarCodigo}
            disabled={processando}
          >
            <Ionicons name="checkmark-circle" size={22} color="white" />
            <Text style={[styles.btnConfirmarTexto, { fontSize: fs(16) }]}>
              {processando
                ? "Validando Chave..."
                : `Confirmar Vínculo de ${rotuloAlvo}`}
            </Text>
          </TouchableOpacity>
        </View>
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
  headerTitulo: { fontWeight: "bold" },
  selecaoContainer: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  iconeBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  selecaoTitulo: { fontWeight: "bold", textAlign: "center" },
  selecaoSub: { textAlign: "center", lineHeight: 20, paddingHorizontal: 8 },
  btnTipo: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 16,
    gap: 14,
  },
  btnTipoIcone: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  btnTipoTextos: { flex: 1 },
  btnTipoLabel: { fontWeight: "700" },
  btnTipoSub: { marginTop: 2 },
  scanOverlay: { ...StyleSheet.absoluteFillObject },
  scanTop: { flex: 1, backgroundColor: "#00000088" },
  scanMeio: { flexDirection: "row", height: SCAN_JANELA },
  scanLado: { flex: 1, backgroundColor: "#00000088" },
  scanJanela: { width: SCAN_JANELA, height: SCAN_JANELA },
  scanBottom: { flex: 1, backgroundColor: "#00000088" },
  scanCanto: {
    position: "absolute",
    width: SCAN_CANTO,
    height: SCAN_CANTO,
    borderWidth: 3,
  },
  scanCantoTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  scanCantoTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  scanCantoBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  scanCantoBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  scanControles: { position: "absolute", top: 0, left: 0, right: 0 },
  scanBtnVoltar: {
    margin: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#00000066",
    justifyContent: "center",
    alignItems: "center",
  },
  scanInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#000000AA",
    marginHorizontal: 16,
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scanInfoTexto: { color: "white", fontWeight: "600" },
  semPermissao: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    padding: 32,
  },
  semPermissaoTexto: { fontWeight: "600", textAlign: "center" },
  btnPermissao: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  btnPermissaoTexto: { color: "white", fontWeight: "bold" },
  codigoContainer: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  inputCodigo: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 2,
    paddingHorizontal: 16,
    width: "100%",
    height: 60,
  },
  inputCodigoTexto: { flex: 1 },
  btnConfirmar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    paddingVertical: 16,
    width: "100%",
    gap: 8,
    marginTop: 8,
  },
  btnConfirmarTexto: { color: "white", fontWeight: "bold" },
});
