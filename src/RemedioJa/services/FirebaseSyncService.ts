import firestore from "@react-native-firebase/firestore";

export interface DadosDose {
  idosoId: number;
  medicamentoNome: string;
  dosagem: string;
  horarioPlanejado: string; // Formato esperado: "HH:MM" (Ex: "08:00")
}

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

      // Salva na coleção do Firestore. Médicos e Cuidadores lerão daqui em tempo real.
      await firestore().collection("historico_medicamentos").add({
        idoso_id: dados.idosoId,
        medicamento_nome: dados.medicamentoNome,
        dosagem: dados.dosagem,
        horario_planejado: dados.horarioPlanejado,
        horario_real: horarioRealStr,
        status: status,
        mensagem: mensagem,
        criado_em: firestore.FieldValue.serverTimestamp(),
      });

      console.log("[Firebase] Sucesso! Dados da dose sincronizados na nuvem.");
    } catch (error) {
      console.error("[Firebase] Erro ao sincronizar com o Firestore:", error);
    }
  },
};
