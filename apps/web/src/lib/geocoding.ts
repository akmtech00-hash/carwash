export interface GeocodingResult {
  lat: number;
  lng: number;
  displayName: string;
  shortAddress: string;
}

export interface AddressSuggestion {
  lat: number;
  lng: number;
  label: string;
}

let lastRequestTime = 0;
const MIN_INTERVAL_MS = 1100;

async function throttledFetch(url: string): Promise<Response> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_INTERVAL_MS) {
    await new Promise((r) => setTimeout(r, MIN_INTERVAL_MS - elapsed));
  }
  lastRequestTime = Date.now();
  return fetch(url);
}

export async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  if (!query || query.length < 3) return [];

  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '5',
    addressdetails: '1',
  });

  const res = await throttledFetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`
  );

  if (!res.ok) return [];

  const data = await res.json();
  return data.map((item: any) => ({
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    label: item.display_name,
  }));
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'json',
    addressdetails: '1',
  });

  const res = await throttledFetch(
    `https://nominatim.openstreetmap.org/reverse?${params.toString()}`
  );

  if (!res.ok) return '';

  const data = await res.json();
  return data.display_name || '';
}

export function getShortAddress(fullAddress: string): string {
  const parts = fullAddress.split(',');
  if (parts.length <= 3) return fullAddress;
  return parts.slice(0, 3).join(',');
}
