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

// Inicializa o Firestore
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

// 🔥 NOVA FUNÇÃO: Garante que a data seja lida no fuso horário do Brasil (Local) e não quebre o gráfico
function formatarDataChaveLocal(d: Date) {
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

// 🔥 CORREÇÃO: Limpa espaços em branco e letras maiúsculas para evitar bugs
function traduzirStatus(statusBanco: string): "ok" | "alerta" | "erro" {
    const statusLimpo = (statusBanco || "").trim().toLowerCase();
    if (statusLimpo === "no horário") return "ok";
    if (statusLimpo === "atrasado") return "alerta";
    return "erro";
}

function formatarDataBR(dataStr: string) {
    const d = new Date(dataStr + "T12:00:00");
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

export async function buscarPacientesDoMedico(medicoId: string | number): Promise<PacienteOption[]> {
    try {
        const q = query(
            collection(db, "vinculos"),
            where("medico_id", "==", Number(medicoId)),
            where("status", "==", "ATIVO")
        );

        const querySnapshot = await getDocs(q);
        const pacientes: PacienteOption[] = [];

        for (const docSnap of querySnapshot.docs) {
            const data = docSnap.data();

            if (data.idoso_id) {
                let nomePaciente = data.idoso_nome;

                if (!nomePaciente) {
                    const pacienteDoc = await getDoc(doc(db, "usuarios", String(data.idoso_id)));

                    if (pacienteDoc.exists() && pacienteDoc.data()?.nome) {
                        nomePaciente = pacienteDoc.data().nome;
                    } else {
                        nomePaciente = `Paciente (ID: ${data.idoso_id})`;
                    }
                }

                pacientes.push({
                    id: String(data.idoso_id),
                    nome: nomePaciente,
                });
            }
        }

        return pacientes.sort((a, b) => a.nome.localeCompare(b.nome));
    } catch (error) {
        console.error("Erro ao buscar pacientes do cuidador no Firestore:", error);
        return [];
    }
}

export async function buscarDashboardMedico(
    medicoId: string | number,
    idosoId: string | number
): Promise<DashboardMedico> {

    const medicoDoc = await getDoc(doc(db, "usuarios", String(medicoId)));
    const nomeMedico = medicoDoc.exists() ? medicoDoc.data()?.nome : "Cuidador";

    const pacienteDoc = await getDoc(doc(db, "usuarios", String(idosoId)));
    const nomePaciente = pacienteDoc.data()?.nome || "Paciente";

    const hoje = new Date();
    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(hoje.getDate() - 29);
    trintaDiasAtras.setHours(0, 0, 0, 0);

    const seteDiasAtras = new Date();
    seteDiasAtras.setDate(hoje.getDate() - 6);
    seteDiasAtras.setHours(0, 0, 0, 0);

    const qMedicamentos = query(
        collection(db, "historico_medicamentos"),
        where("idoso_id", "==", String(idosoId)),
        where("criado_em", ">=", Timestamp.fromDate(trintaDiasAtras)),
        orderBy("criado_em", "desc")
    );

    const medsSnapshot = await getDocs(qMedicamentos);

    let tomados30Dias = 0;
    let total30Dias = 0;

    const agrupamentoDias: { [key: string]: { tomados: number; total: number } } = {};

    // 🔥 CORREÇÃO: Usando a função de data local 
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(hoje.getDate() - i);
        const dataChave = formatarDataChaveLocal(d);
        agrupamentoDias[dataChave] = { tomados: 0, total: 0 };
    }

    medsSnapshot.forEach((docSnap) => {
        const data = docSnap.data();

        // 🔥 CORREÇÃO: Limpando a string para evitar falhas de validação
        const statusLimpo = (data.status || "").trim().toLowerCase();
        const criadoEm: Timestamp = data.criado_em;

        if (!criadoEm) return;

        const dataObj = criadoEm.toDate();
        // 🔥 CORREÇÃO: Extraindo a chave da data respeitando o fuso horário local
        const dataChave = formatarDataChaveLocal(dataObj);

        const foiTomado = statusLimpo === "no horário" || statusLimpo === "atrasado";

        total30Dias++;
        if (foiTomado) tomados30Dias++;

        if (!agrupamentoDias[dataChave]) {
            agrupamentoDias[dataChave] = { tomados: 0, total: 0 };
        }
        agrupamentoDias[dataChave].total++;
        if (foiTomado) {
            agrupamentoDias[dataChave].tomados++;
        }
    });

    const percentual = total30Dias > 0 ? Math.round((tomados30Dias / total30Dias) * 100) : 0;

    let diasCorretos = 0;
    let diasFalha = 0;

    Object.keys(agrupamentoDias).forEach((diaChave) => {
        const diaInfo = agrupamentoDias[diaChave];
        if (diaInfo.total > 0) {
            if (diaInfo.tomados === diaInfo.total) diasCorretos++;
            else diasFalha++;
        }
    });

    const evolucao: EvolucaoItem[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(hoje.getDate() - i);
        const dataChave = formatarDataChaveLocal(d);
        const info = agrupamentoDias[dataChave] || { tomados: 0, total: 0 };

        const pctDia = info.total > 0 ? Math.round((info.tomados / info.total) * 100) : 0;
        evolucao.push({
            dia: formatarDataBR(dataChave),
            percentual: pctDia,
        });
    }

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
        collection(db, "alertas_sos"),
        where("idoso_id", "==", Number(idosoId)),
        orderBy("criado_em", "desc"),
        limit(3)
    );
    const sosSnapshot = await getDocs(qSos);
    const listaSos: string[] = [];
    sosSnapshot.forEach((d) => {
        const dataSos = d.data();
        const dataHoraStr = dataSos.criado_em instanceof Timestamp
            ? dataSos.criado_em.toDate().toISOString()
            : dataSos.criado_em;

        listaSos.push(`Evento SOS registrado em ${formatarDataHoraBR(dataHoraStr)}`);
    });

    const alertas = [...listaNotif, ...listaSos].slice(0, 5);

    const docsHistorico = medsSnapshot.docs.slice(0, 10);
    const historico: HistoricoItem[] = docsHistorico.map((docSnap) => {
        const data = docSnap.data();
        const criadoEm: Timestamp = data.criado_em;
        const dataRefStr = criadoEm ? criadoEm.toDate().toISOString() : new Date().toISOString();

        // 🔥 CORREÇÃO: Verificando o texto de forma limpa também no histórico
        const statusLimpo = (data.status || "").trim().toLowerCase();
        let detalhe = statusLimpo === "no horário" ? "Tomou corretamente" : "Dose com atraso";

        return {
            id: docSnap.id,
            status: traduzirStatus(data.status),
            texto: `${formatarDataHoraBR(dataRefStr)} - ${data.medicamento_nome} - ${detalhe}`,
        };
    });

    const qSosContagem = query(
        collection(db, "alertas_sos"),
        where("idoso_id", "==", Number(idosoId)),
        where("criado_em", ">=", Timestamp.fromDate(trintaDiasAtras))
    );
    const sosContagemSnapshot = await getDocs(qSosContagem);

    let sos7Dias = 0;
    let sos30Dias = 0;

    sosContagemSnapshot.forEach((d) => {
        const data = d.data();
        const dataHora: Timestamp = data.criado_em;
        if (dataHora) {
            const dataObj = dataHora.toDate();
            sos30Dias++;
            if (dataObj >= seteDiasAtras) {
                sos7Dias++;
            }
        }
    });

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