import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

export default function VincularScreen() {
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const [permission, requestPermission] = useCameraPermissions();
  const [tipoSelecionado, setTipoSelecionado] = useState<TipoVinculo>(null);
  const [modoEntrada, setModoEntrada] = useState<"qr" | "codigo" | null>(null);
  const [codigo, setCodigo] = useState("");
  const [processando, setProcessando] = useState(false);
  const [scanAtivo, setScanAtivo] = useState(true);

  const fs = (b: number) => b * escalaFonte;

  const processarCodigo = async (raw: string) => {
    if (processando || !tipoSelecionado) return;
    setProcessando(true);
    setScanAtivo(false);

    const limpo = raw.trim().toUpperCase();

    // Formato RJ-XXXXXX: vínculo real via banco SQLite
    if (/^RJ-[A-Z0-9]{6}$/.test(limpo)) {
      try {
        const json = await AsyncStorage.getItem("@sessao_ativa");
        if (!json) {
          Alert.alert("Erro", "Você precisa estar logado.", [
            { text: "OK", onPress: () => { setProcessando(false); setScanAtivo(true); } },
          ]);
          return;
        }
        const usuario = JSON.parse(json);
        const resultado = await UserService.vincularCuidador(limpo, usuario.id);
        Alert.alert(
          resultado.ok ? "Vinculado!" : "Erro",
          resultado.mensagem,
          [{ text: "OK", onPress: () => resultado.ok ? router.back() : (() => { setProcessando(false); setScanAtivo(true); })() }],
        );
      } catch {
        Alert.alert("Erro", "Não foi possível criar o vínculo.", [
          { text: "OK", onPress: () => { setProcessando(false); setScanAtivo(true); } },
        ]);
      }
      return;
    }

    // Formato legado: JSON ou "REMEDIOJA:tipo:..."
    try {
      let dados: Record<string, string>;
      try {
        dados = JSON.parse(raw);
      } catch {
        if (!raw.startsWith("REMEDIOJA:")) {
          Alert.alert("Código inválido", "Este QR code não é do RemédioJá.", [
            { text: "OK", onPress: () => { setProcessando(false); setScanAtivo(true); } },
          ]);
          return;
        }
        const partes = raw.replace("REMEDIOJA:", "").split(":");
        const tipo = partes[0];
        if (tipo !== tipoSelecionado) {
          Alert.alert(
            "Tipo incorreto",
            `Este código é de ${tipo === "cuidador" ? "cuidador" : "médico"}. Selecione o tipo correto.`,
            [{ text: "OK", onPress: () => { setProcessando(false); setScanAtivo(true); } }],
          );
          return;
        }
        dados = {};
        partes.slice(1).join(":").split("|").forEach((par) => {
          const idx = par.indexOf(":");
          if (idx > -1) dados[par.slice(0, idx)] = par.slice(idx + 1);
        });
      }
      await AsyncStorage.setItem(CHAVES[tipoSelecionado], JSON.stringify(dados));
      const rotulo = tipoSelecionado === "cuidador" ? "Cuidador" : "Médico";
      Alert.alert(
        "Vinculado!",
        `${rotulo} vinculado com sucesso${dados.nome ? `: ${dados.nome}` : ""}.`,
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch {
      Alert.alert("Erro", "Não foi possível processar o código.", [
        { text: "OK", onPress: () => { setProcessando(false); setScanAtivo(true); } },
      ]);
    }
  };

  const confirmarCodigo = () => {
    if (!codigo.trim()) {
      Alert.alert("Atenção", "Digite o código.");
      return;
    }
    processarCodigo(codigo.trim());
  };

  // ── Passo 1: selecionar tipo ──────────────────────────────────────────────
  if (!tipoSelecionado) {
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
            Vincular via QR Code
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
            Escaneie o QR code gerado pelo cuidador ou médico, ou insira o
            código manualmente.
          </Text>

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
                Cuidador
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Familiar, amigo ou profissional de saúde
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9B59B6" />
          </TouchableOpacity>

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
                Médico
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Médico responsável pelo acompanhamento
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cor = tipoSelecionado === "cuidador" ? "#9B59B6" : "#FF6B35";
  const icone = tipoSelecionado === "cuidador" ? "people" : "medical";
  const rotulo = tipoSelecionado === "cuidador" ? "Cuidador" : "Médico";

  // ── Passo 2: escolher modo ────────────────────────────────────────────────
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
            onPress={() => setTipoSelecionado(null)}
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
            Vincular {rotulo}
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
            Como deseja inserir o código?
          </Text>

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
                Escanear QR Code
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Use a câmera para ler o código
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
                Inserir Código
              </Text>
              <Text
                style={[
                  styles.btnTipoSub,
                  { color: cores.textoSub, fontSize: fs(13) },
                ]}
              >
                Digite o código fornecido pelo {rotulo.toLowerCase()}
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

  // ── Passo 3a: câmera QR ───────────────────────────────────────────────────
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
              Permissão de câmera necessária
            </Text>
            <TouchableOpacity
              style={[styles.btnPermissao, { backgroundColor: cores.primaria }]}
              onPress={requestPermission}
            >
              <Text style={[styles.btnPermissaoTexto, { fontSize: fs(15) }]}>
                Permitir acesso
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setModoEntrada(null)}
              style={{ marginTop: 16 }}
            >
              <Text style={[{ color: cores.textoMuted, fontSize: fs(14) }]}>
                Voltar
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
          onBarcodeScanned={
            scanAtivo ? ({ data }) => processarCodigo(data) : undefined
          }
        />
        {/* Overlay escurecido com janela central */}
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
        {/* Botões sobrepostos */}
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
              Vincular {rotulo} — Aponte para o QR code
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Passo 3b: entrada manual ──────────────────────────────────────────────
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
          Código do {rotulo}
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
            Digite o código do {rotulo.toLowerCase()}
          </Text>
          <Text
            style={[
              styles.selecaoSub,
              { color: cores.textoSub, fontSize: fs(13) },
            ]}
          >
            O {rotulo.toLowerCase()} deve gerar e compartilhar este código com
            você.
          </Text>

          <View
            style={[
              styles.inputCodigo,
              { backgroundColor: cores.fundoCard, borderColor: cor },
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
              placeholder="Cole ou digite o código aqui"
              placeholderTextColor={cores.textoMuted}
              autoCapitalize="none"
              multiline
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
              {processando ? "Processando..." : `Vincular ${rotulo}`}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const SCAN_JANELA = 250;
const SCAN_CANTO = 24;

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
  // Camera scan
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
  // Sem permissão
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
  // Código manual
  codigoContainer: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  inputCodigo: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    width: "100%",
    minHeight: 80,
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
