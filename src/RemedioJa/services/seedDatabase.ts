import { getDatabase } from "../database/database";

export async function seedParaMeuUsuario(meuIdReal: number) {
    const db = await getDatabase();

    try {
        await db.withTransactionAsync(async () => {
            // 1. Limpa os dados antigos
            await db.runAsync(`DELETE FROM evento_sos`);
            await db.runAsync(`DELETE FROM notificacao`);
            await db.runAsync(`DELETE FROM registro_ingestao`);
            await db.runAsync(`DELETE FROM agendamento`);
            await db.runAsync(`DELETE FROM medicamento`);
            await db.runAsync(`DELETE FROM vinculo_cuidador`);

            // 2. Cria os pacientes fakes
            await db.runAsync(`INSERT OR REPLACE INTO usuario (id, nome, telefone, tipo, email, senha) VALUES (991, 'Dona Marlene', '11999999999', 'IDOSO', 'marlene@fake.com', '123')`);
            await db.runAsync(`INSERT OR REPLACE INTO usuario (id, nome, telefone, tipo, email, senha) VALUES (992, 'Dona Irene', '11983960686', 'IDOSO', 'irene@fake.com', '123')`);
            await db.runAsync(`INSERT OR REPLACE INTO usuario (id, nome, telefone, tipo, email, senha) VALUES (993, 'Seu Ricardo', '11999999998', 'IDOSO', 'ricardo@fake.com', '123')`);

            await db.runAsync(`INSERT OR REPLACE INTO idoso (id, qr_code) VALUES (991, 'QR-MARLENE')`);
            await db.runAsync(`INSERT OR REPLACE INTO idoso (id, qr_code) VALUES (992, 'QR-IRENE')`);
            await db.runAsync(`INSERT OR REPLACE INTO idoso (id, qr_code) VALUES (993, 'QR-RICARDO')`);

            await db.runAsync(`INSERT OR IGNORE INTO cuidador (id, tipo_cuidador) VALUES (?, 'PROFISSIONAL')`, [meuIdReal]);

            // 3. Vínculos com o seu ID (INSERT OR IGNORE evita erros se você apertar 2 vezes)
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [991, meuIdReal]);
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [992, meuIdReal]);
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [993, meuIdReal]);

            // 4. Remédios e Agendamentos
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (881, 991, 'Losartana', '50', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (882, 992, 'Insulina', '10', 'ui')`);

            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (771, 881, '08:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`);
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (772, 882, '12:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`);

            // 5. Ingestões
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (771, 991, datetime('now','-1 day'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (772, 992, datetime('now','-1 day'), 'PULADO')`);

            // 6. Notificações e Alertas
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'DOSE_PERDIDA', 'Marlene esqueceu Losartana ontem')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'ALERTA_DOSE', 'Dose atrasada hoje pela manhã')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'SOS', 'Marlene acionou botão SOS!')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (992, 'ESTOQUE_BAIXO', 'Atenção: Insulina da Irene está acabando')`);

            // 7. SOS Events
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (991, -22.733, -47.647, datetime('now', '-1 day'), 1)`);
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (992, -22.735, -47.649, datetime('now', '-2 days'), 0)`);
        });

        console.log("✅ Seed finalizado com sucesso!");
    } catch (error) {
        console.error("❌ Erro fatal no seed:", error);
        throw error; // Joga o erro para a tela ver
    }
}