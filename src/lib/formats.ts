export const formats = [
  {
    n: 5,
    title: "La petite échappée",
    description: "Une pause express pour garder le rythme.",
  },
  {
    n: 10,
    title: "La jolie virée",
    description: "Un peu plus de route pour prendre confiance.",
  },
  {
    n: 20,
    title: "Le grand voyage",
    description: "Une longue balade pour aller plus loin.",
  },
];
export const titleFor = (n: number) =>
  formats.find((f) => f.n === n)?.title ?? "Ma balade";
export const dateOf = (ts: number) =>
  new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(ts);
