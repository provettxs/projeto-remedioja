import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Stack, useRouter } from "expo-router";
import { useEffect, useRef } from "react"; // ✨ Adicionado useRef
import { Platform } from "react-native";
import { TemaProvider } from "../src/RemedioJa/contexts/TemaContext";
import "../src/RemedioJa/i18n";
import { sincronizarAlertas } from "../src/RemedioJa/services/monitorRemedios";
import {
  configurarCanaisAndroid,
  solicitarPermissaoNotificacao,
} from "../src/RemedioJa/services/notificacaoNativa";

function AppInit() {
  const router = useRouter();

  // ✨ Trava de segurança para garantir que a inicialização pesada só rode UMA VEZ
  const inicializado = useRef(false);

  useEffect(() => {
    if (Platform.OS === "web") return;

    // Se já rodou a inicialização uma vez nessa sessão do app, bloqueia repetições!
    if (inicializado.current) return;
    inicializado.current = true;

    // ─── 1. INICIALIZAÇÃO DO APP (APENAS BOOT) ──────────────────────────────
    (async () => {
      try {
        console.log("[AppInit] Rodando configurações iniciais de canais...");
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
            console.log(
              `[AppInit] Iniciando sincronização única para o ID: ${u.id}`,
            );
            await sincronizarAlertas(u.id);
          }
        }
      } catch (e) {
        console.warn("[AppInit] Erro ao sincronizar alertas:", e);
      }
    })();

    // ─── 2. LISTENERS DE NOTIFICAÇÃO (INTERCEPTADORES DE ALARME) ──────────

    interface PayloadAlarme {
      tipo?: string;
      medicamento?: string;
      id?: string | number;
      horario?: string;
      idosoId?: string | number;
    }

    const recebidaSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log(
          "[AppInit] Notificação recebida em primeiro plano:",
          notification.request.content.title,
        );

        const data = notification.request.content.data as PayloadAlarme;

        if (data && data.tipo === "ALERTA_DOSE" && data.medicamento) {
          router.push({
            pathname: "/alarme",
            params: {
              id: data.id?.toString(),
              medicamento: data.medicamento,
              horario: data.horario,
              idosoId: data.idosoId?.toString(),
            },
          });
        }
      },
    );

    const tocadaSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content
          .data as PayloadAlarme;

        if (data && data.tipo === "ALERTA_DOSE" && data.medicamento) {
          router.push({
            pathname: "/alarme",
            params: {
              id: data.id?.toString(),
              medicamento: data.medicamento,
              horario: data.horario,
              idosoId: data.idosoId?.toString(),
            },
          });
        }
      });

    return () => {
      recebidaSubscription.remove();
      tocadaSubscription.remove();
    };
  }, [router]);

  return null;
}

export default function RootLayout() {
  return (
    <TemaProvider>
      <AppInit />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="tabs" />
        <Stack.Screen name="alarme" />
      </Stack>
    </TemaProvider>
  );
}
