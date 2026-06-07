import { getApp } from "@react-native-firebase/app";
import {
  addDoc,
  collection,
  getCountFromServer,
  getFirestore,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from "@react-native-firebase/firestore";
import * as Location from "expo-location";

export interface DadosDose {
  idosoId: string | number; // ID do idoso para associar o registro
  medicamentoNome: string;
  dosagem: string;
  horarioPlanejado: string; // Formato esperado: "HH:MM" (Ex: "08:00")
}

// Inicializa o Firestore no padrão modular do Firebase
export const db = getFirestore(getApp());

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

  async acionarSOS(
    idosoId: string | number,
    nomeIdoso: string,
    idosoTelefone: string | null,
  ) {
    try {
      console.log(
        `[FirebaseSyncService] Disparando SOS para o Idoso ID: ${idosoId}`,
      );

      let latitudeReal = -22.1234;
      let longitudeReal = -46.1234;

      try {
        // 1. Solicita a permissão de localização ao usuário
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === "granted") {
          // 2. Obtém a posição atual com precisão equilibrada para carregar rápido
          const localizacao = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          latitudeReal = localizacao.coords.latitude;
          longitudeReal = localizacao.coords.longitude;
          console.log(
            `[GPS] Localização obtida com sucesso: ${latitudeReal}, ${longitudeReal}`,
          );
        } else {
          console.warn(
            "[GPS] Permissão de localização negada pelo usuário. Usando fallback.",
          );
        }
      } catch (geoError) {
        console.error(
          "[GPS] Falha ao tentar capturar coordenadas nativas:",
          geoError,
        );
        // O fluxo continua usando os valores padrão para garantir que o SOS seja enviado de qualquer forma
      }

      // Monta o payload exatamente como o Firestore precisa receber
      const payloadSOS = {
        idoso_id: idosoId,
        idoso_nome: nomeIdoso,
        idoso_telefone: idosoTelefone || "Telefone não cadastrado", // 👈 O salvador da pátria!
        mensagem: `🚨 SOS acionado por ${nomeIdoso}! Verifique imediatamente.`,
        criado_em: serverTimestamp(), // Mantém a consistência de data do Firebase
        latitude: latitudeReal,
        longitude: longitudeReal,
      };

      // Grava modularmente na coleção 'alertas_sos'
      await addDoc(collection(db, "alertas_sos"), {
        ...payloadSOS,
        // Caso queira garantir que o "criado_em" vá como string de fallback para o seu indexador anterior:
        // criado_em: new Date().toISOString()
      });

      console.log(
        "[Firebase] Alerta de emergência SOS gravado com sucesso no Firestore!",
      );
    } catch (error) {
      console.error(
        "[Firebase] Erro crítico ao criar documento de SOS no Firestore:",
        error,
      );
      throw error; // Repassa o erro para a tela exibir o Alert.alert de falha
    }
  },

  async obterContagemEventosSOS(idosoId: string | number) {
    try {
      const agora = new Date();

      // Calcular as datas retroativas
      const data7DiasAtras = new Date();
      data7DiasAtras.setDate(agora.getDate() - 7);

      const data30DiasAtras = new Date();
      data30DiasAtras.setDate(agora.getDate() - 30);

      const referenciaColecao = collection(db, "alertas_sos");

      // 1. Query para os últimos 7 dias
      const query7Dias = query(
        referenciaColecao,
        where("idoso_id", "==", idosoId),
        where("criado_em", ">=", Timestamp.fromDate(data7DiasAtras)),
      );
      const snapshot7Dias = await getCountFromServer(query7Dias);
      const total7Dias = snapshot7Dias.data().count;

      // 2. Query para os últimos 30 dias
      const query30Dias = query(
        referenciaColecao,
        where("idoso_id", "==", idosoId),
        where("criado_em", ">=", Timestamp.fromDate(data30DiasAtras)),
      );
      const snapshot30Dias = await getCountFromServer(query30Dias);
      const total30Dias = snapshot30Dias.data().count;

      return {
        ultimos7Dias: total7Dias,
        ultimos30Dias: total30Dias,
      };
    } catch (error) {
      console.error("[Firebase] Erro ao contabilizar eventos SOS:", error);
      return { ultimos7Dias: 0, ultimos30Dias: 0 }; // Fallback em caso de erro
    }
  },
};
