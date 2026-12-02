<script lang="ts">
  import { tick } from "svelte";
  import Sidebar from "./lib/components/Sidebar.svelte";
  import PresetView, { sections } from "./lib/components/PresetView.svelte";
  import ProjectGallery from "./lib/components/ProjectGallery.svelte";
  import CustomCursor from "./lib/components/CustomCursor.svelte";
  import SmoothScroll from "./lib/components/SmoothScroll.svelte";
  import ProjectModal from "./lib/components/ProjectModal.svelte";
  import { reveal } from "./lib/actions/reveal";
  import { projects, type Project } from "./lib/data/projects";
  import {
    education,
    experiences,
    keyCompetences,
    personalInfo,
  } from "./lib/data/resume";
  import { domainColors } from "./lib/data/domains";
  import Papicon from "./lib/components/Papicon.svelte";
  import IconCloud from "./lib/components/IconCloud.svelte";
  import ScrollToTop from "./lib/components/ScrollToTop.svelte";
  import ProjectText from "./lib/components/ProjectText.svelte";
  import { Github } from "lucide-svelte";
  import Search from "lucide-svelte/icons/search";
  import X from "lucide-svelte/icons/x";
  import { searchProjects } from "./lib/search";
  import Linkedin from "lucide-svelte/icons/linkedin";
  import { scrollToTop } from "./lib/scroll";
  import ChevronDown from "lucide-svelte/icons/chevron-down";
  import SearchOverlay from "./lib/components/SearchOverlay.svelte";

  // Every file in assets/images, keyed by its path relative to that folder as referenced in resume.ts.
  const screenshotMap: Record<string, string> = Object.fromEntries(
    Object.entries(
      import.meta.glob<string>("../assets/images/**/*", {
        eager: true,
        import: "default",
        query: "?url",
      }),
    ).map(([path, url]) => [
      path.replace(/^(\.\.\/)+assets\/images\//, ""),
      url,
    ]),
  );

  const tabs = [
    { id: "about", label: "À propos", icon: "User" },
    { id: "resume", label: "Parcours", icon: "GraduationHat" },
    { id: "portfolio", label: "Portfolio", icon: "Grid" },
    { id: "contact", label: "Contact", icon: "Mail" },
  ] as const;

  const filters = [
    { id: "all", label: "Tout", icon: "Grid" },
    { id: "Web Development", label: "Développement Web", icon: "Code" },
    { id: "Web Design", label: "Design Web", icon: "Palette" },
    { id: "Applications", label: "Applications", icon: "Tasks" },
    { id: "IA", label: "IA", icon: "Sparkles" },
  ] as const;

  // Stagger delay for timeline/competence cards, capped so a long list
  // doesn't drag the last items in for a full second.
  const staggerDelay = (i: number) => Math.min(i, 6) * 60;

  // Tab state (only active in Preset mode)
  // Tabs reachable by link (klaynight.fr/#portfolio), so a link shared on Discord or
  // LinkedIn opens straight on the projects or the contact form. À propos has no hash:
  // its own anchors (#profil, #stack...) stay free for the section summary.
  const tabHashes: Record<string, string> = {
    resume: "#parcours",
    portfolio: "#portfolio",
    contact: "#contact",
    legal: "#mentions-legales",
  };
  const tabFromHash = () =>
    Object.keys(tabHashes).find((id) => tabHashes[id] === location.hash);

  let activeTab = $state(
    tabFromHash() ??
      (new URLSearchParams(location.search).has("q") ? "portfolio" : "about"),
  ); // 'about', 'resume', 'portfolio', 'contact', 'legal'

  // A new tab is a new page: start it from the top instead of the old scroll position.
  // The whole panel slides out one side, the next one slides in from the other.
  let panelEl = $state<HTMLElement | null>(null);
  let sliding = false;
  async function goToTab(id: string) {
    // Re-tapping the current tab scrolls back up, as in any native tab bar.
    if (id === activeTab) return scrollToTop();
    if (sliding) return;
    const dir =
      tabs.findIndex((t) => t.id === id) >=
      tabs.findIndex((t) => t.id === activeTab)
        ? 1
        : -1;
    const motion =
      panelEl && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (motion) {
      sliding = true;
      await panelEl!
        .animate(
          [
            { transform: "none", opacity: 1 },
            { transform: `translateX(${-dir * 48}px)`, opacity: 0 },
          ],
          { duration: 160, easing: "ease-in" },
        )
        .finished.catch(() => {});
    }
    activeTab = id;
    history.replaceState(
      null,
      "",
      tabHashes[id] ?? location.pathname + location.search,
    );
    scrollToTop(true);
    if (motion) {
      await tick();
      panelEl!.animate(
        [
          { transform: `translateX(${dir * 48}px)`, opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      sliding = false;
    }
  }

  // Swipe left/right on the page to move to the next/previous tab.
  // Ignored when the gesture starts in a sideways scroller, a field or a slider (it would fight them).
  let swipe: { x: number; y: number } | null = null;
  const swipeBlocked = (el: EventTarget | null) => {
    for (
      let n = el as HTMLElement | null;
      n && n !== document.body;
      n = n.parentElement
    ) {
      if (n.matches("input, textarea, select, [role='slider'], [role='dialog']")) return true;
      if (
        n.scrollWidth > n.clientWidth &&
        /auto|scroll/.test(getComputedStyle(n).overflowX)
      )
        return true;
    }
    return false;
  };
  const onSwipeStart = (e: TouchEvent) => {
    const t = e.touches[0];
    swipe =
      e.touches.length === 1 &&
      !selectedProject &&
      !searchOpen &&
      !swipeBlocked(e.target)
        ? { x: t.clientX, y: t.clientY }
        : null;
  };
  const onSwipeEnd = (e: TouchEvent) => {
    const start = swipe;
    swipe = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const next =
      tabs[tabs.findIndex((t) => t.id === activeTab) + (dx < 0 ? 1 : -1)];
    if (next) goToTab(next.id);
  };

  const readPref = (key: string, fallback = true) => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? fallback : saved === "1";
    } catch {
      return fallback;
    }
  };

  let customCursorEnabled = $state(readPref("portfolio:cursor", true));
  let smoothScrollEnabled = $state(readPref("portfolio:smooth-scroll", true));
  // Thème : suit le système tant que l'on n'a pas choisi ; choisir la valeur du système redonne la main au système.
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const readTheme = () => {
    try {
      const saved = localStorage.getItem("portfolio:theme");
      return saved === "light" || saved === "dark" ? saved : null;
    } catch {
      return null;
    }
  };
  let themeChoice = $state<"light" | "dark" | null>(readTheme());
  let systemIsDark = $state(systemDark.matches);
  const darkTheme = $derived(
    themeChoice ? themeChoice === "dark" : systemIsDark,
  );
  function toggleTheme() {
    const next = darkTheme ? "light" : "dark";
    themeChoice = next === (systemIsDark ? "dark" : "light") ? null : next;
  }

  $effect(() => {
    const onChange = (e: MediaQueryListEvent) => (systemIsDark = e.matches);
    systemDark.addEventListener("change", onChange);
    return () => systemDark.removeEventListener("change", onChange);
  });

  $effect(() => {
    document.documentElement.dataset.theme = darkTheme ? "dark" : "light";
    try {
      if (themeChoice) localStorage.setItem("portfolio:theme", themeChoice);
      else localStorage.removeItem("portfolio:theme");
    } catch {}
  });

  let settingsOpen = $state(false);
  let settingsContainer = $state<HTMLDivElement | null>(null);

  const currentTab = $derived(
    tabs.find((t) => t.id === activeTab) ??
      (activeTab === "legal"
        ? { id: "legal", label: "Mentions légales", icon: "Paper" }
        : tabs[0]),
  );

  // One title per view, so the tab, the history and screen readers say where the reader is.
  $effect(() => {
    if (selectedProject)
      document.title = `${selectedProject.title} · Elouan Passereau`;
    else
      document.title =
        activeTab === "about"
          ? "Elouan Passereau · Développeur web & applicatif"
          : `${currentTab.label} · Elouan Passereau`;
  });

  // Sticky top bar: its second row holds the current tab's sub-navigation
  // (section summary on À propos, filters on Portfolio).
  let scrollY = $state(0);
  let activeSection = $state(sections[0].id);
  const hasSubnav = $derived(
    activeTab === "about" || activeTab === "portfolio",
  );

  $effect(() => {
    if (activeTab !== "about") return;
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => e.isIntersecting && (activeSection = e.target.id),
        ),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
    return () => {
      spy.disconnect();
    };
  });

  // The sub-nav scrolls sideways on a phone: keep the current pill in view as the reader moves on.
  let subnavEl = $state<HTMLElement | null>(null);
  $effect(() => {
    activeSection;
    projectFilter;
    subnavEl
      ?.querySelector("[aria-current='true'], [aria-pressed='true']")
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  });

  $effect(() => {
    try {
      localStorage.setItem("portfolio:cursor", customCursorEnabled ? "1" : "0");
      localStorage.setItem(
        "portfolio:smooth-scroll",
        smoothScrollEnabled ? "1" : "0",
      );
    } catch {}
    document.documentElement.classList.toggle(
      "no-smooth-scroll",
      !smoothScrollEnabled,
    );
  });

  // Project filtering state
  let projectFilter = $state("all");
  const filteredProjects = $derived(
    projectFilter === "all"
      ? projects
      : projects.filter(
          (p) =>
            p.category === projectFilter ||
            p.alsoIn?.includes(projectFilter as Project["category"]),
        ),
  );

  // La recherche porte sur tous les projets et passe devant le filtre de
  // categorie : on cherche un mot, pas un rayon.
  // La recherche vit aussi dans l'URL (?q=svelte), pour la partager ou la retrouver.
  let projectQuery = $state(
    new URLSearchParams(location.search).get("q") ?? "",
  );
  $effect(() => {
    const url = new URL(location.href);
    if (projectQuery.trim()) url.searchParams.set("q", projectQuery.trim());
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  });
  let searchInput: HTMLInputElement | undefined = $state();
  // Phone: tapping the search field opens it as a bottom sheet (75 %, 100 % once you type).
  let searchOpen = $state(false);
  const openSearch = () => (searchOpen = true);

  // Phone sub-navigation is a dropdown (the chip bar stays for wider screens).
  let subnavOpen = $state(false);
  $effect(() => {
    activeTab;
    subnavOpen = false;
  });
  const searchResult = $derived(searchProjects(projects, projectQuery));
  const searching = $derived(projectQuery.trim().length > 0);
  const shownProjects = $derived(
    searching ? searchResult.items : filteredProjects,
  );

  // Project detail modal, shared between the Portfolio tab's full gallery
  // and the featured-projects gallery in PresetView.
  // The open project lives in the URL (#projet/<id>): shareable, and Back closes it.
  const projectFromHash = () =>
    projects.find((p) => location.hash === `#projet/${p.id}`) ?? null;
  let selectedProject = $state<Project | null>(projectFromHash());
  function openProject(project: Project) {
    location.hash = `#projet/${project.id}`; // hashchange does the rest
  }
  function closeProject() {
    selectedProject = null;
    if (location.hash.startsWith("#projet/"))
      history.replaceState(
        null,
        "",
        tabHashes[activeTab] ?? location.pathname + location.search,
      );
  }

  // Contact Form Submission
  let fullname = $state("");
  let email = $state("");
  let message = $state("");
  let isSending = $state(false);
  let showToast = $state(false);
  let toastMessage = $state("Message envoyé avec succès !");
  let toastError = $state(false);

  async function handleFormSubmit(e: SubmitEvent) {
    e.preventDefault();
    isSending = true;
    toastError = false;

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${personalInfo.email}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: fullname,
            email: email,
            message: message,
            _subject: `Nouveau message Portfolio de ${fullname}`,
          }),
        },
      );

      const result = await response.json();

      if (response.ok && result.success === "true") {
        toastMessage = "Message envoyé avec succès !";
        toastError = false;
        showToast = true;
        fullname = "";
        email = "";
        message = "";
      } else {
        throw new Error(result.message || "Erreur de service");
      }
    } catch (err) {
      console.error(err);
      toastMessage = "Une erreur est survenue lors de l'envoi.";
      toastError = true;
      showToast = true;
    } finally {
      isSending = false;
      setTimeout(() => {
        showToast = false;
      }, 5000);
    }
  }
</script>

{#snippet projectChips(ids: string[] | undefined)}
  {#if ids?.length}
    <div class="flex flex-wrap items-center gap-1.5">
      {#each ids as id}
        {@const linked = projects.find((p) => p.id === id)}
        {#if linked}
          <button
            type="button"
            class="chip"
            onclick={() => openProject(linked)}
          >
            <span>{linked.title}</span>
            <Papicon icon="ArrowRightUp" size={11} />
          </button>
        {/if}
      {/each}
    </div>
  {/if}
{/snippet}

{#snippet settingTile(
  label: string,
  icon: string,
  checked: boolean,
  toggle: () => void,
)}
  <button
    type="button"
    role="switch"
    data-no-blobity
    aria-checked={checked}
    onclick={toggle}
    class="setting-tile"
  >
    <Papicon {icon} size={18} />
    <span class="flex-1 text-sm font-medium">{label}</span>
    <span class="setting-switch" aria-hidden="true"></span>
  </button>
{/snippet}

<svelte:window
  bind:scrollY
  onhashchange={() => {
    selectedProject = projectFromHash();
    const id = tabFromHash();
    if (id) goToTab(id);
  }}
  onkeydown={(e) => {
    if (e.key === "Escape") {
      settingsOpen = false;
      subnavOpen = false;
    }
    // Ctrl+F (Windows/Linux) / Cmd+F (macOS) → recherche de projets plutôt que celle du navigateur
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      e.key.toLowerCase() === "f" &&
      activeTab === "portfolio" &&
      searchInput
    ) {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
  }}
  onpointerdown={(e) => {
    if (subnavOpen && subnavEl && !subnavEl.contains(e.target as Node))
      subnavOpen = false;
    if (
      settingsOpen &&
      settingsContainer &&
      !settingsContainer.contains(e.target as Node)
    ) {
      settingsOpen = false;
    }
  }}
/>

{#if customCursorEnabled}
  <CustomCursor />
{/if}
{#if smoothScrollEnabled}
  <SmoothScroll />
{/if}
{#if searchOpen}
  <SearchOverlay
    bind:query={projectQuery}
    {projects}
    screenshots={screenshotMap}
    onClose={() => (searchOpen = false)}
    onSelectProject={openProject}
  />
{/if}
<ProjectModal
  project={selectedProject}
  screenshots={screenshotMap}
  onClose={closeProject}
/>

<a href="#contenu" class="skip-link">Aller au contenu</a>

<div
  class="min-h-screen bg-bg text-ink flex flex-col items-center py-6 px-4 md:py-10 relative overflow-x-clip"
>
  <div
    class="w-full max-w-7xl flex flex-col lg:flex-row gap-6 items-stretch relative"
  >
    <!-- The live region exists before the message, otherwise screen readers miss it -->
    <div class="sr-only" role="status" aria-live="polite">
      {showToast ? toastMessage : ""}
    </div>

    <!-- Toast Notification -->
    {#if showToast}
      <div
        class="fixed top-5 right-5 left-5 sm:left-auto card px-4 py-3 flex items-center gap-3 z-9999 animate-fade-in"
        aria-hidden="true"
      >
        <span
          class="w-7 h-7 rounded-full flex items-center justify-center shrink-0 {toastError
            ? 'bg-red-100 text-red-600'
            : ''}"
          style={toastError
            ? ""
            : "background: var(--accent-soft); color: var(--accent);"}
        >
          {#if toastError}
            <Papicon icon="AlertCircle" size={15} />
          {:else}
            <Papicon icon="Check" size={15} />
          {/if}
        </span>
        <p class="text-sm font-medium text-ink">{toastMessage}</p>
      </div>
    {/if}

    <!-- Always visible responsive Sidebar -->
    <Sidebar />

    <!-- Main Content Area -->
    <main
      id="contenu"
      tabindex="-1"
      class="flex-1 flex flex-col gap-6 min-w-0 outline-none"
    >
      <!-- Sticky nav: a floating capsule (after vincelinise.com) with the current tab's
           sub-navigation hanging underneath like a tag (after beta.tomthings.fr). -->
      <div class="topnav-wrap" class:has-drawer={hasSubnav}>
        <div class="topnav-anchor">
          <div class="topnav" class:is-stuck={scrollY > 120}>
            <button
              type="button"
              class="topnav-avatar"
              data-no-blobity
              aria-label="Remonter en haut de la page"
              onclick={() => scrollToTop()}
            >
              <img src={screenshotMap["profile/my-avatar.png"]} alt="" />
            </button>

            <nav class="hidden md:flex items-center gap-1" aria-label="Onglets">
              {#each tabs as tab}
                <button
                  type="button"
                  data-no-blobity
                  onclick={() => goToTab(tab.id)}
                  class="nav-pill"
                  aria-current={activeTab === tab.id ? "page" : undefined}
                >
                  <Papicon icon={tab.icon} size={18} />
                  {tab.label}
                </button>
              {/each}
            </nav>
            <span
              class="md:hidden flex items-center gap-2 px-3 text-sm font-semibold text-ink"
            >
              <Papicon icon={currentTab.icon} size={18} />
              {currentTab.label}
            </span>

            <div class="relative" bind:this={settingsContainer}>
              <button
                type="button"
                data-no-blobity
                class="nav-pill nav-pill-icon"
                aria-label="Paramètres d'affichage"
                aria-expanded={settingsOpen}
                aria-haspopup="dialog"
                onclick={() => (settingsOpen = !settingsOpen)}
              >
                <Papicon icon="Gears" size={18} />
              </button>

              {#if settingsOpen}
                <div
                  role="dialog"
                  aria-label="Paramètres d'affichage"
                  class="settings-menu"
                >
                  {@render settingTile(
                    "Thème sombre",
                    "ColorTheme",
                    darkTheme,
                    toggleTheme,
                  )}
                  <!-- Cursor and smooth scroll mean nothing without a mouse: only the theme is offered on touch screens. -->
                  <div class="contents [@media(hover:none)]:hidden">
                    {@render settingTile(
                      "Curseur",
                      "Sparkles",
                      customCursorEnabled,
                      () => (customCursorEnabled = !customCursorEnabled),
                    )}
                    {@render settingTile(
                      "Défilement fluide",
                      "ArrowDown",
                      smoothScrollEnabled,
                      () => (smoothScrollEnabled = !smoothScrollEnabled),
                    )}
                  </div>
                </div>
              {/if}
            </div>
          </div>

          <div
            class="topnav-drawer"
            class:is-open={hasSubnav}
            inert={!hasSubnav}
            bind:this={subnavEl}
          >
            <div>
              <!-- Phone: one button showing where you are, a menu to go elsewhere. -->
              {#if hasSubnav}
                {@const aboutCurrent =
                  sections.find((s) => s.id === activeSection) ?? sections[0]}
                {@const filterCurrent =
                  filters.find((f) => f.id === projectFilter) ?? filters[0]}
                {@const current =
                  activeTab === "about" ? aboutCurrent : filterCurrent}
                <div class="subnav-mobile">
                  <button
                    type="button"
                    class="subnav-trigger"
                    aria-haspopup="listbox"
                    aria-expanded={subnavOpen}
                    onclick={() => (subnavOpen = !subnavOpen)}
                  >
                    <Papicon icon={current.icon} size={16} />
                    <span class="flex-1 text-left">
                      {activeTab === "about"
                        ? "Aller à · "
                        : "Catégorie · "}<strong>{current.label}</strong>
                    </span>
                    <ChevronDown size={18} class="subnav-chevron" />
                  </button>
                  {#if subnavOpen}
                    <ul
                      class="subnav-menu"
                      role="listbox"
                      aria-label={activeTab === "about"
                        ? "Sections de la page"
                        : "Catégories"}
                    >
                      {#if activeTab === "about"}
                        {#each sections as section}
                          <li role="presentation">
                            <a
                              href="#{section.id}"
                              role="option"
                              aria-selected={activeSection === section.id}
                              class="subnav-option"
                              onclick={() => (subnavOpen = false)}
                            >
                              <Papicon icon={section.icon} size={18} />
                              <span class="flex-1">{section.label}</span>
                              {#if activeSection === section.id}<Papicon
                                  icon="Check"
                                  size={16}
                                />{/if}
                            </a>
                          </li>
                        {/each}
                      {:else}
                        {#each filters as filter}
                          {@const count =
                            filter.id === "all"
                              ? projects.length
                              : projects.filter(
                                  (p) =>
                                    p.category === filter.id ||
                                    p.alsoIn?.includes(
                                      filter.id as Project["category"],
                                    ),
                                ).length}
                          <li role="presentation">
                            <button
                              type="button"
                              role="option"
                              aria-selected={projectFilter === filter.id}
                              class="subnav-option"
                              onclick={() => {
                                projectFilter = filter.id;
                                subnavOpen = false;
                              }}
                            >
                              <Papicon icon={filter.icon} size={18} />
                              <span class="flex-1 text-left">
                                {filter.label}
                              </span>
                              <span class="filter-count">{count}</span>
                              {#if projectFilter === filter.id}<Papicon
                                  icon="Check"
                                  size={16}
                                />{/if}
                            </button>
                          </li>
                        {/each}
                      {/if}
                    </ul>
                  {/if}
                </div>
              {/if}
              {#if activeTab === "about"}
                <nav class="drawer-list" aria-label="Sections de la page">
                  {#each sections as section}
                    <a
                      href="#{section.id}"
                      data-no-blobity
                      class="drawer-pill"
                      aria-current={activeSection === section.id
                        ? "true"
                        : undefined}
                    >
                      <Papicon icon={section.icon} size={14} />
                      <span>{section.label}</span>
                    </a>
                  {/each}
                </nav>
              {:else if activeTab === "portfolio"}
                <div
                  class="drawer-list"
                  role="group"
                  aria-label="Filtrer par catégorie"
                >
                  {#each filters as filter}
                    {@const count =
                      filter.id === "all"
                        ? projects.length
                        : projects.filter(
                            (p) =>
                              p.category === filter.id ||
                              p.alsoIn?.includes(
                                filter.id as Project["category"],
                              ),
                          ).length}
                    <button
                      type="button"
                      data-no-blobity
                      onclick={() => (projectFilter = filter.id)}
                      class="drawer-pill"
                      aria-pressed={projectFilter === filter.id}
                    >
                      <Papicon icon={filter.icon} size={14} />
                      <span>{filter.label}</span>
                      <span class="filter-count">{count}</span>
                    </button>
                  {/each}
                </div>
              {/if}
            </div>
          </div>
        </div>
      </div>

      <!-- View Panel -->
      <!-- Phone: no frame. A card inside a card left 310px of text; the content cards stand on the page itself. -->
      <div
        class="card view-panel p-6 lg:p-8 flex-1 min-h-125"
        role="region"
        aria-label={currentTab.label}
        bind:this={panelEl}
        ontouchstart={onSwipeStart}
        ontouchend={onSwipeEnd}
      >
        {#if activeTab === "about"}
          <PresetView
            onViewPortfolio={() => goToTab("portfolio")}
            onContact={() => goToTab("contact")}
            onSelectProject={openProject}
            onSearchSkill={(q) => {
              projectQuery = q;
              goToTab("portfolio");
            }}
          />
        {:else if activeTab === "resume"}
          <!-- Render CV/Timeline -->
          <div class="flex flex-col gap-16 animate-fade-in">
            {#each [{ title: "Ma formation", items: education, icon: "GraduationHat", cloud: ["GraduationHat", "Paper", "Calendar", "Pen"] }, { title: "Mes expériences", items: experiences, icon: "Tasks", cloud: ["Tasks", "Clock", "TrendingUp", "Gears"] }] as group}
              <section class="flex flex-col gap-8">
                <h3 class="cloud-host title-xl">
                  <IconCloud icons={group.cloud} />{group.title}
                </h3>
                <ol class="tl">
                  {#each group.items as item, i}
                    <li class="tl-item" use:reveal={{ delay: staggerDelay(i) }}>
                      <span class="tl-logo">
                        {#if item.logo && screenshotMap[item.logo]}
                          <img src={screenshotMap[item.logo]} alt="" />
                        {:else}
                          <Papicon icon={group.icon} size={20} />
                        {/if}
                      </span>
                      <div class="min-w-0">
                        <div class="tl-head">
                          <div class="min-w-0">
                            <h4
                              class="text-lg md:text-xl font-display font-semibold text-ink leading-snug"
                            >
                              {item.title}
                            </h4>
                            <p
                              class="text-sm font-medium text-ink-muted-strong mt-0.5"
                            >
                              {item.subtitle}
                            </p>
                          </div>
                          <span class="tl-date">
                            {item.date}
                          </span>
                        </div>
                        <p
                          class="text-[0.95rem] text-ink-muted mt-3 leading-relaxed max-w-prose"
                        >
                          <ProjectText text={item.description} />
                        </p>
                        {#if item.projectIds?.length}
                          <div class="mt-3 flex flex-col gap-1.5">
                            <span class="eyebrow">Projets liés</span>
                            {@render projectChips(item.projectIds)}
                          </div>
                        {/if}
                        {#if item.url}
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="chip mt-3"
                          >
                            <span>{item.urlLabel || "Lien"}</span>
                            <Papicon icon="ArrowRightUp" size={11} />
                          </a>
                        {/if}
                      </div>
                    </li>
                  {/each}
                </ol>
              </section>
            {/each}

            <!-- Key competencies — compact interactive rows façon Tom Things & Vince Linise -->
            <section class="flex flex-col gap-6">
              <div class="flex flex-col gap-1">
                <h3 class="cloud-host title-xl">
                  <IconCloud
                    icons={["Grades", "Crown", "Zap", "Check"]}
                  />Compétences <span class="title-mark">clés</span>
                </h3>
                <p class="text-sm text-ink-muted">
                  Référentiel BUT Informatique · Parcours A (Développement web &
                  applicatif)
                </p>
              </div>

              <ol class="flex flex-col gap-3 list-none p-0 m-0">
                {#each keyCompetences as competence, i}
                  {@const domain = domainColors[competence.domain]}
                  <li
                    class="competence-row"
                    use:reveal={{ delay: staggerDelay(i) }}
                  >
                    <div
                      class="flex items-start md:items-center gap-3.5 min-w-0 flex-1"
                    >
                      <span
                        class="competence-num-badge"
                        style="background: {domain.bg}; color: {domain.text};"
                      >
                        <Papicon icon={competence.icon} size={15} />
                        <span>{String(i + 1).padStart(2, "0")}</span>
                      </span>

                      <div class="flex flex-col gap-0.5 min-w-0 flex-1">
                        <h4
                          class="text-base md:text-lg font-display font-semibold text-ink leading-snug"
                        >
                          {competence.title}
                        </h4>
                        {#if competence.description}
                          <p
                            class="text-xs md:text-sm text-ink-muted leading-relaxed max-w-2xl"
                          >
                            <ProjectText text={competence.description} />
                          </p>
                        {/if}
                      </div>
                    </div>

                    {#if (competence.links && competence.links.length > 0) || competence.projectIds?.length}
                      <div
                        class="flex flex-wrap items-center gap-1.5 md:self-center md:justify-end md:max-w-[45%] shrink-0 pl-11 md:pl-0"
                      >
                        {@render projectChips(competence.projectIds)}
                        {#each competence.links ?? [] as link}
                          {#if link.url}
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              class="chip"
                            >
                              <span>{link.label}</span>
                              <Papicon icon="ArrowRightUp" size={11} />
                            </a>
                          {:else}
                            <span class="chip chip-static">
                              <Papicon icon="Check" size={11} />
                              <span>{link.label}</span>
                            </span>
                          {/if}
                        {/each}
                      </div>
                    {/if}
                  </li>
                {/each}
              </ol>
            </section>

            <button
              type="button"
              class="pill pill-primary self-center px-6 py-3 text-sm"
              onclick={() => goToTab("portfolio")}
            >
              Voir tous mes projets <Papicon icon="ArrowRight" size={14} />
            </button>
          </div>
        {:else if activeTab === "portfolio"}
          <!-- Render Projects Catalog -->
          <div class="flex flex-col gap-6 animate-fade-in">
            <div class="flex flex-col gap-3">
              <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
                <h3
                  onclick={() => (projectQuery = "")}
                  class="cloud-host text-2xl font-display font-semibold text-ink cursor-pointer"
                >
                  <IconCloud
                    icons={["Grid", "Gallery", "Bookmark", "Code"]}
                  />Tous mes <span class="title-mark">projets</span>
                </h3>
                <div class="relative w-full md:hidden">
                  <button
                    type="button"
                    class="field w-full rounded-full flex items-center gap-2 text-left"
                    style="padding-left: 2.5rem; padding-right: 2.5rem;"
                    onclick={openSearch}
                  >
                    <span
                      class="truncate {searching
                        ? 'text-ink'
                        : 'text-ink-muted'}"
                    >
                      {searching
                        ? projectQuery.trim()
                        : "Projet, techno, mot-clé…"}
                    </span>
                  </button>
                  <Search
                    size={16}
                    class="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
                  />
                  {#if searching}
                    <button
                      type="button"
                      onclick={() => (projectQuery = "")}
                      class="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full text-ink-muted"
                      aria-label="Effacer la recherche"
                    >
                      <X size={16} />
                    </button>
                  {/if}
                </div>
                <div
                  class="relative flex-1 min-w-64 max-w-md ml-auto max-md:hidden"
                >
                  <Search
                    size={16}
                    class="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
                  />
                  <input
                    type="search"
                    bind:value={projectQuery}
                    bind:this={searchInput}
                    onkeydown={(e) => e.key === "Escape" && (projectQuery = "")}
                    placeholder="Projet, techno, mot-clé…"
                    aria-label="Rechercher dans mes projets"
                    autocomplete="off"
                    spellcheck="false"
                    class="field w-full rounded-full"
                    style="padding-left: 2.5rem; padding-right: 2.5rem"
                  />
                  {#if searching}
                    <button
                      type="button"
                      onclick={() => (projectQuery = "")}
                      class="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-ink-muted hover:text-ink hover:bg-ink/10"
                      aria-label="Effacer la recherche"
                    >
                      <X size={16} />
                    </button>
                  {/if}
                </div>
              </div>
              {#if searching}
                <p class="text-sm text-ink-muted" aria-live="polite">
                  {#if searchResult.exact}
                    {searchResult.items.length} résultat{searchResult.items
                      .length > 1
                      ? "s"
                      : ""} pour « {projectQuery.trim()} »
                  {:else}
                    Rien d'exact pour « {projectQuery.trim()} », voici les projets
                    les plus proches.
                  {/if}
                </p>
              {/if}
            </div>

            {#if shownProjects.length === 0}
              <div
                class="card p-8 flex flex-col items-center gap-3 text-center"
              >
                <p class="text-sm text-ink-muted">
                  Rien dans « {filters.find((f) => f.id === projectFilter)
                    ?.label} » pour l'instant.
                </p>
                <button
                  onclick={() => (projectFilter = "all")}
                  class="pill pill-neutral px-4 py-2 text-xs"
                >
                  Revenir à tous les projets
                </button>
              </div>
            {:else}
              <ProjectGallery
                items={shownProjects}
                screenshots={screenshotMap}
                onSelect={openProject}
              />
            {/if}
          </div>
        {:else if activeTab === "contact"}
          <!-- Render Contact Page -->
          <div class="contact-block animate-fade-in">
            <h3 class="cloud-host contact-title">
              <IconCloud
                icons={["Mail", "Phone", "MessageCircle", "MapPin"]}
              />Un projet, une idée&nbsp;?<br /><em>Parlons-en.</em>
            </h3>

            <div
              class="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-12 mt-10 relative"
            >
              <form onsubmit={handleFormSubmit} class="flex flex-col gap-6">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div class="flex flex-col gap-1">
                    <label
                      for="fullname"
                      class="text-sm contact-muted font-medium"
                    >
                      Nom complet
                    </label>
                    <input
                      type="text"
                      id="fullname"
                      bind:value={fullname}
                      required
                      autocomplete="name"
                      placeholder="Ex : Jeanne Martin"
                      class="field-dark"
                    />
                  </div>
                  <div class="flex flex-col gap-1">
                    <label
                      for="email"
                      class="text-sm contact-muted font-medium"
                    >
                      Adresse email
                    </label>
                    <input
                      type="email"
                      id="email"
                      bind:value={email}
                      required
                      autocomplete="email"
                      placeholder="jeanne@exemple.fr"
                      class="field-dark"
                    />
                  </div>
                </div>

                <div class="flex flex-col gap-1">
                  <label
                    for="message"
                    class="text-sm contact-muted font-medium"
                  >
                    Votre message
                  </label>
                  <textarea
                    id="message"
                    bind:value={message}
                    required
                    rows="4"
                    placeholder="Quelques lignes sur votre besoin"
                    class="field-dark resize-none"></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  class="pill contact-submit self-start py-3 px-6 text-sm"
                >
                  {isSending ? "Envoi en cours..." : "Envoyer le message"}
                  {#if !isSending}
                    <Papicon icon="ArrowRight" size={14} />
                  {/if}
                </button>
              </form>

              <div class="flex flex-col gap-5">
                <p class="text-sm contact-muted leading-relaxed">
                  Pour une demande professionnelle, le formulaire ou un mail
                  direct, au choix.
                </p>
                <a
                  href="mailto:{personalInfo.email}"
                  class="contact-link text-sm break-all"
                >
                  <span class="contact-link-icon">
                    <Papicon icon="Mail" size={16} />
                  </span>
                  {personalInfo.email}
                </a>
                <a
                  href={personalInfo.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="contact-link text-sm"
                >
                  <span class="contact-link-icon"><Github size={16} /></span>
                  GitHub
                </a>
                <a
                  href={personalInfo.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="contact-link text-sm"
                >
                  <span class="contact-link-icon"><Linkedin size={16} /></span>
                  LinkedIn
                </a>
                <p class="flex items-center gap-3 text-sm contact-muted">
                  <span class="contact-link-icon">
                    <Papicon icon="MapPin" size={16} />
                  </span>
                  {personalInfo.location}
                </p>
              </div>
            </div>

            <span class="contact-wordmark" aria-hidden="true">
              {personalInfo.nickname}
            </span>
          </div>
        {:else if activeTab === "legal"}
          <div class="legal flex flex-col animate-fade-in max-w-3xl">
            <h2 class="title-xl">
              Mentions <span class="title-mark">légales</span>
            </h2>

            <h3>Éditeur du site</h3>
            <p>
              {personalInfo.name} (« {personalInfo.nickname} »), personne physique,
              pour un site personnel à but non commercial. Directeur de la publication
              : {personalInfo.name}. Contact :
              <a href="mailto:{personalInfo.email}">{personalInfo.email}</a>.
            </p>

            <h3>Hébergement</h3>
            <p>
              Le site est hébergé par GitHub Pages, un service de GitHub, Inc.,
              88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.
              Le nom de domaine est klaynight.fr.
            </p>

            <h3>Données personnelles</h3>
            <p>
              Le site n'utilise ni cookie, ni outil de mesure d'audience, ni
              publicité.
            </p>
            <ul>
              <li>
                <strong>Formulaire de contact.</strong> Votre nom, votre adresse
                e-mail et votre message sont transmis par le service FormSubmit (formsubmit.co)
                à l'éditeur, par e-mail. Ils ne servent qu'à vous répondre et sont
                conservés le temps de l'échange.
              </li>
              <li>
                <strong>Préférences d'affichage.</strong> Vos choix sur le curseur
                et le défilement fluide sont enregistrés dans le stockage local de
                votre navigateur. Ils ne quittent pas votre appareil.
              </li>
              <li>
                <strong>Polices.</strong> Elles sont chargées depuis les serveurs
                de Google Fonts, qui reçoivent donc votre adresse IP à l'ouverture
                de la page.
              </li>
            </ul>
            <p>
              Conformément au RGPD, vous pouvez demander l'accès, la
              rectification ou la suppression de vos données en écrivant à
              <a href="mailto:{personalInfo.email}">{personalInfo.email}</a>. En
              cas de désaccord, vous pouvez saisir la CNIL (cnil.fr).
            </p>

            <h3>Propriété intellectuelle</h3>
            <p>
              Les textes et les visuels de ce site sont la propriété de leur
              auteur. Le code source est publié sous licence GNU GPL v3. Les
              noms, logos et captures des projets et des organisations cités
              appartiennent à leurs détenteurs respectifs.
            </p>

            <h3>Liens externes</h3>
            <p>
              Le site renvoie vers des sites tiers dont l'éditeur n'est pas
              responsable du contenu.
            </p>
          </div>
        {/if}
      </div>

      <!-- Footer details -->
      <footer
        class="text-xs text-ink-muted text-center py-2 shrink-0 mb-28 md:mb-2"
      >
        © {new Date().getFullYear()}
        {personalInfo.name}. Conçu avec Svelte 5 & Bun. ·
        <a href="#mentions-legales" class="underline underline-offset-2">
          Mentions légales
        </a>
      </footer>
    </main>

    <!-- Mobile Docked Bottom Navbar + Theme Toggle -->
    <div class="dock-bar md:hidden">
      <nav aria-label="Navigation mobile" class="dock">
        {#each tabs as tab}
          <button
            type="button"
            onclick={() => goToTab(tab.id)}
            aria-current={activeTab === tab.id ? "page" : undefined}
            class="dock-item"
          >
            <Papicon icon={tab.icon} size={20} />
            <span>{tab.label}</span>
          </button>
        {/each}
      </nav>
      <button
        type="button"
        data-no-blobity
        onclick={toggleTheme}
        aria-label={darkTheme ? "Passer au thème clair" : "Passer au thème sombre"}
        aria-pressed={darkTheme}
        title={darkTheme ? "Thème clair" : "Thème sombre"}
        class="dock-theme"
      >
        <Papicon icon="ColorTheme" size={20} />
      </button>
    </div>
  </div>
</div>

<ScrollToTop />
