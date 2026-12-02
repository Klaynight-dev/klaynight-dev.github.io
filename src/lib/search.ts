import type { Project } from "./data/projects";

// Recherche « moteur de recherche » : sans accents ni casse, tolerante aux
// fautes de frappe, et qui classe toujours quelque chose. `exact` dit si au
// moins un mot de la requete a vraiment ete trouve ; sinon ce sont les projets
// les plus proches (par similarite de lettres) que l'on propose.

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

// 1 = mot identique, 0 = rien en commun. Le prefixe et l'inclusion comptent
// presque autant qu'un mot entier, pour que « svel » trouve « svelte ».
function wordScore(token: string, word: string): number {
  if (token === word) return 1;
  if (word.startsWith(token)) return 0.9;
  if (token.length >= 3 && word.includes(token)) return 0.7;
  const sim = 1 - levenshtein(token, word.slice(0, Math.max(token.length, 1) + 1)) / Math.max(token.length, 1);
  // Une faute de frappe (une lettre sur cinq ou plus) compte comme un resultat.
  return sim >= 0.75 ? 0.7 : Math.max(0, sim) * 0.6;
}

type Field = { words: string[]; weight: number };

function fieldsOf(p: Project): Field[] {
  const f = (text: string | undefined, weight: number): Field => ({ words: normalize(text ?? "").split(" ").filter(Boolean), weight });
  return [
    f(p.title, 10),
    f(p.tags.join(" "), 6),
    f(`${p.category} ${p.role ?? ""}`, 4),
    f(p.description, 2),
    f((p.sections ?? []).map((s) => `${s.title} ${s.body}`).join(" "), 1)
  ];
}

export function searchProjects(projects: Project[], query: string): { items: Project[]; exact: boolean } {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return { items: projects, exact: true };

  const scored = projects.map((p) => {
    const fields = fieldsOf(p);
    let total = 0;
    let raw = 0;
    for (const token of tokens) {
      let tokenBest = 0;
      for (const { words, weight } of fields) {
        for (const w of words) {
          const s = wordScore(token, w);
          if (s > 0) tokenBest = Math.max(tokenBest, s * weight);
          raw = Math.max(raw, s);
        }
      }
      total += tokenBest;
    }
    return { p, total, raw };
  });

  scored.sort((a, b) => b.total - a.total);
  // Un vrai resultat : un mot retrouve tel quel, en prefixe ou inclus (>= 0.7).
  // Les fautes de frappe (<= 0.6) classent mais ne comptent pas comme exact.
  const hits = scored.filter((s) => s.raw >= 0.7);
  if (hits.length > 0) return { items: hits.map((s) => s.p), exact: true };
  return { items: scored.slice(0, 3).map((s) => s.p), exact: false };
}
