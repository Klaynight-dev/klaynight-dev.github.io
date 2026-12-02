<script lang="ts">
  import type { Project } from "../data/projects";

  let { project, image = "" }: { project: Project; image?: string } = $props();

  // Slugs simple-icons (fichiers dans assets/images/tech/si). Un tag absent de cette table reste
  // une pilule de texte : mieux vaut pas de logo qu'un carre casse.
  const brandSlugs: Record<string, string> = {
    "Svelte": "svelte",
    "SvelteKit": "svelte",
    "TypeScript": "typescript",
    "JavaScript": "javascript",
    "Node.js": "nodedotjs",
    "Bun": "bun",
    "Prisma": "prisma",
    "PostgreSQL": "postgresql",
    "Redis": "redis",
    "Docker": "docker",
    "Vite": "vite",
    "Tailwind": "tailwindcss",
    "TailwindCSS": "tailwindcss",
    "PHP": "php",
    "SQL": "postgresql",
    "HTML": "html5",
    "HTML5": "html5",
    "CSS": "css",
    "CSS3": "css",
    "Java": "openjdk",
    "Figma": "figma"
  };

  // Logos embarques (assets/images/tech/si), indexes par slug.
  const logos: Record<string, string> = Object.fromEntries(
    Object.entries(
      import.meta.glob<string>("../../../assets/images/tech/si/*.svg", { eager: true, import: "default", query: "?url" })
    ).map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url])
  );

  const chips = $derived(
    project.tags.map((tag) => ({ tag, logo: logos[brandSlugs[tag]] }))
  );
</script>

{#if image}
  <img
    src={image}
    alt={project.imageAlt ?? ""}
    class="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
  />
{:else}
  <!--
    Pas de capture pour ce projet : on montre ce dont il est fait plutot que de
    mettre en scene une fausse interface. Les pilules reprennent le motif
    d'identite du site, et leur contenu est verifiable (c'est la vraie stack).
  -->
  <div class="w-full h-full flex items-center justify-center p-5" style="background: var(--surface-muted);">
    <div class="flex flex-wrap items-center justify-center gap-2 max-w-sm">
      {#each chips as chip}
        <span
          class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono"
          style="background: var(--surface); border-color: var(--border); color: var(--ink);"
        >
          {#if chip.logo}
            <img src={chip.logo} alt="" data-no-zoom class="w-3.5 h-3.5 object-contain shrink-0" loading="lazy" />
          {/if}
          {chip.tag}
        </span>
      {/each}
    </div>
  </div>
{/if}
