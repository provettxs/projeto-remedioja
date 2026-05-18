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
  plano?: string;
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
    tipo: "IDOSO" | "CUIDADOR" | "MEDICO",
  ): Promise<number> {
    const db = await getDatabase();
    let userId: number = 0;

    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      email.toLowerCase().trim() + senha,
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
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        const rand = Array.from({ length: 6 }, () =>
          chars.charAt(Math.floor(Math.random() * chars.length)),
        ).join("");
        const qrCode = `RJ-${rand}`;
        await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [
          userId,
          qrCode,
        ]);
      } else if (tipo === "CUIDADOR") {
        await db.runAsync(
          "INSERT INTO cuidador (id, tipo_cuidador) VALUES (?, 'FAMILIAR')",
          [userId],
        );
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
      email.toLowerCase().trim() + senhaDigitada,
    );

    // CORRIGIDO O RETORNO E A VARIÁVEL
    return (await db.getFirstAsync(
      `
      SELECT u.id, u.nome, u.email, u.telefone, u.tipo, u.foto_perfil, p.nome_plano AS plano, i.qr_code 
      FROM usuario u 
      LEFT JOIN idoso i ON u.id = i.id 
      LEFT JOIN plano_assinatura p ON u.id = p.usuario_id
      WHERE u.email = ? AND u.senha = ?
    `,
      [email.toLowerCase().trim(), hash], // CORRIGIDO PARA 'hash'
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
    `,
    )) as Usuario[];
  },

  // --- UPDATE (Atualização) ---
  async updateUsuario(
    id: number,
    nome: string,
    telefone: string,
    foto: string | null,
  ) {
    const db = await getDatabase();
    return await db.runAsync(
      "UPDATE usuario SET nome = ?, telefone = ?, foto_perfil = ? WHERE id = ?",
      [nome, telefone, foto, id],
    );
  },

  // --- DELETE (Exclusão) ---
  async deleteUsuario(id: number) {
    const db = await getDatabase();
    return await db.runAsync("DELETE FROM usuario WHERE id = ?", [id]);
  },

  // --- QR CODE: busca o código do idoso logado ---
  async getQrCodeIdoso(usuarioId: number): Promise<string | null> {
    const db = await getDatabase();
    const row = (await db.getFirstAsync(
      "SELECT qr_code FROM idoso WHERE id = ?",
      [usuarioId],
    )) as { qr_code: string } | null;
    return row?.qr_code ?? null;
  },

  // --- VÍNCULO: cria vínculo entre idoso (pelo qr_code) e cuidador/médico ---
  async vincularCuidador(
    qrCode: string,
    profissionalId: number,
  ): Promise<{ ok: boolean; mensagem: string }> {
    const db = await getDatabase();
    const idoso = (await db.getFirstAsync(
      "SELECT id FROM idoso WHERE qr_code = ?",
      [qrCode],
    )) as { id: number } | null;
    if (!idoso) return { ok: false, mensagem: "Código não encontrado. Verifique e tente novamente." };

    // Garante que o profissional existe na tabela 'cuidador' (médicos também usam essa tabela de vínculo)
    const jaExisteCuidador = await db.getFirstAsync(
      "SELECT id FROM cuidador WHERE id = ?",
      [profissionalId],
    ) as { id: number } | null;
    if (!jaExisteCuidador) {
      // Médico ou qualquer outro tipo: insere como PROFISSIONAL para viabilizar o vínculo
      await db.runAsync(
        "INSERT OR IGNORE INTO cuidador (id, tipo_cuidador) VALUES (?, 'PROFISSIONAL')",
        [profissionalId],
      );
    }

    try {
      await db.runAsync(
        `INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status)
         VALUES (?, ?, 'ATIVO')`,
        [idoso.id, profissionalId],
      );
      await db.runAsync(
        `UPDATE vinculo_cuidador SET status = 'ATIVO'
         WHERE idoso_id = ? AND cuidador_id = ?`,
        [idoso.id, profissionalId],
      );
      return { ok: true, mensagem: "Vínculo criado com sucesso!" };
    } catch {
      return { ok: false, mensagem: "Erro ao criar vínculo." };
    }
  },

  // --- VÍNCULO: fluxo inverso — idoso escaneia QR de cuidador/médico ---
  async vincularIdoso(
    qrCode: string,
    idosoId: number,
  ): Promise<{ ok: boolean; mensagem: string }> {
    const db = await getDatabase();
    const idoso = (await db.getFirstAsync(
      "SELECT id FROM idoso WHERE qr_code = ?",
      [qrCode],
    )) as { id: number } | null;
    if (!idoso) return { ok: false, mensagem: "Código inválido." };

    // Reutiliza vincularCuidador para garantir a mesma lógica de compatibilidade com médicos
    return this.vincularCuidador(qrCode, idosoId);
  },

  // --- SOS: grava evento e cria notificações para todos os vinculados ---
  async acionarSOS(
    idosoId: number,
    latitude: number = 0,
    longitude: number = 0,
  ): Promise<void> {
    const db = await getDatabase();
    const dataHora = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora)
       VALUES (?, ?, ?, ?)`,
      [idosoId, latitude, longitude, dataHora],
    );

    const idoso = (await db.getFirstAsync(
      "SELECT nome FROM usuario WHERE id = ?",
      [idosoId],
    )) as { nome: string } | null;
    const nomeIdoso = idoso?.nome ?? "Idoso";

    const vinculados = (await db.getAllAsync(
      `SELECT cuidador_id FROM vinculo_cuidador
       WHERE idoso_id = ? AND status = 'ATIVO'`,
      [idosoId],
    )) as { cuidador_id: number }[];

    for (const v of vinculados) {
      await db.runAsync(
        `INSERT INTO notificacao (usuario_id, tipo, mensagem)
         VALUES (?, 'SOS', ?)`,
        [v.cuidador_id, `🚨 SOS acionado por ${nomeIdoso}! Verifique imediatamente.`],
      );
    }

    await db.runAsync(
      `INSERT INTO notificacao (usuario_id, tipo, mensagem)
       VALUES (?, 'SOS', ?)`,
      [idosoId, "Seu pedido de ajuda foi enviado aos seus contatos."],
    );
  },
};
