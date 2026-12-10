<script lang="ts">
  import { Github } from "lucide-svelte";
  import Play from "lucide-svelte/icons/play";
  import Maximize2 from "lucide-svelte/icons/maximize-2";
  import Papicon from "./Papicon.svelte";
  import type { Project } from "../data/projects";
  import BottomSheet from "./BottomSheet.svelte";
  import ImageViewer from "./ImageViewer.svelte";
  import ProjectCover from "./ProjectCover.svelte";
  import ProjectText, { segments } from "./ProjectText.svelte";
  import { domainColors, projectCategoryDomain } from "../data/domains";
  import { fill, loadAegis } from "../live.svelte";

  let { project, screenshots, onClose }: { project: Project | null; screenshots: Record<string, string>; onClose: () => void } = $props();

  // Les démos ne sont plus incrustées dans le texte : un bouton les ouvre en plein écran
  // (donc en version mobile sur téléphone). `piece` = nom du morceau pour les démos découpées
  // (section.demo en chaîne), absent pour la démo complète.
  let demoPath = $state("/dashboard");
  let demoTheme = $state<"light" | "dark">("light");
  let demo = $state<{ title: string; piece?: string } | null>(null);
  let demoEl: HTMLDivElement | undefined = $state();
  let demoTrigger: HTMLElement | null = null;

  function openDemo(title: string, piece?: string) {
    demoTrigger = document.activeElement as HTMLElement;
    demo = { title, piece };
    queueMicrotask(() => demoEl?.focus());
  }
  // Même sortie que la feuille du projet : elle glisse vers le bas (0,22 s) avant de disparaître.
  let demoClosing = $state(false);
  function closeDemo() {
    if (demoClosing) return;
    const finish = () => {
      demo = null;
      demoClosing = false;
      demoTrigger?.focus();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    demoClosing = true;
    setTimeout(finish, 220);
  }
  function handleDemoKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeDemo();
      return;
    }
    if (e.key !== "Tab" || !demoEl) return;
    const focusables = demoEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])');
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // Un nom de projet, un rôle : « Réécriture de l'API en Rust, infrastructure… » devient une
  // pilule par mission (les virgules entre parenthèses ne coupent pas).
  const roleParts = (role?: string) => role?.split(/,\s*(?![^()]*\))/).map((r) => r.trim()).filter(Boolean) ?? [];

  let scroller: HTMLDivElement | undefined = $state();

  // Toute image de la fiche (couverture, captures) s'agrandit au clic ou à Entrée : zoom, déplacement, pincement.
  let zoom = $state<{ images: { src: string; alt: string }[]; index: number } | null>(null);
  function markZoomable(node: HTMLElement) {
    const mark = () =>
      node.querySelectorAll<HTMLImageElement>("img:not([data-no-zoom])").forEach((img) => {
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", img.alt ? `Agrandir : ${img.alt}` : "Agrandir l'image");
      });
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(node, { childList: true, subtree: true });
    return { destroy: () => mo.disconnect() };
  }
  // La visionneuse reçoit toutes les images de la fiche (sans doublon) pour passer de l'une à l'autre.
  function openZoom(e: Event) {
    const img = (e.target as HTMLElement | null)?.closest?.("img:not([data-no-zoom])") as HTMLImageElement | null;
    if (!img) return;
    const images: { src: string; alt: string }[] = [];
    for (const i of (e.currentTarget as HTMLElement).querySelectorAll<HTMLImageElement>("img:not([data-no-zoom])")) {
      const src = i.currentSrc || i.src;
      if (src && !images.some((m) => m.src === src)) images.push({ src, alt: i.alt });
    }
    const src = img.currentSrc || img.src;
    zoom = { images, index: Math.max(0, images.findIndex((m) => m.src === src)) };
  }

  // AegisAI : les chiffres de la fiche viennent de son API, on les charge à l'ouverture.
  $effect(() => {
    if (project?.id === "aegisai") loadAegis();
  });

  // Le résumé ne s'anime que lorsqu'au moins 75 % de son bloc est visible à l'écran (ni sous la
  // couverture, ni pendant que la feuille glisse) : l'IntersectionObserver tient compte du clip de la feuille.
  // Ensuite, toutes les 5 à 10 s, les étoiles (pas le texte) repartent du début tant que le bloc reste visible.
  function whenVisible(node: HTMLElement) {
    let ratio = 0;
    let started = false;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => (timer = setTimeout(replay, 5000 + Math.random() * 5000));
    const replay = () => {
      if (ratio >= 0.75 && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        node.querySelectorAll(".ai-star").forEach((el) => el.getAnimations().forEach((a) => (a.cancel(), a.play())));
      next();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        ratio = e.intersectionRatio;
        if (started || ratio < 0.75) return;
        started = true;
        node.classList.add("ai-go");
        next();
      },
      { threshold: [0, 0.75, 1] }
    );
    io.observe(node);
    return { destroy: () => (io.disconnect(), clearTimeout(timer)) };
  }

  $effect(() => {
    if (project) demo = null;
    else zoom = null;
  });

  // La feuille reste montée quand on passe d'un projet à un autre via un lien : on la remonte.
  $effect(() => {
    if (project?.id) scroller?.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
</script>

{#snippet demoCta(title: string, piece?: string)}
  <div class="mt-3 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-border bg-surface p-4">
    <div class="flex-1 min-w-0">
      <p class="text-sm font-semibold text-ink">Démo interactive</p>
      <p class="text-xs text-ink-muted">Plein écran, données fictives : tout se passe dans votre navigateur.</p>
    </div>
    <button type="button" class="pill pill-primary px-5 py-3 text-sm" onclick={() => openDemo(title, piece)}>
      <Play size={14} /> Utiliser la démo
    </button>
  </div>
{/snippet}

<BottomSheet open={!!project} {onClose} labelledby="project-modal-title" bind:scroller>
  {#if project}
    {@const domain = domainColors[projectCategoryDomain[project.category]]}
    <div
      class="zoomable"
      role="presentation"
      use:markZoomable
      onclick={openZoom}
      onkeydown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openZoom(e))}
    >
      <div class="aspect-[16/10] md:aspect-[21/9] overflow-hidden border-b border-border" style="background: {domain.bg};">
        <ProjectCover {project} image={screenshots[project.image]} />
      </div>

      <div class="px-5 md:px-10 py-10 lg:grid lg:grid-cols-[180px_minmax(0,1fr)_180px] lg:gap-10">
        <!-- Table of contents, as on Tom's project pages -->
        <aside class="hidden lg:block">
          {#if project.sections}
            <nav class="sticky top-8 flex flex-col gap-1" aria-label="Sommaire du projet">
              <span class="text-xs font-semibold text-ink-muted px-3 pb-1">Sommaire</span>
              {#each project.sections as section, i}
                <button
                  type="button"
                  class="text-left text-sm text-ink-muted hover:text-ink hover:bg-surface-muted rounded-xl px-3 py-1.5 transition-colors"
                  onclick={() => scroller?.querySelector(`#project-section-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                >
                  {fill(section.title)}
                </button>
              {/each}
            </nav>
          {/if}
        </aside>

        <article class="max-w-2xl w-full mx-auto flex flex-col gap-6">
          <header class="flex flex-col items-center text-center gap-4">
            <div class="flex flex-wrap justify-center gap-2">
              {#if project.period}
                <span class="pill pill-primary px-3 py-1 text-xs">{project.period}</span>
              {/if}
              <span class="pill pill-neutral px-3 py-1 text-xs">{project.category}</span>
              {#each roleParts(project.role) as part}
                <span class="pill pill-neutral px-3 py-1 text-xs" style="white-space: normal; line-height: 1.3;">{part}</span>
              {/each}
            </div>
            <h2 id="project-modal-title" class="text-4xl md:text-5xl font-display font-semibold text-ink leading-tight">
              {project.title}
            </h2>
            <div class="flex flex-wrap justify-center gap-1.5">
              {#each project.tags as tag}
                <span class="tag">{tag}</span>
              {/each}
            </div>
          </header>

          <!-- "En bref" summary box, after Tom's article layout -->
          <!-- Clé = projet : la feuille reste montée d'un projet à l'autre, le résumé (étoiles, mots) doit rejouer. -->
          {#key project.id}
          <div class="ai-summary" use:whenVisible>
            <span class="ai-summary-label">
              <span class="ai-summary-icon"><svg width="22" height="22" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
                <g transform="translate(-1 0) scale(0.9)"><path class="ai-star" d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" /></g>
                <g transform="translate(15 13) scale(0.5)"><path class="ai-star" d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" /></g>
                <g transform="translate(17 0) scale(0.35)"><path class="ai-star" d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" /></g>
              </svg></span> Résumé
            </span>
            <p class="ai-summary-text">
              {#each segments(project.description, project.id).flatMap((s) => s.text.split(" ").filter(Boolean).map((word) => ({ word, id: s.id }))) as { word, id }, i}{#if id}<a href="#projet/{id}" class="project-link ai-word" style="animation-delay: {Math.min(i * 20, 650)}ms">{word}</a>{:else}<span class="ai-word" style="animation-delay: {Math.min(i * 20, 650)}ms">{word}</span>{/if}{" "}{/each}
            </p>
          </div>
          {/key}

          {#if project.stats}
            <dl class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
              {#each project.stats as stat}
                <div class="flex flex-col gap-0.5">
                  <dd class="font-display font-semibold text-ink text-2xl">{fill(stat.value)}</dd>
                  <dt class="text-xs text-ink-muted">{stat.label}</dt>
                </div>
              {/each}
            </dl>
          {/if}

          {#each project.sections ?? [] as section, i}
            <section id="project-section-{i}" class="flex flex-col gap-3 pt-4 scroll-mt-6">
              <h3 class="text-2xl font-display font-semibold text-ink">{fill(section.title)}</h3>
              {#each section.body.split("\n\n") as paragraph}
                <p class="text-[0.95rem] text-ink leading-relaxed"><ProjectText text={fill(paragraph)} exclude={project.id} /></p>
              {/each}
              {#if typeof section.demo === "string" && project.demo}
                {@render demoCta(section.title, section.demo)}
              {:else if section.demo === true && project.demo}
                {@render demoCta(`Démo de ${project.title}`)}
              {/if}
              {#if section.image && screenshots[section.image]}
                <figure class="mt-3 flex flex-col gap-2">
                  <div class="relative group">
                    <img
                      src={screenshots[section.image]}
                      alt={section.imageAlt ?? ""}
                      loading="lazy"
                      class="w-full rounded-2xl border border-border shadow-sm"
                    />
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute right-2.5 bottom-2.5 grid place-items-center w-8 h-8 rounded-full border border-border bg-surface/90 text-ink shadow-sm backdrop-blur-sm opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                    >
                      <Maximize2 size={14} />
                    </span>
                  </div>
                  {#if section.caption}
                    <figcaption class="text-xs text-ink-muted">{section.caption}</figcaption>
                  {/if}
                </figure>
              {/if}
            </section>
          {/each}

          <div class="flex flex-wrap justify-center gap-3 mt-6 pt-6 border-t border-border">
            <a href={project.url} target="_blank" rel="noopener noreferrer" class="pill pill-primary px-5 py-2.5 text-sm">
              <Papicon icon="Globe" size={14} /> Voir le site
            </a>
            {#if project.github}
              <a href={project.github} target="_blank" rel="noopener noreferrer" class="pill pill-neutral px-5 py-2.5 text-sm">
                <Github size={14} /> Code source
              </a>
            {/if}
          </div>
        </article>
      </div>
    </div>
  {/if}
</BottomSheet>

{#if zoom}
  <ImageViewer images={zoom.images} bind:index={zoom.index} onClose={() => (zoom = null)} />
{/if}

{#if project}
    {#if demo && project.demo}
      <!-- Démo en plein écran : sur téléphone elle occupe tout l'écran et prend donc sa mise en page mobile. -->
      <div
        bind:this={demoEl}
        class="fixed inset-0 z-10000 flex flex-col overflow-hidden md:inset-6 md:rounded-3xl md:border md:border-border md:shadow-2xl"
        style="background: var(--bg);{demoClosing ? ' transform: translateY(110%); transition: transform 0.22s ease-in;' : ''}"
        role="dialog"
        aria-modal="true"
        aria-label={demo.title}
        tabindex="-1"
        onclick={(e) => e.stopPropagation()}
        onkeydown={handleDemoKeydown}
      >
        <header class="flex items-center gap-2 p-2 pl-4 border-b border-border" style="padding-top: max(0.5rem, env(safe-area-inset-top));">
          <p class="flex-1 min-w-0 truncate font-display font-semibold text-ink">{demo.title}</p>
          {#if demo.piece}
            <div class="flex gap-1" role="group" aria-label="Thème de la démo">
              {#each [["light", "Clair"], ["dark", "Sombre"]] as [value, label]}
                <button
                  type="button"
                  class="pill px-3 py-1.5 text-xs {demoTheme === value ? 'pill-primary' : 'pill-neutral'}"
                  aria-pressed={demoTheme === value}
                  onclick={() => (demoTheme = value as "light" | "dark")}
                >
                  {label}
                </button>
              {/each}
            </div>
          {/if}
          <button type="button" class="pill-icon w-11 h-11 shrink-0" aria-label="Fermer la démo" onclick={closeDemo}>
            <Papicon icon="Cross" size={16} />
          </button>
        </header>
        {#if !demo.piece && project.demo.views.length > 0}
          <div class="flex gap-1.5 overflow-x-auto p-2 border-b border-border" role="group" aria-label="Pages de la démo" style="scrollbar-width: none;">
            {#each project.demo.views as view}
              <button
                type="button"
                class="pill px-3 py-1.5 text-xs shrink-0 {demoPath === view.path ? 'pill-primary' : 'pill-neutral'}"
                aria-pressed={demoPath === view.path}
                onclick={() => (demoPath = view.path)}
              >
                {view.label}
              </button>
            {/each}
          </div>
        {/if}
        <iframe
          src={demo.piece
            ? `${project.demo.src}?p=${demo.piece}&theme=${demoTheme}`
            : `${project.demo.src}?p=${encodeURIComponent(demoPath)}`}
          title={demo.title}
          class="flex-1 w-full border-0 bg-white"
          style="padding-bottom: env(safe-area-inset-bottom);"
        ></iframe>
      </div>
    {/if}
{/if}
