// Chiffres d'AegisAI lus en direct sur son API publique (/api/stats, CORS ouvert) : ils sont
// toujours ceux d'aujourd'hui. Les valeurs de départ ne servent que le temps du chargement,
// ou si l'API ne répond pas.
const URL = "https://aegisai.kotbo.fr/api/stats";

export const aegis = $state({
  accuracy: 98.0, // précision du modèle sur les messages vérifiés, en %
  evaluated: 87075, // messages vérifiés par un humain
  total: 88903, // messages analysés
  live: false // vrai une fois la réponse de l'API reçue
});

let loading: Promise<void> | null = null;
export function loadAegis() {
  loading ??= fetch(URL)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ kpis }) => {
      if (typeof kpis?.model_accuracy !== "number") return;
      aegis.accuracy = kpis.model_accuracy;
      aegis.evaluated = kpis.evaluated_messages;
      aegis.total = kpis.total_messages;
      aegis.live = true;
    })
    .catch(() => {});
  return loading;
}

const nf = new Intl.NumberFormat("fr-FR");
const tokens: Record<string, () => string> = {
  precision: () => `${aegis.accuracy.toFixed(1).replace(".", ",")} %`,
  verifies: () => nf.format(aegis.evaluated),
  analyses: () => nf.format(aegis.total)
};

/** Remplace {{precision}}, {{verifies}} et {{analyses}} par les chiffres du moment. */
export const fill = (text: string) => text.replace(/\{\{(\w+)\}\}/g, (m, k) => tokens[k]?.() ?? m);
