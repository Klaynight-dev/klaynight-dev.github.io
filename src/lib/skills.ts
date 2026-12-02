import { projects, type Project } from "./data/projects";

// Termes cherchés dans un projet pour chaque compétence, quand le nom affiché
// ne correspond pas au mot utilisé dans les tags ou le récit du projet.
const aliases: Record<string, string[]> = {
  "Svelte / SvelteKit": ["Svelte", "SvelteKit"],
  HTML5: ["HTML", "HTML5"],
  CSS3: ["CSS", "CSS3"],
  TailwindCSS: ["Tailwind", "TailwindCSS"],
  "Prisma ORM": ["Prisma"],
  "Drizzle ORM": ["Drizzle"],
  "C (langage)": [],
  Assembleur: []
};

const haystacks = projects.map(
  (p) => `${p.title} ${p.description} ${p.tags.join(" ")} ${p.sections?.map((s) => s.body).join(" ") ?? ""}`
);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Texte à mettre dans la barre de recherche du Portfolio pour cette compétence. */
export const skillQuery = (name: string): string => (aliases[name] ?? [name])[0] ?? name;

/** Projets où la compétence apparaît (mot entier, pour que « Java » ne ramène pas JavaScript). */
export function projectsForSkill(name: string): Project[] {
  const terms = aliases[name] ?? [name];
  if (terms.length === 0) return [];
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${terms.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "iu");
  return projects.filter((_, i) => re.test(haystacks[i]));
}
