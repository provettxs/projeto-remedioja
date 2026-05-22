import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../src/RemedioJa/contexts/TemaContext";
import { UserService } from "../src/RemedioJa/database/databaseService";

export default function MeuQrCodeScreen() {
  const router = useRouter();
  const { cores, escalaFonte } = useTema();
  const fs = (b: number) => b * escalaFonte;

  const [codigo, setCodigo] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const json = await AsyncStorage.getItem("@sessao_ativa");
        if (json) {
          const u = JSON.parse(json);
          if (u?.id) {
            const qr = await UserService.getQrCodeIdoso(u.id);
            setCodigo(qr);
          }
        }
      } catch {
        // ignora
      } finally {
        setCarregando(false);
      }
    })();
  }, []);

  const copiar = async () => {
    if (!codigo) return;
    Clipboard.setString(codigo);
    Alert.alert("Copiado!", "Código copiado para a área de transferência.");
  };

  const compartilhar = async () => {
    if (!codigo) return;
    await Share.share({
      message: `Meu código RemédioJá: ${codigo}\n\nUse este código no app para me vincular como cuidador.`,
      title: "Meu código RemédioJá",
    });
  };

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
        <TouchableOpacity onPress={() => router.back()} style={styles.btnVoltar}>
          <Ionicons name="arrow-back" size={24} color={cores.primaria} />
        </TouchableOpacity>
        <Text style={[styles.titulo, { color: cores.primaria, fontSize: fs(18) }]}>
          Meu QR Code
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.corpo}>
        {carregando ? (
          <ActivityIndicator size="large" color={cores.primaria} />
        ) : !codigo ? (
          <View style={styles.semCodigo}>
            <Ionicons name="alert-circle-outline" size={64} color={cores.textoMuted} />
            <Text style={[styles.semCodigoTexto, { color: cores.textoSub, fontSize: fs(15) }]}>
              Código não disponível.{"\n"}Apenas usuários do tipo Idoso possuem QR Code.
            </Text>
          </View>
        ) : (
          <>
            <View style={[styles.iconeBg, { backgroundColor: "#9B59B620" }]}>
              <Ionicons name="qr-code" size={36} color="#9B59B6" />
            </View>

            <Text style={[styles.instrucao, { color: cores.textoSub, fontSize: fs(14) }]}>
              Mostre este QR Code ao seu cuidador para que ele escaneie e seja vinculado à sua conta.
            </Text>

            <View style={[styles.qrContainer, { backgroundColor: cores.fundoCard }]}>
              <QRCode
                value={codigo}
                size={220}
                color="#0F0F0F"
                backgroundColor="#FFFFFF"
              />
            </View>

            <View style={[styles.codigoCard, { backgroundColor: cores.fundoCard, borderColor: "#9B59B640" }]}>
              <Text style={[styles.codigoLabel, { color: cores.textoMuted, fontSize: fs(11) }]}>
                CÓDIGO DE VINCULAÇÃO
              </Text>
              <Text style={[styles.codigoValor, { color: cores.primaria, fontSize: fs(28) }]}>
                {codigo}
              </Text>
              <Text style={[styles.codigoSub, { color: cores.textoSub, fontSize: fs(12) }]}>
                Compartilhe este código se o cuidador não puder escanear o QR
              </Text>
            </View>

            <View style={styles.botoesRow}>
              <TouchableOpacity
                style={[styles.btnAcao, { backgroundColor: "#9B59B620", borderColor: "#9B59B6" }]}
                onPress={copiar}
                activeOpacity={0.8}
              >
                <Ionicons name="copy-outline" size={20} color="#9B59B6" />
                <Text style={[styles.btnAcaoTexto, { color: "#9B59B6", fontSize: fs(14) }]}>
                  Copiar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btnAcao, { backgroundColor: cores.primaria + "15", borderColor: cores.primaria }]}
                onPress={compartilhar}
                activeOpacity={0.8}
              >
                <Ionicons name="share-social-outline" size={20} color={cores.primaria} />
                <Text style={[styles.btnAcaoTexto, { color: cores.primaria, fontSize: fs(14) }]}>
                  Compartilhar
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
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
  titulo: { fontWeight: "bold" },
  corpo: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 18,
  },
  iconeBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  instrucao: {
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  qrContainer: {
    padding: 20,
    borderRadius: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  codigoCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  codigoLabel: {
    fontWeight: "700",
    letterSpacing: 1,
  },
  codigoValor: {
    fontWeight: "900",
    letterSpacing: 6,
  },
  codigoSub: {
    textAlign: "center",
    marginTop: 4,
  },
  botoesRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  btnAcao: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  btnAcaoTexto: { fontWeight: "700" },
  semCodigo: { alignItems: "center", gap: 16, padding: 32 },
  semCodigoTexto: { textAlign: "center", lineHeight: 22 },
});
