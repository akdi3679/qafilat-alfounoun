export interface VisitedPlace {
  id: string;
  nameKey: string;
  lat: number;
  lng: number;
  isHq?: boolean;
}

export const visitedPlaces: VisitedPlace[] = [
  { id: "tataouine", nameKey: "cities.tataouine", lat: 32.9297, lng: 10.4518, isHq: true },
  { id: "ghomrassen", nameKey: "cities.ghomrassen", lat: 32.8317, lng: 10.3708 },
  { id: "remada", nameKey: "cities.remada", lat: 32.3000, lng: 10.3500 },
  { id: "birLahmar", nameKey: "cities.birLahmar", lat: 32.7833, lng: 10.1667 },
  { id: "smar", nameKey: "cities.smar", lat: 32.5500, lng: 10.5500 },
  { id: "dehiba", nameKey: "cities.dehiba", lat: 31.9333, lng: 10.4167 },
];

export const mapConfig = {
  center: [10.45, 32.9] as [number, number],
  zoom: 7,
  hq: visitedPlaces.find((p) => p.isHq) ?? visitedPlaces[0],
} as const;

export const coverageCities = visitedPlaces.map((p) => ({ id: p.id, key: p.nameKey }));

export function mapLinkUrl(): string {
  const { lat, lng } = mapConfig.hq;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}


export function mapEmbedUrl(locale: string): string {
  const { lat, lng, zoom } = mapConfig;
  const z = Math.round(2 ** (zoom - 1) * 250);
  return (
    "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d" +
    z +
    "!2d" +
    lng +
    "!3d" +
    lat +
    "!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1s" +
    locale +
    "!2stn!4v1700000000000!5m2!1s" +
    locale +
    "!2stn"
  );
}

