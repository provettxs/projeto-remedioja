import * as Crypto from "expo-crypto";
import { getDatabase } from "./database";

// 1. Definimos o contrato do Usuário para o TypeScript
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  tipo: "IDOSO" | "CUIDADOR";
  qr_code?: string; // Opcional, pois cuidadores não têm QR Code
  foto_perfil?: string | null;
  criado_em?: string;
}

export const UserService = {
  // --- CREATE (Cadastro com Segurança) ---
  async createIdoso(
    nome: string,
    email: string,
    senha: string,
    telefone: string,
    qrCode: string,
  ): Promise<number> {
    // Tipamos o retorno como número (ID)
    const db = await getDatabase();
    let userId: number = 0;

    const passwordHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      senha,
    );

    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        "INSERT INTO usuario (nome, email, senha, telefone, tipo) VALUES (?, ?, ?, ?, ?)",
        [nome, email.toLowerCase().trim(), passwordHash, telefone, "IDOSO"],
      );

      userId = result.lastInsertRowId;

      await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [
        userId,
        qrCode,
      ]);
    });

    return userId;
  },

  // --- LOGIN (Autenticação Segura) ---
  async login(email: string, senhaDigitada: string): Promise<Usuario | null> {
    const db = await getDatabase();

    const passwordHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      senhaDigitada,
    );

    // Passamos <Usuario> para o getFirstAsync para ele saber o formato do retorno
    return await db.getFirstAsync<Usuario>(
      `
      SELECT u.id, u.nome, u.email, u.telefone, u.tipo, i.qr_code 
      FROM usuario u 
      LEFT JOIN idoso i ON u.id = i.id 
      WHERE u.email = ? AND u.senha = ?
    `,
      [email.toLowerCase().trim(), passwordHash],
    );
  },

  // --- READ (Busca) ---
  async getAllIdosos(): Promise<Usuario[]> {
    // Retorna uma lista de Usuários
    const db = await getDatabase();

    return await db.getAllAsync<Usuario>(`
      SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, u.criado_em, i.qr_code 
      FROM usuario u 
      INNER JOIN idoso i ON u.id = i.id
    `);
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
