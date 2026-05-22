import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications"; // Importação necessária para os listeners
import { Stack, useRouter } from "expo-router"; // Importamos o useRouter
import { useEffect } from "react";
import { Platform } from "react-native";
import { TemaProvider } from "../src/RemedioJa/contexts/TemaContext";
import "../src/RemedioJa/i18n";
import { sincronizarAlertas } from "../src/RemedioJa/services/monitorRemedios";
import {
  configurarCanaisAndroid,
  solicitarPermissaoNotificacao,
} from "../src/RemedioJa/services/notificacaoNativa";

function AppInit() {
  const router = useRouter(); // Hook de navegação do Expo Router

  useEffect(() => {
    if (Platform.OS === "web") return;

    // ─── 1. INICIALIZAÇÃO DO APP ──────────────────────────────────────────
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

    // ─── 2. LISTENERS DE NOTIFICAÇÃO (INTERCEPTADORES DE ALARME) ──────────

    // Ouvinte A: Dispara se o idoso estiver usando o celular/app no exato momento
    // Ouvinte A: App aberto ou em background

    const recebidaSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log(
          "[AppInit] Notificação recebida em tempo de execução:",
          notification.request.content.title,
        );
      },
    );

    /*const recebidaSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        // Criamos uma interface rápida para o compilador entender o formato do seu payload
        const data = notification.request.content.data as {
          tipo?: string;
          medicamento?: string;
        };

        if (data && data.tipo === "ALERTA_DOSE" && data.medicamento) {
          router.push({
            pathname: "/alarme",
            params: { medicamento: data.medicamento }, // Agora o TS sabe que é uma string!
          });
        }
      },
    );*/

    // Ouvinte B: Clique na notificação com tela bloqueada / barra de tarefas
    const tocadaSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as {
          tipo?: string;
          medicamento?: string;
        };

        if (data && data.tipo === "ALERTA_DOSE" && data.medicamento) {
          router.push({
            pathname: "/alarme",
            params: { medicamento: data.medicamento }, // Resolvido!
          });
        }
      });

    // Limpeza (Cleanup): Remove os ouvintes quando o componente desmontar para evitar vazamento de memória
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
        {/* Certifique-se de expor a rota da tela de alarme aqui se necessário */}
      </Stack>
    </TemaProvider>
  );
}
