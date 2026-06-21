// src/RemedioJa/services/useEscutaIdoso.ts
import { getApp } from "@react-native-firebase/app";
import {
  collection,
  getFirestore,
  onSnapshot,
  query,
  where,
} from "@react-native-firebase/firestore";
import { useEffect, useRef } from "react";
import { enviarNotificacaoNativa } from "../services/notificacaoNativa";

const db = getFirestore(getApp());

export function useEscutaIdoso(idosoIdVinculado: number | null) {
  // ✨ Criamos uma referência para guardar o ID que está sendo escutado no momento
  const idEmEscuta = useRef<number | null>(null);

  useEffect(() => {
    // Se não há ID válido ou se já estamos escutando EXATAMENTE esse ID, não faz nada!
    if (!idosoIdVinculado || idEmEscuta.current === idosoIdVinculado) {
      return;
    }

    // Registra o ID atual na referência para travar chamadas duplicadas
    idEmEscuta.current = idosoIdVinculado;

    console.log(
      `[FirebaseSync] Cuidador iniciando monitoramento estável para o Idoso ID: ${idosoIdVinculado}`,
    );

    const q = query(
      collection(db, "historico_medicamentos"),
      where("idoso_id", "==", idosoIdVinculado),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const dados = change.doc.data();

          const timestampFirebase = dados.criado_em?.toDate();
          const agora = new Date().getTime();

          if (
            timestampFirebase &&
            Math.abs(agora - timestampFirebase.getTime()) < 15000
          ) {
            console.log(
              `[Push Remoto] Nova dose detectada na nuvem: ${dados.medicamento_nome}`,
            );

            enviarNotificacaoNativa("ALERTA_DOSE", dados.mensagem);
          }
        }
      });
    });

    // Ao desmontar ou mudar de idoso, limpamos a referência para permitir novas escutas
    return () => {
      console.log(
        `[FirebaseSync] Removendo monitoramento do Idoso ID: ${idosoIdVinculado}`,
      );
      unsubscribe();
      idEmEscuta.current = null;
    };
  }, [idosoIdVinculado]); // O efeito ainda monitora o ID, mas o useRef impede o loop
}
