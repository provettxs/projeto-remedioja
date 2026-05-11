import * as Location from "expo-location";
import { Platform } from "react-native";

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

/**
 * Solicita permissão e retorna a localização atual do usuário.
 * Retorna null se permissão negada ou plataforma web.
 */
export async function obterLocalizacao(): Promise<Coordenadas | null> {
  if (Platform.OS === "web") return null;

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return null;

  const loc = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
}

/**
 * Calcula a distância em km entre dois pontos usando fórmula de Haversine.
 */
export function calcularDistanciaKm(
  p1: { latitude: number; longitude: number },
  p2: { latitude: number; longitude: number },
): number {
  const R = 6371; // Raio da Terra em km
  const lat1 = p1.latitude;
  const lon1 = p1.longitude;
  const lat2 = p2.latitude;
  const lon2 = p2.longitude;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Formata a distância de forma legível.
 * Ex: 0.3 → "300 m" | 1.5 → "1,5 km"
 */
export function formatarDistancia(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}
