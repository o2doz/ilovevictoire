export type Mode = number | string;
export interface Format {
  key: Mode;
  n: number;
  title: string;
  description: string;
  ids?: string[];
}
function fixed(
  key: string,
  title: string,
  description: string,
  sequence: string,
): Format {
  const ids = sequence.split(" ");
  return { key, title, description, ids, n: ids.length };
}
export const formats: Format[] = [
  {
    key: 5,
    n: 5,
    title: "La petite échappée",
    description: "Une pause express pour garder le rythme.",
  },
  {
    key: 10,
    n: 10,
    title: "La jolie virée",
    description: "Un peu plus de route pour prendre confiance.",
  },
  {
    key: 20,
    n: 20,
    title: "Le grand voyage",
    description: "Une longue balade pour aller plus loin.",
  },
  {
    key: 40,
    n: 40,
    title: "Le tour complet",
    description:
      "Quarante situations pour travailler ton endurance, sans simuler l’examen officiel.",
  },
  fixed(
    "priorites",
    "À qui le passage ?",
    "Giratoires, intersections et piétons : qui doit passer en premier ?",
    "88 303 345 93 320 526",
  ),
  fixed(
    "panneaux",
    "Le langage des panneaux",
    "Repère un danger, sa distance et la portée d’une interdiction.",
    "42 145 15 192 351 154",
  ),
  fixed(
    "ville",
    "Un tour en ville",
    "Observe les autres usagers et choisis où tourner ou stationner.",
    "5 119 138 45 59 295",
  ),
  fixed(
    "autoroute",
    "Cap sur l’autoroute",
    "Lis les directions, choisis ta voie et prépare ta sortie.",
    "35 403 217 341 308 141",
  ),
  fixed(
    "visibilite",
    "Quand la vue se complique",
    "Pluie, tunnels et obstacles : garde une marge de sécurité.",
    "67 227 337 251 566 360",
  ),
  fixed(
    "placement",
    "Trouver sa place",
    "Lis les flèches et les lignes avant de changer de voie.",
    "73 144 37 40 477 398",
  ),
];
export const formatFor = (key: Mode) => formats.find((f) => f.key === key);
export const titleFor = (key: Mode) => formatFor(key)?.title ?? "Ma balade";
export const dateOf = (ts: number) =>
  new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(ts);
