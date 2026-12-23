import type { TourismItem } from '../types/tourism';
import { getApiBaseUrl } from './api';

export interface ProximityResult {
  restaurants: (TourismItem & { distanceKm: number })[];
  hospital: (TourismItem & { distanceKm: number }) | null;
  transport: (TourismItem & { distanceKm: number }) | null;
}

export type RankedTourismItem = TourismItem & { distanceKm: number };

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance between two [lat, lon] coordinates in kilometres. */
export function haversineKm(from: [number, number], to: [number, number]): number {
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

/** Rank every item by its great-circle distance to a target point. */
export function rankByDistance(
  targetCoords: [number, number],
  items: TourismItem[]
): RankedTourismItem[] {
  return items
    .filter((item): item is TourismItem & { coordinates: [number, number] } =>
      Array.isArray(item.coordinates) && item.coordinates.length === 2
    )
    .map((item) => ({ ...item, distanceKm: haversineKm(targetCoords, item.coordinates) }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * On-device geodesic proximity engine. Produces the same payload as the
 * Python / PyTorch `/proximity` endpoint so every feature keeps working when
 * the optional backend is unreachable.
 */
export function computeLocalProximity(
  targetCoords: [number, number],
  items: TourismItem[]
): ProximityResult {
  const ranked = rankByDistance(targetCoords, items);
  const restaurants = ranked.filter((item) => item.category === 'restaurant').slice(0, 3);
  const hospitals = ranked.filter((item) => item.category === 'hospital');
  const transports = ranked.filter((item) => item.category === 'transport');

  return {
    restaurants,
    hospital: hospitals[0] ?? null,
    transport: transports[0] ?? null,
  };
}

export async function getStadiumProximity(
  stadiumCoords: [number, number],
  items: TourismItem[]
): Promise<ProximityResult | null> {
  const payloadItems = items
    .filter((item) => item.coordinates && item.coordinates.length === 2)
    .map((item) => ({
      id: item.id,
      category: item.category,
      coordinates: item.coordinates,
    }));

  if (payloadItems.length === 0) return null;

  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return computeLocalProximity(stadiumCoords, items);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${apiBaseUrl}/proximity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_coords: stadiumCoords, items: payloadItems }),
      signal: controller.signal,
    });

    if (response.ok) {
      const mlInference = await response.json();
      const hydrate = (inferred: { id: string; distanceKm: number } | null) => {
        if (!inferred) return null;
        const original = items.find((item) => item.id === inferred.id);
        if (!original) return null;
        return { ...original, distanceKm: Number(inferred.distanceKm) };
      };

      const remoteResult: ProximityResult = {
        restaurants: (mlInference.restaurants || [])
          .map(hydrate)
          .filter(Boolean) as (TourismItem & { distanceKm: number })[],
        hospital: hydrate(mlInference.hospital),
        transport: hydrate(mlInference.transport),
      };

      if (remoteResult.restaurants.length > 0 || remoteResult.hospital || remoteResult.transport) {
        return remoteResult;
      }
    }
  } catch {
    // Backend unreachable — fall through to the local engine.
  } finally {
    clearTimeout(timeout);
  }

  return computeLocalProximity(stadiumCoords, items);
}

/** Find the closest stadium to a set of coordinates. */
export function findNearestStadium<T extends { coordinates: [number, number] }>(
  coords: [number, number],
  stadiumList: T[]
): { stadium: T; distanceKm: number } | null {
  let best: { stadium: T; distanceKm: number } | null = null;
  for (const stadium of stadiumList) {
    if (!Array.isArray(stadium.coordinates) || stadium.coordinates.length !== 2) continue;
    const distanceKm = haversineKm(coords, stadium.coordinates);
    if (!best || distanceKm < best.distanceKm) {
      best = { stadium, distanceKm };
    }
  }
  return best;
}
