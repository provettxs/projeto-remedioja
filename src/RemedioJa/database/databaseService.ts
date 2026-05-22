import * as Crypto from "expo-crypto";
import { getDatabase } from "./database";

const SENDGRID_API_KEY = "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";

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
            const result = await db.runAsync(
                "INSERT INTO usuario (nome, email, senha, telefone, tipo) VALUES (?, ?, ?, ?, ?)",
                [nome, email.toLowerCase().trim(), hash, telefone, tipo]
            );
            userId = result.lastInsertRowId;

            if (tipo === "IDOSO") {
                const qrCode = `QR_${Date.now()}`;
                await db.runAsync("INSERT INTO idoso (id, qr_code) VALUES (?, ?)", [
                    userId,
                    qrCode,
                ]);
            } else if (tipo === "CUIDADOR") {
                await db.runAsync(
                    "INSERT INTO cuidador (id, tipo_cuidador) VALUES (?, 'FAMILIAR')",
                    [userId]
                );
            } else if (tipo === "MEDICO") {
                await db.runAsync("INSERT INTO medico (id) VALUES (?)", [userId]);
            }
        });

        return userId;
    },

    async login(email: string, senhaDigitada: string): Promise<Usuario | null> {
        const db = await getDatabase();

        const hash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            email.toLowerCase().trim() + senhaDigitada
        );

        return (await db.getFirstAsync(
            `SELECT u.id, u.nome, u.email, u.telefone, u.tipo, u.foto_perfil, p.nome_plano AS plano, i.qr_code 
       FROM usuario u 
       LEFT JOIN idoso i ON u.id = i.id 
       LEFT JOIN plano_assinatura p ON u.id = p.usuario_id
       WHERE u.email = ? AND u.senha = ?`,
            [email.toLowerCase().trim(), hash]
        )) as Usuario | null;
    },

    async getAllIdosos(): Promise<Usuario[]> {
        const db = await getDatabase();
        return (await db.getAllAsync(
            `SELECT u.id, u.nome, u.email, u.telefone, u.foto_perfil, u.tipo, u.criado_em, i.qr_code 
       FROM usuario u 
       INNER JOIN idoso i ON u.id = i.id`
        )) as Usuario[];
    },

    async updateUsuario(id: number, nome: string, telefone: string, foto: string | null) {
        const db = await getDatabase();
        return await db.runAsync(
            "UPDATE usuario SET nome = ?, telefone = ?, foto_perfil = ? WHERE id = ?",
            [nome, telefone, foto, id]
        );
    },

    async deleteUsuario(id: number) {
        const db = await getDatabase();
        return await db.runAsync("DELETE FROM usuario WHERE id = ?", [id]);
    },

    async criarCodigoVerificacao(email: string): Promise<string> {
        const db = await getDatabase();
        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expiracao = new Date(Date.now() + 10 * 60 * 1000).toISOString();

        await db.runAsync(
            "INSERT INTO email_verificacao (email, codigo, expiracao) VALUES (?, ?, ?)",
            [email.toLowerCase().trim(), codigo, expiracao]
        );
        return codigo;
    },

    async verificarCodigo(email: string, codigo: string): Promise<boolean> {
        const db = await getDatabase();
        const registro = await db.getFirstAsync(
            `SELECT id, expiracao FROM email_verificacao 
       WHERE email = ? AND codigo = ? AND usado = 0 
       ORDER BY criado_em DESC LIMIT 1`,
            [email.toLowerCase().trim(), codigo]
        ) as any;

        if (!registro) return false;
        if (new Date() > new Date(registro.expiracao)) return false;

        await db.runAsync(
            "UPDATE email_verificacao SET usado = 1 WHERE id = ?",
            [registro.id]
        );
        return true;
    },

    async reenviarCodigo(email: string): Promise<string | null> {
        const db = await getDatabase();
        const ultimo = await db.getFirstAsync(
            `SELECT id, expiracao FROM email_verificacao 
       WHERE email = ? AND usado = 0 
       ORDER BY criado_em DESC LIMIT 1`,
            [email.toLowerCase().trim()]
        ) as any;

        if (ultimo && new Date() > new Date(ultimo.expiracao)) {
            await db.runAsync("DELETE FROM email_verificacao WHERE id = ?", [ultimo.id]);
            return await this.criarCodigoVerificacao(email);
        }
        return null;
    },
};

// ENVIO DE E-MAIL VIA REST
export const EmailService = {
    async enviarCodigoVerificacao(emailDestino: string, codigo: string) {
        const msg = {
            personalizations: [{ to: [{ email: emailDestino }] }],
            from: {
                email: "officialremedioja@gmail.com"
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