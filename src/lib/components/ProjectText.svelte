<script module lang="ts">
  import { projects } from "../data/projects";

  // Noms qu'on reconnaît dans un texte : le titre sans sa parenthèse, du plus long au plus court
  // pour que « Plinkk.fr » passe avant « Plinkk ».
  const names = projects
    .map((p) => ({ id: p.id, name: p.title.replace(/\s*\(.*\)\s*$/, "") }))
    .sort((a, b) => b.name.length - a.name.length);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(?<![\\p{L}\\d])(${names.map((n) => escape(n.name)).join("|")})(?![\\p{L}\\d])`,
    "gu"
  );

  export type Segment = { text: string; id?: string; mark?: boolean };

  // Découpe un texte en morceaux : texte simple, ==mot clé==, ou nom de projet (id renseigné).
  // `exclude` : le projet qui parle de lui-même n'a pas besoin de se lier.
  export function segments(text: string, exclude?: string): Segment[] {
    return text.split("==").flatMap((part, i): Segment[] => {
      if (i % 2) return [{ text: part, mark: true }];
      const out: Segment[] = [];
      let last = 0;
      for (const m of part.matchAll(pattern)) {
        const id = names.find((n) => n.name === m[0])?.id;
        if (!id || id === exclude) continue;
        if (m.index > last) out.push({ text: part.slice(last, m.index) });
        out.push({ text: m[0], id });
        last = m.index + m[0].length;
      }
      if (last < part.length) out.push({ text: part.slice(last) });
      return out;
    });
  }
</script>

<script lang="ts">
  let { text, exclude }: { text: string; exclude?: string } = $props();
</script>

{#each segments(text, exclude) as s}{#if s.id}<a href="#projet/{s.id}" class="project-link" title="Ouvrir le projet {s.text}">{s.text}</a>{:else if s.mark}<mark class="text-mark">{s.text}</mark>{:else}{s.text}{/if}{/each}
