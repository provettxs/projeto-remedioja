import { getDatabase } from "../database/database"; 

type PacienteOption = {
    id: number;
    nome: string;
};

type Adesao = {
    percentual: number;
    diasCorretos: number;
    diasFalha: number;
};

type EvolucaoItem = {
    dia: string;
    percentual: number;
};

type AlertaItem = {
    id: number;
    tipo: string;
    mensagem: string;
    criado_em: string;
};

type HistoricoItem = {
    id: number;
    status: "ok" | "alerta" | "erro";
    texto: string;
};

type FrequenciaSOS = {
    ultimos7Dias: number;
    ultimos30Dias: number;
};

export type DashboardMedico = {
    nomeMedico: string;
    paciente: {
        id: number;
        nome: string;
    };
    adesao: Adesao;
    evolucao: EvolucaoItem[];
    alertas: string[];
    historico: HistoricoItem[];
    frequenciaSOS: FrequenciaSOS;
};

function traduzirStatus(statusBanco: string): "ok" | "alerta" | "erro" {
    if (statusBanco === "TOMADO") return "ok";
    if (statusBanco === "ADIADO") return "alerta";
    return "erro"; // PULADO ou PENDENTE
}

function formatarDataBR(data: string) {
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
    });
}

function formatarDataHoraBR(data: string) {
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
    }) + " - " + d.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export async function buscarPacientesDoCuidador(cuidadorId: number): Promise<PacienteOption[]> {
    const db = await getDatabase();

    const pacientes = await db.getAllAsync(
        `
    SELECT u.id, u.nome
    FROM vinculo_cuidador vc
    INNER JOIN usuario u ON u.id = vc.idoso_id
    WHERE vc.cuidador_id = ?
      AND vc.status = 'ATIVO'
    ORDER BY u.nome
    `,
        [cuidadorId]
    ) as PacienteOption[];

    return pacientes;
}

export async function buscarDashboardMedico(
    cuidadorId: number,
    idosoId: number
): Promise<DashboardMedico> {
    const db = await getDatabase();

    // Nome do médico/cuidador
    const medico = await db.getFirstAsync(
        `SELECT nome FROM usuario WHERE id = ?`,
        [cuidadorId]
    ) as { nome: string } | null;

    // Nome do paciente
    const paciente = await db.getFirstAsync(
        `SELECT id, nome FROM usuario WHERE id = ?`,
        [idosoId]
    ) as { id: number; nome: string } | null;

    if (!paciente) {
        throw new Error("Paciente não encontrado.");
    }

    // =========================================
    // ADESÃO DOS ÚLTIMOS 30 DIAS
    // =========================================
    const resumoAdesao = await db.getFirstAsync(
        `
    SELECT
      SUM(CASE WHEN ri.status = 'TOMADO' THEN 1 ELSE 0 END) AS tomados,
      SUM(CASE WHEN ri.status IN ('PULADO', 'ADIADO', 'PENDENTE') THEN 1 ELSE 0 END) AS falhas,
      COUNT(*) AS total
    FROM registro_ingestao ri
    INNER JOIN agendamento a ON a.id = ri.agendamento_id
    INNER JOIN medicamento m ON m.id = a.medicamento_id
    WHERE m.idoso_id = ?
      AND date(ri.data_hora_prevista) >= date('now', '-29 day')
    `,
        [idosoId]
    ) as {
        tomados: number | null;
        falhas: number | null;
        total: number | null;
    } | null;

    const total = Number(resumoAdesao?.total ?? 0);
    const tomados = Number(resumoAdesao?.tomados ?? 0);
    const falhas = Number(resumoAdesao?.falhas ?? 0);

    const percentual = total > 0 ? Math.round((tomados / total) * 100) : 0;

    // Dias corretos e dias com falha
    const dias = await db.getAllAsync(
        `
    SELECT
      date(ri.data_hora_prevista) AS dia,
      SUM(CASE WHEN ri.status = 'TOMADO' THEN 1 ELSE 0 END) AS tomados,
      SUM(CASE WHEN ri.status IN ('PULADO', 'ADIADO', 'PENDENTE') THEN 1 ELSE 0 END) AS falhas
    FROM registro_ingestao ri
    INNER JOIN agendamento a ON a.id = ri.agendamento_id
    INNER JOIN medicamento m ON m.id = a.medicamento_id
    WHERE m.idoso_id = ?
      AND date(ri.data_hora_prevista) >= date('now', '-29 day')
    GROUP BY date(ri.data_hora_prevista)
    ORDER BY date(ri.data_hora_prevista)
    `,
        [idosoId]
    ) as {
        dia: string;
        tomados: number;
        falhas: number;
    }[];

    const diasCorretos = dias.filter((d) => Number(d.falhas) === 0 && Number(d.tomados) > 0).length;
    const diasFalha = dias.filter((d) => Number(d.falhas) > 0).length;

    // =========================================
    // EVOLUÇÃO DOS ÚLTIMOS 7 DIAS
    // =========================================
    const evolucaoRaw = await db.getAllAsync(
        `
    SELECT
      date(ri.data_hora_prevista) AS dia,
      SUM(CASE WHEN ri.status = 'TOMADO' THEN 1 ELSE 0 END) AS tomados,
      COUNT(*) AS total
    FROM registro_ingestao ri
    INNER JOIN agendamento a ON a.id = ri.agendamento_id
    INNER JOIN medicamento m ON m.id = a.medicamento_id
    WHERE m.idoso_id = ?
      AND date(ri.data_hora_prevista) >= date('now', '-6 day')
    GROUP BY date(ri.data_hora_prevista)
    ORDER BY date(ri.data_hora_prevista)
    `,
        [idosoId]
    ) as {
        dia: string;
        tomados: number;
        total: number;
    }[];

    const evolucao: EvolucaoItem[] = evolucaoRaw.map((item) => ({
        dia: formatarDataBR(item.dia),
        percentual:
            Number(item.total) > 0
                ? Math.round((Number(item.tomados) / Number(item.total)) * 100)
                : 0,
    }));

    // =========================================
    // ALERTAS RECENTES
    // =========================================
    const notificacoes = await db.getAllAsync(
        `
    SELECT id, tipo, mensagem, criado_em
    FROM notificacao
    WHERE usuario_id = ?
    ORDER BY datetime(criado_em) DESC
    LIMIT 5
    `,
        [idosoId]
    ) as AlertaItem[];

    // Também adiciona SOS recente como alerta
    const sosRecentes = await db.getAllAsync(
        `
    SELECT data_hora
    FROM evento_sos
    WHERE idoso_id = ?
    ORDER BY datetime(data_hora) DESC
    LIMIT 3
    `,
        [idosoId]
    ) as { data_hora: string }[];

    const alertas: string[] = [
        ...notificacoes.map((n) => n.mensagem),
        ...sosRecentes.map((s) => `Evento SOS registrado em ${formatarDataHoraBR(s.data_hora)}`),
    ].slice(0, 5);

    // =========================================
    // HISTÓRICO RECENTE
    // =========================================
    const historicoRaw = await db.getAllAsync(
        `
    SELECT
      ri.id,
      m.nome AS nome_medicamento,
      ri.status AS status_banco,
      COALESCE(ri.data_hora_confirmacao, ri.data_hora_prevista) AS data_ref
    FROM registro_ingestao ri
    INNER JOIN agendamento a ON a.id = ri.agendamento_id
    INNER JOIN medicamento m ON m.id = a.medicamento_id
    WHERE m.idoso_id = ?
    ORDER BY datetime(COALESCE(ri.data_hora_confirmacao, ri.data_hora_prevista)) DESC
    LIMIT 10
    `,
        [idosoId]
    ) as {
        id: number;
        nome_medicamento: string;
        status_banco: string;
        data_ref: string;
    }[];

    const historico: HistoricoItem[] = historicoRaw.map((item) => {
        let descricao = "";

        if (item.status_banco === "TOMADO") descricao = "Tomou corretamente";
        else if (item.status_banco === "ADIADO") descricao = "Dose adiada";
        else if (item.status_banco === "PULADO") descricao = "Dose pulada";
        else descricao = "Dose pendente";

        return {
            id: item.id,
            status: traduzirStatus(item.status_banco),
            texto: `${formatarDataHoraBR(item.data_ref)} - ${item.nome_medicamento} - ${descricao}`,
        };
    });

    // =========================================
    // FREQUÊNCIA DE SOS
    // =========================================
    const sos7 = await db.getFirstAsync(
        `
    SELECT COUNT(*) AS total
    FROM evento_sos
    WHERE idoso_id = ?
      AND datetime(data_hora) >= datetime('now', '-7 day')
    `,
        [idosoId]
    ) as { total: number } | null;

    const sos30 = await db.getFirstAsync(
        `
    SELECT COUNT(*) AS total
    FROM evento_sos
    WHERE idoso_id = ?
      AND datetime(data_hora) >= datetime('now', '-30 day')
    `,
        [idosoId]
    ) as { total: number } | null;

    return {
        nomeMedico: medico?.nome ?? "Cuidador",
        paciente: {
            id: paciente.id,
            nome: paciente.nome,
        },
        adesao: {
            percentual,
            diasCorretos,
            diasFalha,
        },
        evolucao,
        alertas,
        historico,
        frequenciaSOS: {
            ultimos7Dias: Number(sos7?.total ?? 0),
            ultimos30Dias: Number(sos30?.total ?? 0),
        },
    };
}