import { getApp } from "@react-native-firebase/app";
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "@react-native-firebase/firestore";

export interface DadosDose {
  idosoId: string | number; // ID do idoso para associar o registro
  medicamentoNome: string;
  dosagem: string;
  horarioPlanejado: string; // Formato esperado: "HH:MM" (Ex: "08:00")
}

// Inicializa o Firestore no padrão modular do Firebase
const db = getFirestore(getApp());

export const FirebaseSyncService = {
  /**
   * Envia o registro do medicamento tomado para a nuvem calculando se houve atraso
   */
  async dispararAlertaCuidador(dados: DadosDose) {
    try {
      const agora = new Date();

      // Separar hora e minuto planejados
      const [horaPlan, minPlan] = dados.horarioPlanejado.split(":").map(Number);

      // Montar o horário esperado no dia de hoje para calcular a diferença
      const dataPlanejada = new Date();
      dataPlanejada.setHours(horaPlan, minPlan, 0, 0);

      // Calcular a diferença em minutos
      const diferencaMilissegundos = agora.getTime() - dataPlanejada.getTime();
      const diferencaMinutos = Math.floor(diferencaMilissegundos / 60000);

      let status = "No horário";
      let mensagem = `O idoso tomou o medicamento ${dados.medicamentoNome} corretamente às ${dados.horarioPlanejado}.`;

      // Se passar de 15 minutos do horário correto, vira um Alerta de Atraso
      if (diferencaMinutos > 15) {
        status = "Atrasado";
        mensagem = `⚠️ Alerta: O idoso tomou o medicamento ${dados.medicamentoNome} com ${diferencaMinutos} minutos de atraso.`;
      }

      const horaReal = agora.getHours().toString().padStart(2, "0");
      const minReal = agora.getMinutes().toString().padStart(2, "0");
      const horarioRealStr = `${horaReal}:${minReal}`;

      // ─── APICAÇÃO DA API MODULAR ──────────────────────────────────────────
      // Salva na coleção do Firestore. Médicos e Cuidadores lerão daqui em tempo real.
      await addDoc(collection(db, "historico_medicamentos"), {
        idoso_id: dados.idosoId,
        medicamento_nome: dados.medicamentoNome,
        dosagem: dados.dosagem,
        horario_planejado: dados.horarioPlanejado,
        horario_real: horarioRealStr,
        status: status,
        mensagem: mensagem,
        criado_em: serverTimestamp(), // Gera o carimbo de data/hora no servidor
      });

      console.log(
        "[Firebase] Sucesso! Dados da dose sincronizados na nuvem de forma modular.",
      );
    } catch (error) {
      console.error(
        "[Firebase] Erro ao sincronizar com o Firestore de forma modular:",
        error,
      );
    }
  },
};
