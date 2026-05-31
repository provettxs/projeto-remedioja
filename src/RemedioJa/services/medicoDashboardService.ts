import { getApp } from "@react-native-firebase/app";
import {
    getFirestore,
    collection,
    query,
    where,
    getDocs,
    getDoc,
    doc,
    orderBy,
    limit,
    Timestamp,
} from "@react-native-firebase/firestore";

// Inicializa o Firestore seguindo seu padrão
const db = getFirestore(getApp());

type PacienteOption = {
    id: string | number;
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

type HistoricoItem = {
    id: number | string;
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
        id: string | number;
        nome: string;
    };
    adesao: Adesao;
    evolucao: EvolucaoItem[];
    alertas: string[];
    historico: HistoricoItem[];
    frequenciaSOS: FrequenciaSOS;
};

// Traduz o status baseado nos textos salvos pelo seu FirebaseSyncService
function traduzirStatus(statusBanco: string): "ok" | "alerta" | "erro" {
    if (statusBanco === "No horário") return "ok";
    if (statusBanco === "Atrasado") return "alerta";
    return "erro"; // Caso adicione 'Pulado' ou 'Não tomado' futuramente
}

function formatarDataBR(dataStr: string) {
    const d = new Date(dataStr + "T12:00:00"); // Força o meio-dia para evitar problemas de fuso horário
    if (isNaN(d.getTime())) return dataStr;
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

/**
 * Busca os pacientes vinculados ao cuidador diretamente da coleção 'vinculos'
 */
export async function buscarPacientesDoMedico(medicoId: string | number): Promise<PacienteOption[]> {
    try {
        const q = query(
            collection(db, "vinculos"),
            where("medico_id", "==", String(medicoId)),
            where("status", "==", "ATIVO")
        );

        const querySnapshot = await getDocs(q);
        const pacientes: PacienteOption[] = [];

        // Usamos um for...of no lugar de forEach para podermos usar o 'await' na busca do nome
        for (const docSnap of querySnapshot.docs) {
            const data = docSnap.data();

            if (data.idoso_id) {
                let nomePaciente = data.idoso_nome;

                // Se o nome não estiver salvo no vínculo, busca na coleção 'usuarios' do Firestore
                if (!nomePaciente) {
                    const pacienteDoc = await getDoc(doc(db, "usuarios", String(data.idoso_id)));

                    if (pacienteDoc.exists() && pacienteDoc.data()?.nome) {
                        nomePaciente = pacienteDoc.data().nome;
                    } else {
                        // Caso o idoso ainda não exista no Firebase, mostra o ID para não ficar "sem nome"
                        nomePaciente = `Paciente (ID: ${data.idoso_id})`;
                    }
                }

                pacientes.push({
                    id: String(data.idoso_id),
                    nome: nomePaciente,
                });
            }
        }

        // Ordena alfabeticamente por nome
        return pacientes.sort((a, b) => a.nome.localeCompare(b.nome));
    } catch (error) {
        console.error("Erro ao buscar pacientes do cuidador no Firestore:", error);
        return [];
    }
}

/**
 * Monta o Dashboard completo trazendo os dados sob demanda da Nuvem
 */
export async function buscarDashboardMedico(
    medicoId: string | number,
    idosoId: string | number
): Promise<DashboardMedico> {

    // 1. Buscar dados básicos do Médico e do Paciente na coleção 'usuarios'
    const medicoDoc = await getDoc(doc(db, "usuarios", String(medicoId)));
    const nomeMedico = medicoDoc.exists() ? medicoDoc.data()?.nome : "Cuidador";

    const pacienteDoc = await getDoc(doc(db, "usuarios", String(idosoId)));
    
    const nomePaciente = pacienteDoc.data()?.nome || "Paciente";

    // 2. Preparar as datas de corte (Últimos 30 dias e Últimos 7 dias)
    const hoje = new Date();
    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(hoje.getDate() - 29);
    trintaDiasAtras.setHours(0, 0, 0, 0);

    const seteDiasAtras = new Date();
    seteDiasAtras.setDate(hoje.getDate() - 6);
    seteDiasAtras.setHours(0, 0, 0, 0);

    // 3. Buscar histórico de medicamentos dos últimos 30 dias (Uma única query!)
    const qMedicamentos = query(
        collection(db, "historico_medicamentos"),
        where("idoso_id", "==", String(idosoId)),
        where("criado_em", ">=", Timestamp.fromDate(trintaDiasAtras)),
        orderBy("criado_em", "desc")
    );

    const medsSnapshot = await getDocs(qMedicamentos);

    let tomados30Dias = 0;
    let total30Dias = 0;

    // Objeto auxiliar para agrupar as doses por dia da semana no formato YYYY-MM-DD
    const agrupamentoDias: { [key: string]: { tomados: number; total: number } } = {};

    // Inicializa o mapa com os últimos 7 dias zerados para garantir que o gráfico não fique quebrado
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(hoje.getDate() - i);
        const dataChave = d.toISOString().split("T")[0];
        agrupamentoDias[dataChave] = { tomados: 0, total: 0 };
    }

    // Processa todos os documentos retornados na memória
    medsSnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const status = data.status;
        const criadoEm: Timestamp = data.criado_em;

        if (!criadoEm) return;

        const dataObj = criadoEm.toDate();
        const dataChave = dataObj.toISOString().split("T")[0];

        const foiTomado = status === "No horário" || status === "Atrasado";

        // Contagem global dos 30 dias
        total30Dias++;
        if (foiTomado) tomados30Dias++;

        // Agrupamento por dia (usado tanto para dias corretos/falhas quanto para os 7 dias de evolução)
        if (!agrupamentoDias[dataChave]) {
            agrupamentoDias[dataChave] = { tomados: 0, total: 0 };
        }
        agrupamentoDias[dataChave].total++;
        if (foiTomado) {
            agrupamentoDias[dataChave].tomados++;
        }
    });

    // Cálculo de percentual e dias corretos/falhas
    const percentual = total30Dias > 0 ? Math.round((tomados30Dias / total30Dias) * 100) : 0;

    let diasCorretos = 0;
    let diasFalha = 0;

    Object.keys(agrupamentoDias).forEach((diaChave) => {
        const diaInfo = agrupamentoDias[diaChave];
        if (diaInfo.total > 0) {
            // Se tomou todas as doses planejadas daquele dia, conta como dia correto
            if (diaInfo.tomados === diaInfo.total) diasCorretos++;
            else diasFalha++;
        }
    });

    // Montagem da Evolução dos últimos 7 dias (lido direto do nosso objeto agrupado)
    const evolucao: EvolucaoItem[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(hoje.getDate() - i);
        const dataChave = d.toISOString().split("T")[0];
        const info = agrupamentoDias[dataChave] || { tomados: 0, total: 0 };

        const pctDia = info.total > 0 ? Math.round((info.tomados / info.total) * 100) : 0;
        evolucao.push({
            dia: formatarDataBR(dataChave),
            percentual: pctDia,
        });
    }

    // 4. ALERTAS RECENTES (Notificações gerais + Eventos SOS)
    const qNotif = query(
        collection(db, "notificacoes"),
        where("idoso_id", "==", String(idosoId)),
        orderBy("criado_em", "desc"),
        limit(5)
    );
    const notifSnapshot = await getDocs(qNotif);
    const listaNotif: string[] = [];
    notifSnapshot.forEach((d) => listaNotif.push(d.data().mensagem));

    const qSos = query(
        collection(db, "eventos_sos"),
        where("idoso_id", "==", String(idosoId)),
        orderBy("data_hora", "desc"),
        limit(3)
    );
    const sosSnapshot = await getDocs(qSos);
    const listaSos: string[] = [];
    sosSnapshot.forEach((d) => {
        const dataSos = d.data();
        const dataHoraStr = dataSos.data_hora instanceof Timestamp
            ? dataSos.data_hora.toDate().toISOString()
            : dataSos.data_hora;
        listaSos.push(`Evento SOS registrado em ${formatarDataHoraBR(dataHoraStr)}`);
    });

    const alertas = [...listaNotif, ...listaSos].slice(0, 5);

    // 5. HISTÓRICO RECENTE (Aproveita os 10 primeiros itens do snapshot já baixado!)
    const docsHistorico = medsSnapshot.docs.slice(0, 10);
    const historico: HistoricoItem[] = docsHistorico.map((docSnap) => {
        const data = docSnap.data();
        const criadoEm: Timestamp = data.criado_em;
        const dataRefStr = criadoEm ? criadoEm.toDate().toISOString() : new Date().toISOString();

        let detalhe = data.status === "No horário" ? "Tomou corretamente" : "Dose com atraso";

        return {
            id: docSnap.id,
            status: traduzirStatus(data.status),
            texto: `${formatarDataHoraBR(dataRefStr)} - ${data.medicamento_nome} - ${detalhe}`,
        };
    });

    // 6. FREQUÊNCIA DE SOS (Últimos 7 e 30 dias)
    const qSosContagem = query(
        collection(db, "eventos_sos"),
        where("idoso_id", "==", String(idosoId)),
        where("data_hora", ">=", Timestamp.fromDate(trintaDiasAtras))
    );
    const sosContagemSnapshot = await getDocs(qSosContagem);

    let sos7Dias = 0;
    let sos30Dias = 0;

    sosContagemSnapshot.forEach((d) => {
        const data = d.data();
        const dataHora: Timestamp = data.data_hora;
        if (dataHora) {
            const dataObj = dataHora.toDate();
            sos30Dias++;
            if (dataObj >= seteDiasAtras) {
                sos7Dias++;
            }
        }
    });

    // Retorno final estruturado idêntico ao modelo que suas telas já consomem
    return {
        nomeMedico,
        paciente: {
            id: String(idosoId),
            nome: nomePaciente,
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
            ultimos7Dias: sos7Dias,
            ultimos30Dias: sos30Dias,
        },
    };
}