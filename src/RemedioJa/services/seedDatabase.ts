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

            // 3. Vínculos com o seu ID 
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [991, meuIdReal]);
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [992, meuIdReal]);
            await db.runAsync(`INSERT OR IGNORE INTO vinculo_cuidador (idoso_id, cuidador_id, status) VALUES (?, ?, 'ATIVO')`, [993, meuIdReal]);

            
            // 4. REMÉDIOS E AGENDAMENTOS (Base ampla)
            
            // Dona Marlene (991) - Remédios de pressão, diabetes e estômago
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (881, 991, 'Losartana', '50', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (883, 991, 'Metformina', '500', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (884, 991, 'Omeprazol', '20', 'mg')`);

            // Dona Irene (992) - Diabetes, circulação e humor
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (882, 992, 'Insulina', '10', 'ui')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (885, 992, 'AAS', '100', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (886, 992, 'Sertralina', '50', 'mg')`);

            // Seu Ricardo (993) - Colesterol, coração e vitaminas
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (887, 993, 'Sinvastatina', '40', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (888, 993, 'Atenolol', '25', 'mg')`);
            await db.runAsync(`INSERT INTO medicamento (id, idoso_id, nome, dosagem, unidade) VALUES (889, 993, 'Vitamina D', '5000', 'ui')`);

            // Agendamentos
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (771, 881, '08:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Marlene - Losartana
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (773, 883, '12:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Marlene - Metformina Almoço
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (774, 883, '20:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Marlene - Metformina Jantar
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (775, 884, '06:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Marlene - Omeprazol Jejum

            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (772, 882, '07:30', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Irene - Insulina
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (776, 885, '10:00', 'SEG,QUA,SEX')`); // Irene - AAS alternado
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (777, 886, '21:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Irene - Sertralina noite

            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (778, 887, '22:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Ricardo - Sinvastatina
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (779, 888, '09:00', 'SEG,TER,QUA,QUI,SEX,SAB,DOM')`); // Ricardo - Atenolol
            await db.runAsync(`INSERT INTO agendamento (id, medicamento_id, horario, dias_semana) VALUES (780, 889, '10:00', 'SAB,DOM')`); // Ricardo - Vitamina D Fim de Semana

            
            // 5. HISTÓRICO DE INGESTÕES (Últimos dias)
            
            // Histórico Marlene
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (775, 991, datetime('now','-2 days', 'start of day', '+6 hours'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (771, 991, datetime('now','-2 days', 'start of day', '+8 hours'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (773, 991, datetime('now','-1 day', 'start of day', '+12 hours'), 'PULADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (774, 991, datetime('now','-1 day', 'start of day', '+20 hours'), 'PENDENTE')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (771, 991, datetime('now', 'start of day', '+8 hours'), 'TOMADO')`);

            // Histórico Irene
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (772, 992, datetime('now','-3 days', 'start of day', '+7 hours', '+30 minutes'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (777, 992, datetime('now','-2 days', 'start of day', '+21 hours'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (772, 992, datetime('now','-1 day', 'start of day', '+7 hours', '+30 minutes'), 'PULADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (776, 992, datetime('now','-1 day', 'start of day', '+10 hours'), 'TOMADO')`);

            // Histórico Ricardo
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (779, 993, datetime('now','-2 days', 'start of day', '+9 hours'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (778, 993, datetime('now','-2 days', 'start of day', '+22 hours'), 'TOMADO')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (779, 993, datetime('now','-1 day', 'start of day', '+9 hours'), 'PENDENTE')`);
            await db.runAsync(`INSERT INTO registro_ingestao (agendamento_id, registrado_por, data_hora_prevista, status) VALUES (778, 993, datetime('now','-1 day', 'start of day', '+22 hours'), 'PULADO')`);

           
            // 6. NOTIFICAÇÕES E ALERTAS DIVERSOS
           
            // Marlene
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'DOSE_PERDIDA', 'Marlene esqueceu a Metformina do almoço de ontem.')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'ALERTA_DOSE', 'Marlene registrou a Losartana com 2 horas de atraso.')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (991, 'ESTOQUE_BAIXO', 'Atenção: Omeprazol da Marlene tem menos de 5 comprimidos.')`);

            // Irene
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (992, 'ESTOQUE_BAIXO', 'Atenção: A Insulina da Irene está acabando (Resta 1 ampola).')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (992, 'ALERTA_DOSE', 'Irene pulou a dose de Insulina da manhã.')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (992, 'SOS', 'Irene acionou o botão de emergência SOS!')`);

            // Ricardo        
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (993, 'ALERTA_DOSE', 'Ricardo registrou a Losartana com 2 horas de atraso.')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (993, 'DOSE_PERDIDA', 'Ricardo não tomou a Sinvastatina ontem à noite.')`);
            await db.runAsync(`INSERT INTO notificacao (usuario_id, tipo, mensagem) VALUES (993, 'SOS', 'Ricardo acionou o botão de emergência SOS!')`);

            
            // 7. EVENTOS DE SOS            
            // Marlene:
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (991, -22.7121, -47.6322, datetime('now', '-5 days'), 1)`);

            // Irene:
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (992, -22.7225, -47.6531, datetime('now', '-2 hours'), 0)`);
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (992, -22.7220, -47.6520, datetime('now', '-10 days'), 1)`); // Histórico antigo

            // Ricardo:
            await db.runAsync(`INSERT INTO evento_sos (idoso_id, latitude, longitude, data_hora, resolvido) VALUES (993, -22.7335, -47.6478, datetime('now', '-15 minutes'), 0)`);

        });

        console.log("✅ Seed super alimentado finalizado com sucesso!");
    } catch (error) {
        console.error("❌ Erro fatal no seed:", error);
        throw error;
    }
}