import { API_URL } from '../constants/api';

type Traducoes = {
  pt: Record<string, unknown>;
  en: Record<string, unknown>;
  es: Record<string, unknown>;
};

/**
 * Busca as traduções do JSON Server.
 * Retorna null se não houver conexão (app usa o cache local).
 */
export async function buscarTraducoes(): Promise<Traducoes | null> {
  try {
    const response = await fetch(`${API_URL}/traducoes`);
    if (!response.ok) return null;
    return await response.json() as Traducoes;
  } catch {
    return null;
  }
}
