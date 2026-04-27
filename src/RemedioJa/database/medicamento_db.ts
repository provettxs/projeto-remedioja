import { getDatabase } from "./database";

export interface Medicamento {
  id?: number;
  idoso_id: number;
  nome: string;
  dosagem: string;
  unidade: string;
  quantidade_estoque?: number;
  quantidade_alerta?: number;
  foto?: string | null;
  tomado?: boolean;
  observacoes?: string;
  horario?: string;
  duracao_dias?: number;
}

export const MedicamentoService = {
  // --- CREATE ---
  async create(
    med: Medicamento,
    horarioInicial: string,
    frequenciaHoras: number,
    duracaoDias: number,
  ) {
    const db = await getDatabase();
    let medicamentoId: number = 0;

    await db.withTransactionAsync(async () => {
      const dataTermino = new Date();
      dataTermino.setDate(dataTermino.getDate() + duracaoDias);

      const result = await db.runAsync(
        `INSERT INTO medicamento (idoso_id, nome, dosagem, unidade, foto, observacoes, tomado, data_termino) 
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
        [
          med.idoso_id,
          med.nome,
          med.dosagem || "",
          med.unidade || "UN",
          med.foto ?? null,
          med.observacoes ?? null,
          dataTermino.toISOString(),
        ],
      );

      medicamentoId = result.lastInsertRowId;

      let [hora, minuto] = horarioInicial.split(":").map(Number);

      for (let i = 0; i < 24; i += frequenciaHoras) {
        const h = (hora + i) % 24;
        const horarioFormatado = `${h.toString().padStart(2, "0")}:${minuto.toString().padStart(2, "0")}`;

        await db.runAsync(
          `INSERT INTO agendamento (medicamento_id, horario, dias_semana, ativo) 
           VALUES (?, ?, ?, ?)`,
          [medicamentoId, horarioFormatado, "Seg,Ter,Qua,Qui,Sex,Sab,Dom", 1],
        );
      }
    });
    return medicamentoId;
  },

  // --- READ ---
  async getByIdoso(idosoId: number): Promise<Medicamento[]> {
    const db = await getDatabase();
    return (await db.getAllAsync(
      `SELECT m.*, a.horario 
       FROM medicamento m 
       INNER JOIN agendamento a ON m.id = a.medicamento_id 
       WHERE m.idoso_id = ? 
       AND (m.data_termino IS NULL OR date(m.data_termino) >= date('now'))
       ORDER BY a.horario ASC`,
      [idosoId],
    )) as Medicamento[];
  },

  // --- UPDATE (AQUI ESTAVA O ERRO) ---
  async updateStatusTomado(id: number, tomado: boolean) {
    const db = await getDatabase();
    const status = tomado ? 1 : 0;

    return await db.runAsync("UPDATE medicamento SET tomado = ? WHERE id = ?", [
      status,
      id,
    ]);
  },

  // --- DELETE ---
  async delete(id: number) {
    const db = await getDatabase();
    return await db.runAsync("DELETE FROM medicamento WHERE id = ?", [id]);
  },
};
