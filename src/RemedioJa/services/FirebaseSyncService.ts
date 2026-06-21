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
  idosoId: string | number;
  medicamentoNome: string;
  dosagem: string;
  horarioPlanejado: string;
}

export const db = getFirestore(getApp());

export const FirebaseSyncService = {
  /**
   * Envia o registro do medicamento tomado para a nuvem calculando se houve atraso
   */
  async dispararAlertaCuidador(dados: DadosDose) {
    try {
      const agora = new Date();

      const [horaPlan, minPlan] = dados.horarioPlanejado.split(":").map(Number);

      const dataPlanejada = new Date();
      dataPlanejada.setHours(horaPlan, minPlan, 0, 0);

      const diferencaMilissegundos = agora.getTime() - dataPlanejada.getTime();
      const diferencaMinutos = Math.floor(diferencaMilissegundos / 60000);

      let status = "No horário";
      let mensagem = `O idoso tomou o medicamento ${dados.medicamentoNome} corretamente às ${dados.horarioPlanejado}.`;

      if (diferencaMinutos > 15) {
        status = "Atrasado";
        mensagem = `⚠️ Alerta: O idoso tomou o medicamento ${dados.medicamentoNome} com ${diferencaMinutos} minutos de atraso.`;
      }

      const horaReal = agora.getHours().toString().padStart(2, "0");
      const minReal = agora.getMinutes().toString().padStart(2, "0");
      const horarioRealStr = `${horaReal}:${minReal}`;

      // ─── APICAÇÃO DA API MODULAR COM PADRONIZAÇÃO DE ID ───────────────────
      await addDoc(collection(db, "historico_medicamentos"), {
        idoso_id: Number(dados.idosoId), // ✨ GARANTE QUE SALVA SEMPRE COMO NUMBER
        medicamento_nome: dados.medicamentoNome,
        dosagem: dados.dosagem,
        horario_planejado: dados.horarioPlanejado,
        horario_real: horarioRealStr,
        status: status,
        mensagem: mensagem,
        criado_em: serverTimestamp(),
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
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === "granted") {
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
      }

      const payloadSOS = {
        idoso_id: Number(idosoId), // ✨ GARANTE QUE SALVA SEMPRE COMO NUMBER
        idoso_nome: nomeIdoso,
        idoso_telefone: idosoTelefone || "Telefone não cadastrado",
        mensagem: `🚨 SOS acionado por ${nomeIdoso}! Verifique imediatamente.`,
        criado_em: serverTimestamp(),
        latitude: latitudeReal,
        longitude: longitudeReal,
      };

      await addDoc(collection(db, "alertas_sos"), {
        ...payloadSOS,
      });

      console.log(
        "[Firebase] Alerta de emergência SOS gravado com sucesso no Firestore!",
      );
    } catch (error) {
      console.error(
        "[Firebase] Erro crítico ao criar documento de SOS no Firestore:",
        error,
      );
      throw error;
    }
  },

  async obtenerContagemEventosSOS(idosoId: string | number) {
    try {
      const agora = new Date();

      const data7DiasAtras = new Date();
      data7DiasAtras.setDate(agora.getDate() - 7);

      const data30DiasAtras = new Date();
      data30DiasAtras.setDate(agora.getDate() - 30);

      const referenciaColecao = collection(db, "alertas_sos");

      // 1. Query para os últimos 7 dias
      const query7Dias = query(
        referenciaColecao,
        where("idoso_id", "==", Number(idosoId)), // ✨ Padronizado para Number
        where("criado_em", ">=", Timestamp.fromDate(data7DiasAtras)),
      );
      const snapshot7Dias = await getCountFromServer(query7Dias);
      const total7Dias = snapshot7Dias.data().count;

      // 2. Query para os últimos 30 dias
      const query30Dias = query(
        referenciaColecao,
        where("idoso_id", "==", Number(idosoId)), // ✨ Padronizado para Number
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
      return { ultimos7Dias: 0, ultimos30Dias: 0 };
    }
  },
};
