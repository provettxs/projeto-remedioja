import { getDatabase } from './database';
import { Notificacao, CriarNotificacaoDTO } from '../types/Notificacao';

// Linha retornada pelo SQLite tem `lida` como 0 ou 1
type NotificacaoRow = Omit<Notificacao, 'lida'> & { lida: number };

function mapRow(row: NotificacaoRow): Notificacao {
  return { ...row, lida: row.lida === 1 };
}

// ─── CREATE ──────────────────────────────────────────────────────────────────

/**
 * Insere uma nova notificação e retorna o id gerado.
 */
export async function criarNotificacao(dto: CriarNotificacaoDTO): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (?, ?, ?);',
    [dto.usuario_id, dto.tipo, dto.mensagem],
  );
  return result.lastInsertRowId;
}

// ─── READ ─────────────────────────────────────────────────────────────────────

/**
 * Retorna todas as notificações de um usuário, da mais recente para a mais antiga.
 */
export async function buscarPorUsuario(usuarioId: number): Promise<Notificacao[]> {
  const db = await getDatabase();
  const rows = (await db.getAllAsync(
    'SELECT * FROM notificacao WHERE usuario_id = ? ORDER BY criado_em DESC;',
    [usuarioId],
  )) as NotificacaoRow[];
  return rows.map(mapRow);
}

/**
 * Retorna uma notificação pelo id, ou null se não existir.
 */
export async function buscarPorId(id: number): Promise<Notificacao | null> {
  const db = await getDatabase();
  const row = (await db.getFirstAsync(
    'SELECT * FROM notificacao WHERE id = ?;',
    [id],
  )) as NotificacaoRow | null;
  return row ? mapRow(row) : null;
}

/**
 * Retorna somente as notificações não lidas de um usuário.
 */
export async function buscarNaoLidas(usuarioId: number): Promise<Notificacao[]> {
  const db = await getDatabase();
  const rows = (await db.getAllAsync(
    'SELECT * FROM notificacao WHERE usuario_id = ? AND lida = 0 ORDER BY criado_em DESC;',
    [usuarioId],
  )) as NotificacaoRow[];
  return rows.map(mapRow);
}

/**
 * Conta quantas notificações não lidas um usuário possui.
 */
export async function contarNaoLidas(usuarioId: number): Promise<number> {
  const db = await getDatabase();
  const row = (await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM notificacao WHERE usuario_id = ? AND lida = 0;',
    [usuarioId],
  )) as { total: number } | null;
  return row?.total ?? 0;
}

// ─── UPDATE ───────────────────────────────────────────────────────────────────

/**
 * Marca uma notificação específica como lida.
 * Retorna true se a linha foi atualizada.
 */
export async function marcarComoLida(id: number): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'UPDATE notificacao SET lida = 1 WHERE id = ?;',
    [id],
  );
  return result.changes > 0;
}

/**
 * Marca todas as notificações de um usuário como lidas.
 * Retorna o número de linhas atualizadas.
 */
export async function marcarTodasComoLidas(usuarioId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'UPDATE notificacao SET lida = 1 WHERE usuario_id = ? AND lida = 0;',
    [usuarioId],
  );
  return result.changes;
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

/**
 * Remove uma notificação pelo id.
 * Retorna true se a linha foi removida.
 */
export async function deletarNotificacao(id: number): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'DELETE FROM notificacao WHERE id = ?;',
    [id],
  );
  return result.changes > 0;
}

/**
 * Remove todas as notificações já lidas de um usuário.
 * Retorna o número de linhas removidas.
 */
export async function limparNotificacoesLidas(usuarioId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'DELETE FROM notificacao WHERE usuario_id = ? AND lida = 1;',
    [usuarioId],
  );
  return result.changes;
}

/**
 * Remove todas as notificações de um usuário (lidas e não lidas).
 * Retorna o número de linhas removidas.
 */
export async function deletarTodasNotificacoes(usuarioId: number): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'DELETE FROM notificacao WHERE usuario_id = ?;',
    [usuarioId],
  );
  return result.changes;
}
