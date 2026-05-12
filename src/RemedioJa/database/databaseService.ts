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
    // --- CREATE (Cadastro com Segurança) ---
    // --- CREATE (Cadastro Universal com Segurança) ---
    async create(
        nome: string,
        email: string,
        senha: string,
        telefone: string,
        tipo: "IDOSO" | "CUIDADOR" | "MEDICO"
    ): Promise<number> {
        const db = await getDatabase();
        let userId: number = 0;

        const hash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            email.toLowerCase().trim() + senha
        );

        await db.withTransactionAsync(async () => {
            // 1. Salva na tabela principal 'usuario'
            const result = await db.runAsync(
                "INSERT INTO usuario (nome, email, senha, telefone, tipo) VALUES (?, ?, ?, ?, ?)",
                [nome, email.toLowerCase().trim(), hash, telefone, tipo],
            );
            userId = result.lastInsertRowId;

            // 2. Guarda os detalhes na gaveta certa de acordo com o tipo
            if (tipo === "IDOSO") {
                const qrCode = `QR_${Date.now()}`; // Gera um QR provisório
                await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [userId, qrCode]);
            } else if (tipo === "CUIDADOR") {
                await db.runAsync("INSERT INTO cuidador (id, tipo_cuidador) VALUES (?, 'FAMILIAR')", [userId]);
            } else if (tipo === "MEDICO") {
                await db.runAsync("INSERT INTO medico (id) VALUES (?)", [userId]);
            }
        });

        return userId;
    },

    // --- LOGIN (Autenticação Segura) ---
    async login(email: string, senhaDigitada: string): Promise<Usuario | null> {
        const db = await getDatabase();

        const hash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            email.toLowerCase().trim() + senhaDigitada
        );

        // CORRIGIDO O RETORNO E A VARIÁVEL
        return (await db.getFirstAsync(
            `
      SELECT u.id, u.nome, u.email, u.telefone, u.tipo, i.qr_code 
      FROM usuario u 
      LEFT JOIN idoso i ON u.id = i.id 
      WHERE u.email = ? AND u.senha = ?
    `,
            [email.toLowerCase().trim(), hash] // CORRIGIDO PARA 'hash'
        )) as Usuario | null;
    },

    // --- READ (Busca) ---
    async getAllIdosos(): Promise<Usuario[]> {
        const db = await getDatabase();

        // CORRIGIDO O PARÊNTESE E A TIPAGEM
        return (await db.getAllAsync(
            `
      SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, u.criado_em, i.qr_code 
      FROM usuario u 
      INNER JOIN idoso i ON u.id = i.id
    `
        )) as Usuario[];
    },

    // --- UPDATE (Atualização) ---
    async updateUsuario(id: number, nome: string, telefone: string) {
        const db = await getDatabase();
        return await db.runAsync(
            "UPDATE usuario SET nome = ?, telefone = ? WHERE id = ?",
            [nome, telefone, id],
        );
    },

    // --- DELETE (Exclusão) ---
    async deleteUsuario(id: number) {
        const db = await getDatabase();
        return await db.runAsync("DELETE FROM usuario WHERE id = ?", [id]);
    },
};