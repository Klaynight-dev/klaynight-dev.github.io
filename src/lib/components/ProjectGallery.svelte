<script lang="ts">
  import { ArrowRight, Github } from "lucide-svelte";
  import Papicon from "./Papicon.svelte";
  import ProjectCover from "./ProjectCover.svelte";
  import { reveal } from "../actions/reveal";
  import type { Project } from "../data/projects";
  import { domainColors, projectCategoryDomain } from "../data/domains";

  // Stagger delay for tiles, capped so a long filtered list doesn't drag
  // the last tiles in for a full second.
  const staggerDelay = (i: number) => Math.min(i, 6) * 60;

  // Au-dela, les tags passent dans la fiche : la carte reste lisible d'un coup d'oeil.
  const MAX_TAGS = 4;

  let {
    items,
    screenshots = {},
    visitLabel = "Visiter",
    onSelect
  }: {
    items: Project[];
    screenshots?: Record<string, string>;
    visitLabel?: string;
    onSelect?: (project: Project) => void;
  } = $props();

  // Une tuile large prend toute la ligne : si elle tombe en 2e colonne, elle
  // laisse un trou. On remonte alors la prochaine tuile normale pour le combler.
  // shortcut: ordre legerement modifie (une tuile remontee), a revoir si l'ordre doit rester strict.
  const ordered = $derived.by(() => {
    const rest = [...items];
    const out: Project[] = [];
    let col = 0;
    while (rest.length) {
      let k = 0;
      if (col === 1 && rest[0].tile === "wide") {
        const fill = rest.findIndex((p) => p.tile !== "wide");
        if (fill > 0) k = fill;
      }
      const [p] = rest.splice(k, 1);
      out.push(p);
      col = p.tile === "wide" ? 0 : col ^ 1;
    }
    return out;
  });

  // Le format de tuile vient du contenu, pas de la decoration : une interface
  // large se lit sur toute la ligne, une affiche verticale garde son portrait.
  function coverRatio(project: Project) {
    // En ligne, la hauteur vient de l'etirement flex : le minimum evite que le
    // visuel s'ecrase quand la description est courte.
    if (project.tile === "wide") return "aspect-[16/10] md:aspect-auto md:min-h-[17rem]";
    if (project.tile === "tall") return "aspect-[3/4]";
    return "aspect-[16/10]";
  }
</script>

<!--
  Une carte = une action, comme les cartes de tafac : toute la surface ouvre la
  fiche (lien etire depuis le titre), un libelle + une fleche disent ou ca mene,
  et les actions secondaires (site, code) restent des boutons a part au-dessus.
  Rayons concentriques : 20px dehors, 14px pour le visuel pose a 6px du bord.
-->
<div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-7">
  {#each ordered as project, i (project.id)}
    {@const domain = domainColors[projectCategoryDomain[project.category]]}
    {@const shownTags = project.tags.slice(0, MAX_TAGS)}
    {@const hiddenTags = project.tags.length - shownTags.length}
    <article
      class="card card-interactive group relative flex flex-col p-1.5 focus-within:ring-2 focus-within:ring-(--card-accent)
             {project.tile === 'wide' ? 'md:col-span-2 md:flex-row' : ''}"
      style="--card-accent: {domain.hue};"
      use:reveal={{ delay: staggerDelay(i) }}
    >
      <div
        class="shrink-0 overflow-hidden rounded-[14px] bg-surface-muted
               {project.tile === 'wide' ? 'md:w-1/2' : ''} {coverRatio(project)}"
      >
        <ProjectCover {project} image={screenshots[project.image]} />
      </div>

      <div class="flex flex-col flex-1 min-w-0 px-4 pt-4 pb-3 gap-3">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span class="tag" style="background: {domain.bg}; color: {domain.text};">{project.category}</span>
          {#if project.period}
            <span class="text-ink-muted">{project.period}</span>
          {/if}
        </div>

        <h3 class="text-xl font-display font-semibold text-ink leading-snug">
          {#if onSelect}
            <!-- Le pseudo-element etire ce bouton sur toute la carte. -->
            <button
              type="button"
              data-no-blobity
              onclick={() => onSelect(project)}
              class="text-left outline-none after:absolute after:inset-0 after:rounded-[20px] after:content-['']
                     transition-colors group-hover:text-(--card-accent)"
              aria-label="Voir les détails de {project.title}"
            >
              {project.title}
            </button>
          {:else}
            <span class="transition-colors group-hover:text-(--card-accent)">{project.title}</span>
          {/if}
        </h3>

        <p class="text-sm text-ink-muted leading-relaxed line-clamp-3 flex-1">
          {project.description}
        </p>

        <div class="flex flex-wrap gap-1.5">
          {#each shownTags as tag}
            <span class="tag">{tag}</span>
          {/each}
          {#if hiddenTags > 0}
            <span class="tag" title="{hiddenTags} autres technologies dans la fiche">+{hiddenTags}</span>
          {/if}
        </div>

        <div class="flex items-center justify-between gap-3 pt-3 mt-1 border-t border-border">
          {#if onSelect}
            <span class="inline-flex items-center gap-1.5 text-sm font-semibold text-ink" aria-hidden="true">
              Voir les détails
              <ArrowRight
                size={15}
                class="transition-transform duration-200 group-hover:translate-x-1 group-hover:text-(--card-accent)"
              />
            </span>
          {:else}
            <span></span>
          {/if}

          <div class="relative z-10 flex items-center gap-2">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              class="pill-icon w-9 h-9"
              title="{visitLabel} {project.title}"
              aria-label="{visitLabel} {project.title} (nouvel onglet)"
            >
              <Papicon icon="Globe" size={14} />
            </a>
            {#if project.github}
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                class="pill-icon w-9 h-9"
                title="Code source de {project.title}"
                aria-label="Code source de {project.title} sur GitHub"
              >
                <Github size={14} />
              </a>
            {/if}
          </div>
        </div>
      </div>
    </article>
  {/each}
</div>
