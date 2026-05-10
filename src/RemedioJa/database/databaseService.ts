import * as Crypto from "expo-crypto";
import { getDatabase } from "./database";

export interface Usuario {
    id: number;
    nome: string;
    email: string;
    telefone: string;
    tipo: "IDOSO" | "CUIDADOR" | "MEDICO";
    qr_code?: string;
    foto_perfil?: string | null;
    criado_em?: string;
}

export const UserService = {
    // CREATE universal
    async create(
        nome: string,
        email: string,
        senha: string,
        telefone: string,
        tipo: "IDOSO" | "CUIDADOR" | "MEDICO",
        dadosEspecificos?: Record<string, string>
    ): Promise<number> {
        const db = await getDatabase();
        let userId: number = 0;

        const hash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            email.toLowerCase().trim() + senha
        );

        await db.withTransactionAsync(async () => {
            const result = await db.runAsync(
                "INSERT INTO usuario (nome, email, senha, telefone, tipo) VALUES (?, ?, ?, ?, ?)",
                [nome, email.toLowerCase().trim(), hash, telefone, tipo]
            );
            userId = result.lastInsertRowId;

            if (tipo === "IDOSO") {
                const qrCode = dadosEspecificos?.qr_code ?? `QR_${email.toLowerCase().split("@")[0]}`;
                await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [userId, qrCode]);
            } else if (tipo === "CUIDADOR") {
                await db.runAsync("INSERT INTO cuidador (id, tipo_cuidador) VALUES (?, ?)", [
                    userId,
                    dadosEspecificos?.tipo_cuidador ?? "FAMILIAR",
                ]);
            } else if (tipo === "MEDICO") {
                await db.runAsync("INSERT INTO medico (id) VALUES (?)", [userId]);
            }
        });

        return userId;
    },

    // LOGIN
    async login(email: string, senhaDigitada: string): Promise<Usuario | null> {
        const db = await getDatabase();

        const hash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            email.toLowerCase().trim() + senhaDigitada
        );

        return (await db.getFirstAsync(
            `
      SELECT u.id, u.nome, u.email, u.telefone, u.tipo, u.foto_perfil, u.criado_em, 
             i.qr_code 
      FROM usuario u 
      LEFT JOIN idoso i ON u.id = i.id 
      WHERE u.email = ? AND u.senha = ?
    `,
            [email.toLowerCase().trim(), hash]
        )) as Usuario | null;
    },

    async getAllIdosos(): Promise<Usuario[]> {
        const db = await getDatabase();
        return (await db.getAllAsync(`
      SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, u.criado_em, i.qr_code 
      FROM usuario u 
      INNER JOIN idoso i ON u.id = i.id
    `)) as Usuario[];
    },

    async updateUsuario(id: number, nome: string, telefone: string) {
        const db = await getDatabase();
        return await db.runAsync(
            "UPDATE usuario SET nome = ?, telefone = ? WHERE id = ?",
            [nome, telefone, id]
        );
    },

    async deleteUsuario(id: number) {
        const db = await getDatabase();
        return await db.runAsync("DELETE FROM usuario WHERE id = ?", [id]);
    },
};