import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { TipoNotificacao } from "../types/Notificacao";

interface MetadadosAlarme {
  id: number | string;
  horario: string;
  idosoId: number | string;
}

// ─── CONFIGURAÇÃO ────────────────────────────────────────────────────────────

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (e) {
  console.warn("[Notificações] setNotificationHandler falhou (Expo Go):", e);
}

// ─── CANAL ANDROID ──────────────────────────────────────────────────────────

/**
 * Cria os canais de notificação no Android (obrigatório para Android 8+).
 * Cada tipo de notificação tem seu próprio canal.
 */
export async function configurarCanaisAndroid(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync("alerta-dose", {
      name: "Lembrete de Dose",
      description: "Avisos sobre horários de tomar medicamentos",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      vibrationPattern: [0, 1000, 500, 1000, 500, 1000],
      lightColor: "#004080",
      bypassDnd: true,
    });

    await Notifications.setNotificationChannelAsync("dose-perdida", {
      name: "Dose Perdida",
      description: "Alertas quando uma dose não foi tomada",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      vibrationPattern: [0, 1000, 500, 1000, 500, 1000],
      bypassDnd: true,
    });

    await Notifications.setNotificationChannelAsync("estoque-baixo", {
      name: "Estoque Baixo",
      description: "Avisos quando o medicamento está acabando",
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: "default",
      bypassDnd: true,
    });

    await Notifications.setNotificationChannelAsync("sos", {
      name: "Emergência SOS",
      description: "Alertas de emergência",
      importance: Notifications.AndroidImportance.MAX,
      sound: "default",
      vibrationPattern: [0, 1000, 500, 1000, 500, 1000],
      bypassDnd: true,
    });
  } catch (e) {
    console.warn("[Notificações] Erro ao configurar canais Android:", e);
  }
}

// ─── PERMISSÕES ──────────────────────────────────────────────────────────────

/**
 * Solicita permissão para enviar notificações.
 * Retorna true se concedida.
 */
export async function solicitarPermissaoNotificacao(): Promise<boolean> {
  try {
    if (!Device.isDevice) {
      console.warn(
        "[Notificações] Notificações não funcionam em emulador virtual.",
      );
    }
    const { status: existente } = await Notifications.getPermissionsAsync();
    if (existente === "granted") return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  } catch (e) {
    console.warn("[Notificações] Erro ao solicitar permissão:", e);
    return false;
  }
}

// ─── MAPEAMENTO TIPO → CANAL ────────────────────────────────────────────────

const CANAL_POR_TIPO: Record<TipoNotificacao, string> = {
  ALERTA_DOSE: "alerta-dose",
  DOSE_PERDIDA: "dose-perdida",
  ESTOQUE_BAIXO: "estoque-baixo",
  SOS: "sos",
};

const TITULO_POR_TIPO: Record<TipoNotificacao, string> = {
  ALERTA_DOSE: "💊 Hora do Remédio!",
  DOSE_PERDIDA: "⚠️ Dose Perdida",
  ESTOQUE_BAIXO: "📦 Estoque Baixo",
  SOS: "🚨 Emergência SOS",
};

// ─── ENVIO IMEDIATO ──────────────────────────────────────────────────────────

/**
 * Dispara uma notificação nativa imediatamente (aparece na barra do celular).
 */
export async function enviarNotificacaoNativa(
  tipo: TipoNotificacao,
  mensagem: string,
): Promise<string> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: TITULO_POR_TIPO[tipo],
        body: mensagem,
        sound: "default",
        priority:
          tipo === "SOS"
            ? Notifications.AndroidNotificationPriority.MAX
            : Notifications.AndroidNotificationPriority.HIGH,
        ...(Platform.OS === "android" && {
          channelId: CANAL_POR_TIPO[tipo],
        }),
      },
      trigger: null,
    });
    return id;
  } catch (e) {
    console.warn("[Notificações] Erro ao enviar notificação nativa:", e);
    return "";
  }
}

// ─── AGENDAMENTO ─────────────────────────────────────────────────────────────

/**
 * Agenda uma notificação para um horário específico.
 * Ideal para lembretes de medicamento.
 */ export async function agendarNotificacaoDose(
  medicamento: string,
  hora: number,
  minuto: number,
  metadados?: MetadadosAlarme,
): Promise<string> {
  try {
    // 1. Pegar o momento atual
    const agora = new Date();

    // 2. Criar um objeto de data para o horário do remédio HOJE
    const horarioAlarme = new Date();
    horarioAlarme.setHours(hora);
    horarioAlarme.setMinutes(minuto);
    horarioAlarme.setSeconds(0);
    horarioAlarme.setMilliseconds(0);

    // Calcular a diferença em segundos
    let diferencaEmSegundos = Math.floor(
      (horarioAlarme.getTime() - agora.getTime()) / 1000,
    );

    // Se a diferença for positiva e menor que 24 horas, significa que deve tocar HOJE!
    if (diferencaEmSegundos > 0) {
      console.log(
        `[Alarme] Agendando primeiro disparo de ${medicamento} para hoje daqui a ${Math.floor(diferencaEmSegundos / 60)} minutos.`,
      );

      // Agendamos o primeiro disparo via TIME_INTERVAL para garantir que o Android vai acordar hoje

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "💊 Hora do Remédio!",
          body: `Está na hora de tomar ${medicamento}`,
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.MAX,
          ...(Platform.OS === "android" && { channelId: "alerta-dose" }),
          data: {
            tipo: "ALERTA_DOSE",
            medicamento,
            id: metadados?.id,
            horario: metadados?.horario,
            idosoId: metadados?.idosoId,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: diferencaEmSegundos,
        },
      });
      return id;
    } else {
      console.log(
        `[Alarme] O horário de ${hora}:${minuto} já passou hoje. Agendando ciclo fixo para começar amanhã.`,
      );

      // 3. Independentemente do disparo de hoje, agendamos a rotina fixa diária para os próximos dias
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "💊 Hora do Remédio!",
          body: `Está na hora de tomar ${medicamento}`,
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.MAX,
          ...(Platform.OS === "android" && { channelId: "alerta-dose" }),
          data: {
            tipo: "ALERTA_DOSE",
            medicamento,
            id: metadados?.id,
            horario: metadados?.horario,
            idosoId: metadados?.idosoId,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: hora,
          minute: minuto,
        },
      });

      return id;
    }
  } catch (e) {
    console.warn("[Notificações] Erro ao agendar dose:", e);
    return "";
  }
}

/**
 * Agenda notificações para dias da semana específicos.
 * Cria um agendamento WEEKLY separado para cada dia selecionado.
 * Retorna uma lista de IDs de notificações agendadas.
 *
 * @param medicamento Nome e dosagem do medicamento
 * @param hora Hora do lembrete (0-23)
 * @param minuto Minuto do lembrete (0-59)
 * @param diasSemana Array de números (1=Domingo, 2=Segunda, ..., 7=Sábado)
 */
export async function agendarNotificacaoPorDiaSemana(
  medicamento: string,
  hora: number,
  minuto: number,
  diasSemana: number[],
  metadados?: MetadadosAlarme,
): Promise<string[]> {
  const ids: string[] = [];
  for (const dia of diasSemana) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "💊 Hora do Remédio!",
          body: `Está na hora de tomar ${medicamento}`,
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === "android" && { channelId: "alerta-dose" }),
          data: {
            tipo: "ALERTA_DOSE",
            medicamento,
            id: metadados?.id,
            horario: metadados?.horario,
            idosoId: metadados?.idosoId,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          hour: hora,
          minute: minuto,
          weekday: dia,
        },
      });
      ids.push(id);
    } catch (e) {
      console.warn(`[Notificações] Erro ao agendar dose para dia ${dia}:`, e);
    }
  }
  return ids;
}

/**
 * Agenda uma notificação para daqui X segundos (útil para teste).
 */
export async function agendarNotificacaoTeste(
  tipo: TipoNotificacao,
  mensagem: string,
  segundos: number,
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: TITULO_POR_TIPO[tipo],
      body: mensagem,
      sound: "default",
      ...(Platform.OS === "android" && { channelId: CANAL_POR_TIPO[tipo] }),
      data: { tipo, medicamento: mensagem },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: segundos,
    },
  });
  return id;
}

// ─── CANCELAMENTO ────────────────────────────────────────────────────────────

/**
 * Cancela uma notificação agendada pelo id.
 */
export async function cancelarNotificacao(
  notificacaoId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificacaoId);
}

/**
 * Cancela todas as notificações agendadas.
 */
export async function cancelarTodasNotificacoes(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Lista todas as notificações agendadas (para debug).
 */
export async function listarAgendadas(): Promise<
  Notifications.NotificationRequest[]
> {
  return Notifications.getAllScheduledNotificationsAsync();
}

// ─── LISTENERS ───────────────────────────────────────────────────────────────

/**
 * Registra listener para quando o usuário toca na notificação.
 * Retorna uma subscription que deve ser removida no cleanup (useEffect return).
 */
export function onNotificacaoTocada(
  callback: (response: Notifications.NotificationResponse) => void,
): Notifications.EventSubscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}

/**
 * Registra listener para quando uma notificação é recebida com app aberto.
 */
export function onNotificacaoRecebida(
  callback: (notification: Notifications.Notification) => void,
): Notifications.EventSubscription {
  return Notifications.addNotificationReceivedListener(callback);
}
