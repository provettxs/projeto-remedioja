import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { getDatabase } from "../database/database";
import { criarNotificacao } from "../database/notificacao_db";
import {
  agendarNotificacaoDose,
  agendarNotificacaoPorDiaSemana,
  cancelarNotificacao,
  enviarNotificacaoNativa,
} from "./notificacaoNativa";

const NOTIF_IDS_KEY = "@agendamento_notif_ids";

interface AgendamentoComMed {
  agendamento_id: number;
  medicamento_id: number;
  nome: string;
  dosagem: string;
  unidade: string;
  quantidade_estoque: number;
  quantidade_alerta: number;
  idoso_id: number;
  horario: string;
  dias_semana: string;
}

// Mapeamento de abreviações pt-BR → weekday do expo-notifications
// (1 = Domingo, 2 = Segunda, ..., 7 = Sábado)
const DIA_SEMANA_MAP: Record<string, number> = {
  dom: 1,
  seg: 2,
  ter: 3,
  qua: 4,
  qui: 5,
  sex: 6,
  sab: 7,
  sáb: 7,
};
const TODOS_OS_DIAS = [1, 2, 3, 4, 5, 6, 7];

function parsearDiasSemana(diasStr: string | null | undefined): number[] {
  if (!diasStr || !diasStr.trim()) return TODOS_OS_DIAS;
  const dias = diasStr
    .toLowerCase()
    .split(",")
    .map((d) => DIA_SEMANA_MAP[d.trim()])
    .filter((d): d is number => d != null);
  return dias.length === 0 ? TODOS_OS_DIAS : dias;
}

// ─── SALVAR / CARREGAR IDs das notificações agendadas ────────────────────────

async function salvarNotifIds(mapa: Record<number, string[]>): Promise<void> {
  await AsyncStorage.setItem(NOTIF_IDS_KEY, JSON.stringify(mapa));
}

async function carregarNotifIds(): Promise<Record<number, string[]>> {
  const json = await AsyncStorage.getItem(NOTIF_IDS_KEY);
  return json ? JSON.parse(json) : {};
}

// ─── CANCELAR todos os agendamentos anteriores ───────────────────────────────

async function cancelarTodosAgendamentos(): Promise<void> {
  const mapa = await carregarNotifIds();
  const todasIds = Object.values(mapa).flat();
  await Promise.all(todasIds.map((id) => cancelarNotificacao(id)));
  await AsyncStorage.removeItem(NOTIF_IDS_KEY);
}

// ─── AGENDAR notificações para todos os agendamentos ativos ──────────────────

/**
 * Chamado ao iniciar o app e sempre que medicamentos/agendamentos forem alterados.
 * Cancela todos os alertas anteriores e re-agenda com base no banco atual.
 */
async function lerToggles(): Promise<{
  alertaDose: boolean;
  alertaEstoque: boolean;
}> {
  const json = await AsyncStorage.getItem("@config_toggles");
  const defaults = { alertaDose: true, alertaEstoque: true };
  return json ? { ...defaults, ...JSON.parse(json) } : defaults;
}

export async function sincronizarAlertas(usuarioId: number): Promise<void> {
  if (Platform.OS === "web") return;

  try {
    const toggles = await lerToggles();
    if (!toggles.alertaDose) {
      await cancelarTodosAgendamentos();
      return;
    }
    await cancelarTodosAgendamentos();

    const db = await getDatabase();
    const agendamentos = (await db.getAllAsync(
      `
      SELECT
        a.id          AS agendamento_id,
        m.id          AS medicamento_id,
        m.nome,
        m.dosagem,
        m.unidade,
        m.quantidade_estoque,
        m.quantidade_alerta,
        m.idoso_id,
        a.horario,
        a.dias_semana
      FROM agendamento a
      JOIN medicamento m ON m.id = a.medicamento_id
      JOIN idoso       i ON i.id = m.idoso_id
      WHERE a.ativo = 1
        AND i.id = (SELECT id FROM idoso WHERE id = ?)
      ORDER BY a.horario ASC;
    `,
      [usuarioId],
    )) as AgendamentoComMed[];

    const novoMapa: Record<number, string[]> = {};

    for (const ag of agendamentos) {
      const [horaStr, minStr] = ag.horario.split(":");
      const hora = parseInt(horaStr, 10);
      const minuto = parseInt(minStr, 10);

      if (isNaN(hora) || isNaN(minuto)) continue;

      const descricao = `${ag.nome} ${ag.dosagem}${ag.unidade}`;
      const diasSelecionados = parsearDiasSemana(ag.dias_semana);

      const metadados = {
        id: ag.medicamento_id,
        horario: ag.horario,
        idosoId: ag.idoso_id,
      };

      // Se todos os 7 dias estão selecionados, usa DAILY (mais eficiente)
      if (diasSelecionados.length === 7) {
        const notifId = await agendarNotificacaoDose(
          descricao,
          hora,
          minuto,
          metadados,
        );
        novoMapa[ag.agendamento_id] = [notifId];
      } else {
        // Agenda uma notificação semanal para cada dia selecionado
        const ids = await agendarNotificacaoPorDiaSemana(
          descricao,
          hora,
          minuto,
          diasSelecionados,
          metadados,
        );
        novoMapa[ag.agendamento_id] = ids;
      }
    }

    await salvarNotifIds(novoMapa);
    const totalAlertas = Object.values(novoMapa).flat().length;
    console.log(
      `[Monitor] ${totalAlertas} alertas agendados para ${Object.keys(novoMapa).length} medicamento(s).`,
    );
  } catch (e) {
    console.error("[Monitor] Erro ao sincronizar alertas:", e);
  }
}

// ─── VERIFICAR estoque baixo ─────────────────────────────────────────────────

/**
 * Verifica todos os medicamentos do usuário e dispara notificação
 * para os que estão abaixo do nível de alerta.
 */
export async function verificarEstoqueBaixo(usuarioId: number): Promise<void> {
  if (Platform.OS === "web") return;

  const toggles = await lerToggles();
  if (!toggles.alertaEstoque) return;

  try {
    const db = await getDatabase();
    const medicamentos = (await db.getAllAsync(
      `
      SELECT m.id, m.nome, m.quantidade_estoque, m.quantidade_alerta
      FROM medicamento m
      JOIN idoso i ON i.id = m.idoso_id
      WHERE i.id = ?
        AND m.quantidade_estoque <= m.quantidade_alerta
        AND m.quantidade_estoque > 0;
    `,
      [usuarioId],
    )) as {
      id: number;
      nome: string;
      quantidade_estoque: number;
      quantidade_alerta: number;
    }[];

    for (const med of medicamentos) {
      const mensagem = `${med.nome} está acabando — apenas ${med.quantidade_estoque} unidade(s) restante(s).`;

      // Salva no banco de notificações
      await criarNotificacao({
        usuario_id: usuarioId,
        tipo: "ESTOQUE_BAIXO",
        mensagem,
      });

      // Dispara notificação nativa
      await enviarNotificacaoNativa("ESTOQUE_BAIXO", mensagem);
    }

    if (medicamentos.length > 0) {
      console.log(
        `[Monitor] ${medicamentos.length} alerta(s) de estoque disparado(s).`,
      );
    }
  } catch (e) {
    console.error("[Monitor] Erro ao verificar estoque:", e);
  }
}

// ─── INICIALIZAR tudo ─────────────────────────────────────────────────────────

/**
 * Ponto de entrada principal — chamado no _layout.tsx ao abrir o app.
 */
export async function inicializarMonitor(usuarioId: number): Promise<void> {
  if (Platform.OS === "web") return;
  await sincronizarAlertas(usuarioId);
  await verificarEstoqueBaixo(usuarioId);
}
