import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

/**
 * Retorna o id do usuário logado lendo de @sessao_ativa.
 * Retorna null enquanto carrega e -1 se não houver sessão.
 */
export function useUsuarioId(): number | null {
  const [usuarioId, setUsuarioId] = useState<number | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("@sessao_ativa")
      .then((json) => {
        if (json) {
          const u = JSON.parse(json);
          setUsuarioId(typeof u.id === "number" ? u.id : -1);
        } else {
          setUsuarioId(-1);
        }
      })
      .catch(() => setUsuarioId(-1));
  }, []);

  return usuarioId;
}
