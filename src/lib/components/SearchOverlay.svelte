<script lang="ts">
  import Search from "lucide-svelte/icons/search";
  import X from "lucide-svelte/icons/x";
  import ArrowUpLeft from "lucide-svelte/icons/arrow-up-left";
  import BottomSheet from "./BottomSheet.svelte";
  import { searchProjects } from "../search";
  import { domainColors, projectCategoryDomain } from "../data/domains";
  import type { Project } from "../data/projects";

  // Recherche en feuille (téléphone) : elle s'ouvre à 75 % avec des suggestions ; dès que le
  // champ prend le focus ou qu'on tape, elle passe à 100 %. Technos d'abord, puis projets.
  let {
    query = $bindable(""),
    projects,
    screenshots,
    onClose,
    onSelectProject
  }: {
    query: string;
    projects: Project[];
    screenshots: Record<string, string>;
    onClose: () => void;
    onSelectProject: (project: Project) => void;
  } = $props();

  let snap = $state<"half" | "full">("half");
  let input: HTMLInputElement | undefined = $state();
  let focused = $state(false);

  const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // Technos les plus présentes : ce que l'on propose avant que quelqu'un ait tapé quoi que ce soit.
  const tagCounts = $derived.by(() => {
    const counts = new Map<string, number>();
    for (const p of projects) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return counts;
  });
  const topTags = $derived([...tagCounts].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t));

  const q = $derived(query.trim());
  const result = $derived(searchProjects(projects, q));
  const tagHints = $derived(
    q ? [...tagCounts.keys()].filter((t) => norm(t).includes(norm(q)) && norm(t) !== norm(q)).slice(0, 4) : []
  );
  const shown = $derived(result.items.slice(0, 6));
</script>

<BottomSheet open={true} {onClose} label="Rechercher un projet" showClose={false} bind:snap>
  {#snippet header({ close })}
    <form
      class="flex items-center gap-3 px-4 pt-7 pb-3"
      onsubmit={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div class="relative flex-1 min-w-0">
        <Search size={16} class="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
        <input
          bind:this={input}
          bind:value={query}
          type="search"
          enterkeyhint="search"
          placeholder="Projet, techno, mot-clé…"
          aria-label="Rechercher dans mes projets"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          class="field w-full rounded-full"
          style="padding-left: 2.5rem; padding-right: 2.5rem;"
          onfocus={() => {
            focused = true;
            snap = "full";
          }}
          onblur={() => (focused = false)}
          oninput={() => (snap = "full")}
        />
        {#if q}
          <button
            type="button"
            class="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full text-ink-muted"
            aria-label="Effacer la recherche"
            onclick={() => {
              query = "";
              input?.focus();
            }}
          >
            <X size={16} />
          </button>
        {/if}
      </div>
      <button type="button" class="text-sm font-semibold text-ink px-1 min-h-11" onclick={close}>Fermer</button>
    </form>
  {/snippet}

  {#snippet children({ close })}
    <!-- Marge basse quand le clavier est ouvert : il cache le bas de l'écran. -->
    <div class="p-4 flex flex-col gap-6" style="padding-bottom: {focused ? '50dvh' : 'max(1rem, env(safe-area-inset-bottom))'};">
      {#if !q}
        <section class="flex flex-col gap-3">
          <h2 class="eyebrow">Suggestions</h2>
          <div class="flex flex-wrap gap-2">
            {#each topTags as tag}
              <button type="button" class="chip" onclick={() => { query = tag; snap = "full"; }}>{tag}</button>
            {/each}
          </div>
        </section>
      {:else}
        {#if tagHints.length > 0}
          <ul class="flex flex-col m-0 p-0 list-none">
            {#each tagHints as tag}
              <li>
                <button type="button" class="suggest-row" onclick={() => (query = tag)}>
                  <Search size={16} class="text-ink-muted shrink-0" />
                  <span class="flex-1 text-left">{tag}</span>
                  <ArrowUpLeft size={16} class="text-ink-muted shrink-0" />
                </button>
              </li>
            {/each}
          </ul>
        {/if}

        <section class="flex flex-col gap-2">
          <h2 class="eyebrow" aria-live="polite">
            {result.exact ? `${result.items.length} projet${result.items.length > 1 ? "s" : ""}` : "Rien d'exact, les plus proches"}
          </h2>
          <ul class="flex flex-col gap-1 m-0 p-0 list-none">
            {#each shown as project (project.id)}
              {@const domain = domainColors[projectCategoryDomain[project.category]]}
              <li>
                <button
                  type="button"
                  class="suggest-row"
                  onclick={() => {
                    close();
                    onSelectProject(project);
                  }}
                >
                  {#if screenshots[project.image]}
                    <img src={screenshots[project.image]} alt="" class="w-12 h-12 rounded-xl object-cover shrink-0 border border-border" />
                  {:else}
                    <span class="w-12 h-12 rounded-xl shrink-0" style="background: {domain.bg};"></span>
                  {/if}
                  <span class="flex-1 min-w-0 text-left">
                    <span class="block font-semibold text-ink truncate">{project.title}</span>
                    <span class="block text-xs text-ink-muted-strong truncate">{project.category}{project.period ? ` · ${project.period}` : ""}</span>
                  </span>
                </button>
              </li>
            {/each}
          </ul>
          {#if result.exact && result.items.length > shown.length}
            <button type="button" class="pill pill-primary px-5 py-3 text-sm self-center mt-2" onclick={close}>
              Voir les {result.items.length} résultats
            </button>
          {/if}
        </section>
      {/if}
    </div>
  {/snippet}
</BottomSheet>
