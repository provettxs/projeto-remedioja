// src/RemedioJa/services/useEscutaIdoso.ts
import { getApp } from "@react-native-firebase/app";
import {
  collection,
  getFirestore,
  onSnapshot,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useEffect } from "react";
import { enviarNotificacaoNativa } from "../services/notificacaoNativa"; // Certifique-se de que o caminho aponta para o seu arquivo de notificações locais

const db = getFirestore(getApp());

export function useEscutaIdoso(idosoIdVinculado: number | null) {
  useEffect(() => {
    if (!idosoIdVinculado) return;

    console.log(
      `[FirebaseSync] Cuidador iniciando monitoramento para o Idoso ID: ${idosoIdVinculado}`,
    );

    // Monta a query apontando exatamente para a tabela/coleção configurada
    const q = query(
      collection(db, "historico_medicamentos"),
      where("idoso_id", "==", idosoIdVinculado),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        // Captura apenas novos registros adicionados na nuvem a partir de agora
        if (change.type === "added") {
          const dados = change.doc.data();

          // Evita disparar enxurrada de notificações antigas ao abrir o app
          const timestampFirebase = dados.criado_em?.toDate();
          const agora = new Date().getTime();

          if (
            timestampFirebase &&
            Math.abs(agora - timestampFirebase.getTime()) < 15000
          ) {
            console.log(
              `[Push Remoto] Nova dose detectada na nuvem: ${dados.medicamento_nome}`,
            );

            // Dispara a notificação local que vai subir na barra de status do Cuidador
            enviarNotificacaoNativa(
              "ALERTA_DOSE",
              dados.mensagem, // Exibe o texto completo (calculado com ou sem atraso)
            );
          }
        }
      });
    });

    // Desliga o listener ao desmontar o componente para evitar vazamento de memória
    return () => unsubscribe();
  }, [idosoIdVinculado]);
}
