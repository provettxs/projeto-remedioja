import { getDatabase } from '../database/database';

export const PlanoService = {
    // CREATE / UPDATE
    salvarPlano: async (usuarioId: number, nomePlano: string) => {
        try {
            const db = await getDatabase();
            await db.runAsync(
                `INSERT OR REPLACE INTO plano_assinatura (usuario_id, nome_plano) VALUES (?, ?);`,
                [usuarioId, nomePlano]
            );
        } catch (error) {
            console.error("Erro ao salvar o plano:", error);
            throw error;
        }
    },

    // READ
    buscarPlano: async (usuarioId: number): Promise<string> => {
        try {
            const db = await getDatabase();
            const resultado = await db.getFirstAsync(
                `SELECT nome_plano FROM plano_assinatura WHERE usuario_id = ?;`,
                [usuarioId]
            );
            return resultado ? resultado.nome_plano : "Gratuito";
        } catch (error) {
            return "Gratuito";
        }
    },

    //DELETE
    cancelarPlano: async (usuarioId: number) => {
        try {
            const db = await getDatabase();
            await db.runAsync(
                `DELETE FROM plano_assinatura WHERE usuario_id = ?;`,
                [usuarioId]
            );
        } catch (error) {
            console.error("Erro ao cancelar plano no banco:", error);
            throw error;
        }
    }
};