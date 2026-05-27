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
 * Geocodifica um endereço usando a API pública do Nominatim (OpenStreetMap).
 * Retorna as coordenadas ou null se não encontrado.
 */
export async function geocodificarEndereco(endereco: string): Promise<Coordenadas | null> {
  try {
    const query = encodeURIComponent(endereco);
    const url = `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`;
    const resp = await fetch(url, {
      headers: { "User-Agent": "RemédioJá/1.0" },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data || data.length === 0) return null;
    return {
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon),
    };
  } catch {
    return null;
  }
}

export interface FarmaciaProxima {
  id: string;
  nome: string;
  endereco: string;
  telefone: string;
  horario: string;
  latitude: number;
  longitude: number;
  distanciaKm: number;
}

const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

function parsearElementos(
  elements: any[],
  lat: number,
  lon: number,
): FarmaciaProxima[] {
  return elements
    .map((el) => {
      const elLat: number = el.lat ?? el.center?.lat;
      const elLon: number = el.lon ?? el.center?.lon;
      if (!elLat || !elLon) return null;
      const tags = el.tags ?? {};
      const nome: string = tags.name ?? tags["name:pt"] ?? "Farmácia";
      const rua = tags["addr:street"] ?? "";
      const numero = tags["addr:housenumber"] ?? "";
      const bairro = tags["addr:suburb"] ?? tags["addr:neighbourhood"] ?? "";
      const cidade = tags["addr:city"] ?? "";
      const telefone: string = tags.phone ?? tags["contact:phone"] ?? "";
      const horario: string = tags.opening_hours ?? "";
      const endereco =
        [rua, numero, bairro, cidade].filter(Boolean).join(", ") ||
        "Endereço não disponível";
      return {
        id: String(el.id),
        nome,
        endereco,
        telefone,
        horario,
        latitude: elLat,
        longitude: elLon,
        distanciaKm: calcularDistanciaKm({ latitude: lat, longitude: lon }, { latitude: elLat, longitude: elLon }),
      } as FarmaciaProxima;
    })
    .filter((f): f is FarmaciaProxima => f !== null)
    .sort((a, b) => a.distanciaKm - b.distanciaKm);
}

/**
 * Busca farmácias reais próximas ao usuário usando a Overpass API (OpenStreetMap).
 * Tenta mirrors em sequência até um responder. Raio padrão: 5 km.
 */
export async function buscarFarmaciasProximas(
  lat: number,
  lon: number,
  raioMetros = 5000,
): Promise<FarmaciaProxima[]> {
  const query = [
    "[out:json][timeout:25];",
    "(",
    `  node["amenity"="pharmacy"](around:${raioMetros},${lat},${lon});`,
    `  way["amenity"="pharmacy"](around:${raioMetros},${lat},${lon});`,
    ");",
    "out center tags;",
  ].join("\n");

  let lastError: unknown;
  for (const mirror of OVERPASS_MIRRORS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const resp = await fetch(mirror, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) continue;
      const data = await resp.json();
      if (!data?.elements) continue;
      return parsearElementos(data.elements, lat, lon);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError ?? new Error("Todos os servidores Overpass falharam");
}

export function formatarDistancia(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}
