import { getDatabase } from './database';

export interface Farmacia {
  id: number;
  nome: string;
  endereco: string;
  telefone: string;
  horario: string;
  latitude: number | null;
  longitude: number | null;
  parceira: boolean;
  desconto: string | null;
  especialidade: string | null;
  favorita: boolean;
  criado_em: string;
  // calculado em runtime, não salvo no banco
  distanciaKm?: number;
}

export interface CriarFarmaciaDTO {
  nome: string;
  endereco: string;
  telefone?: string;
  horario?: string;
  latitude?: number;
  longitude?: number;
  parceira?: boolean;
  desconto?: string;
  especialidade?: string;
}

type FarmaciaRow = Omit<Farmacia, 'parceira' | 'favorita'> & {
  parceira: number;
  favorita: number;
};

function mapRow(row: FarmaciaRow): Farmacia {
  return { ...row, parceira: row.parceira === 1, favorita: row.favorita === 1 };
}

// ─── READ ─────────────────────────────────────────────────────────────────────

export async function buscarFarmacias(): Promise<Farmacia[]> {
  const db = await getDatabase();
  const rows = (await db.getAllAsync(
    'SELECT * FROM farmacia ORDER BY favorita DESC, nome ASC;',
  )) as FarmaciaRow[];
  return rows.map(mapRow);
}

export async function buscarFarmaciaPorId(id: number): Promise<Farmacia | null> {
  const db = await getDatabase();
  const row = (await db.getFirstAsync(
    'SELECT * FROM farmacia WHERE id = ?;',
    [id],
  )) as FarmaciaRow | null;
  return row ? mapRow(row) : null;
}

export async function buscarFarmaciasParcerias(): Promise<Farmacia[]> {
  const db = await getDatabase();
  const rows = (await db.getAllAsync(
    'SELECT * FROM farmacia WHERE parceira = 1 ORDER BY nome ASC;',
  )) as FarmaciaRow[];
  return rows.map(mapRow);
}

export async function buscarFarmaciasFavoritas(): Promise<Farmacia[]> {
  const db = await getDatabase();
  const rows = (await db.getAllAsync(
    'SELECT * FROM farmacia WHERE favorita = 1 ORDER BY nome ASC;',
  )) as FarmaciaRow[];
  return rows.map(mapRow);
}

// ─── CREATE ───────────────────────────────────────────────────────────────────

export async function criarFarmacia(dto: CriarFarmaciaDTO): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync(
    `INSERT INTO farmacia (nome, endereco, telefone, horario, latitude, longitude, parceira, desconto, especialidade)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      dto.nome,
      dto.endereco,
      dto.telefone ?? '',
      dto.horario ?? '',
      dto.latitude ?? null,
      dto.longitude ?? null,
      dto.parceira ? 1 : 0,
      dto.desconto ?? null,
      dto.especialidade ?? null,
    ],
  );
  return result.lastInsertRowId;
}

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export async function alternarFavorita(id: number): Promise<boolean> {
  const db = await getDatabase();
  const atual = (await db.getFirstAsync(
    'SELECT favorita FROM farmacia WHERE id = ?;',
    [id],
  )) as { favorita: number } | null;
  const novoValor = atual?.favorita === 1 ? 0 : 1;
  await db.runAsync('UPDATE farmacia SET favorita = ? WHERE id = ?;', [novoValor, id]);
  return novoValor === 1;
}

export async function atualizarFarmacia(id: number, dto: Partial<CriarFarmaciaDTO>): Promise<boolean> {
  const db = await getDatabase();
  const campos: string[] = [];
  const valores: (string | number | null)[] = [];

  if (dto.nome !== undefined)        { campos.push('nome = ?');         valores.push(dto.nome); }
  if (dto.endereco !== undefined)    { campos.push('endereco = ?');     valores.push(dto.endereco); }
  if (dto.telefone !== undefined)    { campos.push('telefone = ?');     valores.push(dto.telefone); }
  if (dto.horario !== undefined)     { campos.push('horario = ?');      valores.push(dto.horario); }
  if (dto.latitude !== undefined)    { campos.push('latitude = ?');     valores.push(dto.latitude ?? null); }
  if (dto.longitude !== undefined)   { campos.push('longitude = ?');    valores.push(dto.longitude ?? null); }
  if (dto.parceira !== undefined)    { campos.push('parceira = ?');     valores.push(dto.parceira ? 1 : 0); }
  if (dto.desconto !== undefined)    { campos.push('desconto = ?');     valores.push(dto.desconto ?? null); }
  if (dto.especialidade !== undefined) { campos.push('especialidade = ?'); valores.push(dto.especialidade ?? null); }

  if (campos.length === 0) return false;

  valores.push(id);
  const result = await db.runAsync(
    `UPDATE farmacia SET ${campos.join(', ')} WHERE id = ?;`,
    valores,
  );
  return result.changes > 0;
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

export async function deletarFarmacia(id: number): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync('DELETE FROM farmacia WHERE id = ?;', [id]);
  return result.changes > 0;
}
