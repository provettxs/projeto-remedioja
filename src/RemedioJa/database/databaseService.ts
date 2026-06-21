import { getApp } from "@react-native-firebase/app";
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "@react-native-firebase/firestore";
import * as Crypto from "expo-crypto";
import { getDatabase } from "./database";

const SENDGRID_API_KEY = process.env.EXPO_PUBLIC_SENDGRID_API_KEY || "";

export interface Usuario {
  id: number;
  id_remoto?: string | null;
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
  async create(
    nome: string,
    email: string,
    senha: string,
    telefone: string,
    tipo: "IDOSO" | "CUIDADOR" | "MEDICO",
  ): Promise<number> {
    const db = await getDatabase();
    let userId: number = 0;
    // 🔥 PASSO 1: Declaramos a variável aqui em cima para ela ficar acessível em todo o método 'create'
    let qrCodeGerado: string | undefined = undefined;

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

        // 🔥 PASSO 2: Atribuímos o valor à variável externa (removendo o 'const' daqui)
        qrCodeGerado = `RJ-${rand}`;

        await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [
          userId,
          qrCodeGerado,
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

    // ESPELHAR O USUÁRIO NO FIREBASE
    // ESPELHAR O USUÁRIO NO FIREBASE
    try {
      const firestoreDb = getFirestore(getApp());

      const dadosFirestore: any = {
        nome: nome,
        email: email.toLowerCase().trim(),
        tipo: tipo,
        id_remoto: String(userId), // O ID do SQLite ("1") vira apenas um campo de consulta interno
        criado_em: serverTimestamp(),
      };

      // Se for idoso, adiciona o QR Code gerado ao payload
      if (tipo === "IDOSO" && qrCodeGerado) {
        dadosFirestore.qr_code = qrCodeGerado;
      }

      // 🚀 CORREÇÃO: Alterado de setDoc/doc para addDoc para gerar IDs únicos automáticos
      await addDoc(collection(firestoreDb, "usuarios"), dadosFirestore);

      console.log(
        `[Firebase] Usuário ${nome} (ID Local: ${userId}) espelhado com sucesso sem sobrescrever!`,
      );
    } catch (firebaseError) {
      console.error(
        "[Firebase] Erro ao espelhar cadastro no Firestore:",
        firebaseError,
      );
    }

    return userId;
  },

  async login(email: string, senhaDigitada: string): Promise<Usuario | null> {
    const db = await getDatabase();

    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      email.toLowerCase().trim() + senhaDigitada,
    );

    return (await db.getFirstAsync(
      `SELECT u.id, u.nome, u.email, u.telefone, u.tipo, u.foto_perfil, p.nome_plano AS plano, i.qr_code 
       FROM usuario u 
       LEFT JOIN idoso i ON u.id = i.id 
       LEFT JOIN plano_assinatura p ON u.id = p.usuario_id
       WHERE u.email = ? AND u.senha = ?`,
      [email.toLowerCase().trim(), hash],
    )) as Usuario | null;
  },

  async getAllIdosos(): Promise<Usuario[]> {
    const db = await getDatabase();
    return (await db.getAllAsync(
      `SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, u.criado_em, i.qr_code 
       FROM usuario u 
       INNER JOIN idoso i ON u.id = i.id`,
    )) as Usuario[];
  },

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

  // --- VÍNCULO REESTRUTURADO COM TRATAMENTO DE CONFLITO DE UNIQUE CONSTRAINT ---
  async vincularCuidador(
    idosoIdExterno: string | number,
    profissionalId: number,
    nomeReal?: string,
    emailReal?: string,
  ): Promise<{
    ok: boolean;
    mensagem: string;
    idoso_id?: number;
    idoso_nome?: string;
  }> {
    const db = await getDatabase();
    const idosoIdReal = Number(idosoIdExterno);

    // Definição de placeholders dinâmicos para evitar colisões na constraint UNIQUE do email
    const emailFinal = emailReal || `id_${idosoIdReal}@remedioja.tmp`;
    const nomeFinal = nomeReal || "Paciente Sincronizado";

    console.log(
      `[SQLite Local] Vinculando Cuidador. Idoso ID: ${idosoIdReal} ao Profissional ID: ${profissionalId}`,
    );

    try {
      await db.withTransactionAsync(async () => {
        // 1. Inserimos ou atualizamos o Idoso na tabela PAI (usuario) persistindo o nome/email corretos vindos da nuvem
        await db.runAsync(
          `INSERT INTO usuario (id, nome, email, senha, telefone, tipo) 
           VALUES (?, ?, ?, '', '', 'IDOSO')
           ON CONFLICT(id) DO UPDATE SET nome = excluded.nome, email = excluded.email, tipo='IDOSO'`,
          [idosoIdReal, nomeFinal, emailFinal],
        );

        // 2. Garante a consistência na tabela FILHA (idoso)
        await db.runAsync(
          `INSERT INTO idoso (id, qr_code) 
           VALUES (?, ?)
           ON CONFLICT(id) DO NOTHING`,
          [idosoIdReal, `RJ-TEMP-${idosoIdReal}`],
        );

        // 3. Garante o Profissional na tabela PAI (usuario)
        await db.runAsync(
          `INSERT INTO usuario (id, nome, email, senha, telefone, tipo) 
           VALUES (?, 'Usuário Atual', ?, '', '', 'CUIDADOR')
           ON CONFLICT(id) DO NOTHING`,
          [profissionalId, `cuidador_${profissionalId}@remedioja.tmp`],
        );

        // 4. Garante o Profissional na tabela FILHA (cuidador)
        await db.runAsync(
          `INSERT INTO cuidador (id, tipo_cuidador) 
           VALUES (?, 'PROFISSIONAL')
           ON CONFLICT(id) DO NOTHING`,
          [profissionalId],
        );

        // 5. Cria o relacionamento final sem violar restrições
        await db.runAsync(
          `INSERT INTO vinculo_cuidador (idoso_id, cuidador_id, status)
           VALUES (?, ?, 'ATIVO')
           ON CONFLICT(idoso_id, cuidador_id) DO UPDATE SET status = 'ATIVO'`,
          [idosoIdReal, profissionalId],
        );
      });

      return {
        ok: true,
        mensagem: "Vínculo de cuidador sincronizado com sucesso!",
        idoso_id: idosoIdReal,
        idoso_nome: nomeFinal,
      };
    } catch (error) {
      console.error("Erro de restrição no SQLite local (Cuidador):", error);
      return { ok: false, mensagem: "Erro ao salvar o vínculo localmente." };
    }
  },

  async vincularMedico(
    idosoIdExterno: string | number,
    profissionalId: number,
    nomeReal?: string,
    emailReal?: string,
  ): Promise<{
    ok: boolean;
    mensagem: string;
    idoso_id?: number;
    idoso_nome?: string;
  }> {
    const db = await getDatabase();
    const idosoIdReal = Number(idosoIdExterno);

    const emailFinal = emailReal || `id_${idosoIdReal}@remedioja.tmp`;
    const nomeFinal = nomeReal || "Paciente Sincronizado";

    console.log(
      `[SQLite Local] Vinculando Médico. Idoso ID: ${idosoIdReal} ao Profissional ID: ${profissionalId}`,
    );

    try {
      await db.withTransactionAsync(async () => {
        // 1. Garante o Idoso na tabela pai (usuario)
        await db.runAsync(
          `INSERT INTO usuario (id, nome, email, senha, telefone, tipo) 
           VALUES (?, ?, ?, '', '', 'IDOSO')
           ON CONFLICT(id) DO UPDATE SET nome = excluded.nome, email = excluded.email, tipo='IDOSO'`,
          [idosoIdReal, nomeFinal, emailFinal],
        );

        // 2. Garante a tabela filha (idoso)
        await db.runAsync(
          `INSERT INTO idoso (id, qr_code) 
           VALUES (?, ?)
           ON CONFLICT(id) DO NOTHING`,
          [idosoIdReal, `RJ-TEMP-${idosoIdReal}`],
        );

        // 3. Garante o Médico na tabela PAI (usuario)
        await db.runAsync(
          `INSERT INTO usuario (id, nome, email, senha, telefone, tipo) 
           VALUES (?, 'Médico Cadastrado', ?, '', '', 'MEDICO')
           ON CONFLICT(id) DO NOTHING`,
          [profissionalId, `medico_${profissionalId}@remedioja.tmp`],
        );

        // 4. Garante o Médico na tabela FILHA (medico)
        await db.runAsync(
          `INSERT INTO medico (id, crm) 
           VALUES (?, '000000-MG')
           ON CONFLICT(id) DO NOTHING`,
          [profissionalId],
        );

        // 5. Cria a relação na tabela de junção do médico
        await db.runAsync(
          `INSERT INTO vinculo_medico (idoso_id, medico_id, status)
           VALUES (?, ?, 'ATIVO')
           ON CONFLICT(idoso_id, medico_id) DO UPDATE SET status = 'ATIVO'`,
          [idosoIdReal, profissionalId],
        );
      });

      return {
        ok: true,
        mensagem: "Vínculo de médico sincronizado com sucesso!",
        idoso_id: idosoIdReal,
        idoso_nome: nomeFinal,
      };
    } catch (error) {
      console.error("Erro de restrição no SQLite local (Médico):", error);
      return {
        ok: false,
        mensagem: "Erro ao salvar o vínculo do médico localmente.",
      };
    }
  },

  async vincularIdoso(
    idosoIdExterno: string | number,
    profissionalId: number,
    nomeReal?: string,
    emailReal?: string,
  ): Promise<{
    ok: boolean;
    mensagem: string;
    idoso_id?: number;
    idoso_nome?: string;
  }> {
    return this.vincularCuidador(
      idosoIdExterno,
      profissionalId,
      nomeReal,
      emailReal,
    );
  },

  async getPacientesVinculados(cuidadorId: number): Promise<Usuario[]> {
    const db = await getDatabase();
    try {
      console.log(
        `[SQLite Local] Buscando pacientes vinculados para o Cuidador ID: ${cuidadorId}`,
      );

      // Faz o JOIN usando a tabela de vínculo e buscando o nome/dados reais salvos no 'usuario'
      const rows = await db.getAllAsync(
        `SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, i.qr_code
         FROM vinculo_cuidador v
         INNER JOIN usuario u ON v.idoso_id = u.id
         LEFT JOIN idoso i ON u.id = i.id
         WHERE v.cuidador_id = ? AND v.status = 'ATIVO'`,
        [cuidadorId],
      );

      return rows as Usuario[];
    } catch (error) {
      console.error(
        "Erro ao buscar pacientes vinculados no SQLite local:",
        error,
      );
      return [];
    }
  },

  // --- SOS COORDENADO LOCALMENTE E COM EXPORTAÇÃO PARA O CLOUD FIRESTORE ---
  async acionarSOS(
    idosoId: number,
    latitude: number = 0,
    longitude: number = 0,
  ): Promise<void> {
    const db = await getDatabase();
    const dataHora = new Date().toISOString();

    // 1. Grava o log do evento histórico no SQLite local do idoso
    await db.runAsync(
      `INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora)
       VALUES (?, ?, ?, ?)`,
      [idosoId, latitude, longitude, dataHora],
    );

    // 2. Coleta o nome real do idoso para estruturar o alerta
    const idoso = (await db.getFirstAsync(
      "SELECT nome FROM usuario WHERE id = ?",
      [idosoId],
    )) as { nome: string } | null;
    const nomeIdoso = idoso?.nome ?? "Idoso";

    // 3. Monta e distribui os registros locais de notificação para a lista local do app
    const vinculados = (await db.getAllAsync(
      `SELECT cuidador_id FROM vinculo_cuidador
       WHERE idoso_id = ? AND status = 'ATIVO'`,
      [idosoId],
    )) as { cuidador_id: number }[];

    for (const v of vinculados) {
      await db.runAsync(
        `INSERT INTO notificacao (usuario_id, tipo, mensagem)
         VALUES (?, 'SOS', ?)`,
        [
          v.cuidador_id,
          `🚨 SOS acionado por ${nomeIdoso}! Verifique imediatamente.`,
        ],
      );
    }

    await db.runAsync(
      `INSERT INTO notificacao (usuario_id, tipo, mensagem)
       VALUES (?, 'SOS', ?)`,
      [idosoId, "Seu pedido de ajuda foi enviado aos seus contatos."],
    );

    // 🔥 MODIFICAÇÃO ATIVA: Dispara o Alerta em tempo real direto para o Cloud Firestore
    try {
      const firestoreDb = getFirestore(getApp());
      await addDoc(collection(firestoreDb, "alertas_sos"), {
        idoso_id: idosoId,
        idoso_nome: nomeIdoso,
        latitude: latitude,
        longitude: longitude,
        criado_em: serverTimestamp(), // O timestamp do servidor assegura a janela de tempo real
        mensagem: `🚨 SOS acionado por ${nomeIdoso}! Verifique imediatamente.`,
      });
      console.log(
        `[Firebase Cloud] Evento SOS de ${nomeIdoso} publicado com sucesso!`,
      );
    } catch (firebaseError) {
      console.error(
        "[Firebase Cloud] Erro na transmissão do evento SOS para a nuvem:",
        firebaseError,
      );
    }
  },

  async criarCodigoVerificacao(email: string): Promise<string> {
    const db = await getDatabase();
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    const expiracao = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await db.runAsync(
      "INSERT INTO email_verificacao (email, codigo, expiracao) VALUES (?, ?, ?)",
      [email.toLowerCase().trim(), codigo, expiracao],
    );
    return codigo;
  },

  async verificarCodigo(email: string, codigo: string): Promise<boolean> {
    const db = await getDatabase();
    const registro = (await db.getFirstAsync(
      `SELECT id, expiracao FROM email_verificacao 
       WHERE email = ? AND codigo = ? AND usado = 0 
       ORDER BY criado_em DESC LIMIT 1`,
      [email.toLowerCase().trim(), codigo],
    )) as any;

    if (!registro) return false;
    if (new Date() > new Date(registro.expiracao)) return false;

    await db.runAsync("UPDATE email_verificacao SET usado = 1 WHERE id = ?", [
      registro.id,
    ]);
    return true;
  },

  async reenviarCodigo(email: string): Promise<string | null> {
    const db = await getDatabase();

    // Deleta qualquer código anterior ativo para esse e-mail para evitar duplicidade
    await db.runAsync(
      "DELETE FROM email_verificacao WHERE email = ? AND usado = 0",
      [email.toLowerCase().trim()],
    );

    // Gera um novinho com mais 10 minutos de validade
    return await this.criarCodigoVerificacao(email);
  },
};

// ENVIO DE E-MAIL VIA REST
export const EmailService = {
  async enviarCodigoVerificacao(emailDestino: string, codigo: string) {
    const msg = {
      personalizations: [{ to: [{ email: emailDestino }] }],
      from: {
        email: "officialremedioja@gmail.com",
      },
      subject: "RemédioJá - Código de Verificação",
      content: [
        {
          type: "text/plain",
          value: `Seu código de verificação é: ${codigo}\nEle expira em 10 minutos.`,
        },
      ],
    };

    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(msg),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`SendGrid error: ${response.status} - ${errorBody}`);
    }
  },
};
