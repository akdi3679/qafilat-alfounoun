export interface VisitedPlace {
  id: string;
  nameKey: string;
  coords: [number, number]; // [longitude, latitude]
  isHq?: boolean;
}

export const visitedPlaces: VisitedPlace[] = [
  { id: "tataouine", nameKey: "tataouine", coords: [10.45, 32.93] },
  { id: "ghomrassen", nameKey: "ghomrassen", coords: [10.13, 33.33] },
  { id: "remada", nameKey: "remada", coords: [10.38, 32.28] },
  { id: "bir-lahmar", nameKey: "birLahmar", coords: [10.25, 33.15] },
  { id: "smar", nameKey: "smar", coords: [10.30, 33.05] },
  { id: "dehiba", nameKey: "dehiba", coords: [10.98, 31.93] },
];

export const hqPlace: VisitedPlace = {
  id: "hq",
  nameKey: "tataouine",
  coords: [10.45, 32.93],
  isHq: true,
};

export const mapConfig = {
  center: [10.45, 32.93] as [number, number],
  zoom: 7,
  hq: hqPlace,
};

export const coverageCities = visitedPlaces.map((p) => ({ id: p.id, key: p.nameKey }));

export function mapLinkUrl(): string {
  const [lng, lat] = mapConfig.hq.coords;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function mapEmbedUrl(locale: string): string {
  const [lng, lat] = mapConfig.center;
  const z = Math.round(2 ** (mapConfig.zoom - 1) * 250);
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