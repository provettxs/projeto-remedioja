import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";
import { TemaProvider } from "../src/RemedioJa/contexts/TemaContext";
import {
  configurarCanaisAndroid,
  solicitarPermissaoNotificacao,
} from "../src/RemedioJa/services/notificacaoNativa";
import { sincronizarAlertas } from "../src/RemedioJa/services/monitorRemedios";
import "../src/RemedioJa/i18n";

function AppInit() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    (async () => {
      try {
        await configurarCanaisAndroid();
      } catch (e) {
        console.warn("[AppInit] configurarCanaisAndroid:", e);
      }
      try {
        await solicitarPermissaoNotificacao();
      } catch (e) {
        console.warn("[AppInit] solicitarPermissaoNotificacao:", e);
      }
      try {
        const json = await AsyncStorage.getItem("@sessao_ativa");
        if (json) {
          const u = JSON.parse(json);
          if (typeof u.id === "number") {
            await sincronizarAlertas(u.id);
          }
        }
      } catch (e) {
        console.warn("[AppInit] Erro ao sincronizar alertas:", e);
      }
    })();
  }, []);
  return null;
}

export default function RootLayout() {
  return (
    <TemaProvider>
      <AppInit />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="tabs" />
      </Stack>
    </TemaProvider>
  );
}
