<script lang="ts">
  import type { Snippet } from "svelte";
  import Papicon from "./Papicon.svelte";
  import { lockScroll, unlockScroll } from "../scroll";

  // Feuille réutilisable, façon iOS / Google Maps (téléphone) ; fenêtre centrée sur écran large.
  //  - s'ouvre à 75 % (« half ») ; scroller le contenu, ou tirer la poignée vers le haut, la passe à 100 % (« full ») ;
  //  - la poignée se tire dans les deux sens ; tirer le contenu vers le bas depuis le haut
  //    de la feuille la redescend, et un geste franc la ferme d'un coup ;
  //  - Échap, fond, × et glissement passent tous par close() : la feuille sort avant de disparaître.
  // `snap` est liable : le parent peut forcer 100 % (la recherche le fait quand on tape).
  type Snap = "half" | "full";
  let {
    open,
    onClose,
    label,
    labelledby,
    snap = $bindable("half"),
    initialSnap = "half",
    scroller = $bindable(),
    showClose = true,
    header,
    children
  }: {
    open: boolean;
    onClose: () => void;
    label?: string;
    labelledby?: string;
    snap?: Snap;
    initialSnap?: Snap;
    scroller?: HTMLDivElement;
    showClose?: boolean;
    header?: Snippet<[{ close: () => void }]>;
    children: Snippet<[{ close: () => void }]>;
  } = $props();

  const HALF = 0.25; // part de la hauteur laissée hors écran à 75 %

  let dialogEl: HTMLDivElement | undefined = $state();
  let isMobile = $state(false);
  let dragY = $state(0);
  let dragging = $state(false);
  let closing = $state(false);
  let lastFocused: HTMLElement | null = null;

  $effect(() => {
    const mq = matchMedia("(max-width: 767px)");
    const sync = () => (isMobile = mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  });

  // Ouverture : 75 %, scroll de la page verrouillé, focus dans la feuille (sans ouvrir le clavier).
  $effect(() => {
    if (open) {
      snap = initialSnap;
      lastFocused = document.activeElement as HTMLElement;
      lockScroll();
      queueMicrotask(() => dialogEl?.focus());
    } else if (lastFocused) {
      unlockScroll();
      lastFocused.focus();
      lastFocused = null;
    }
  });

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function close() {
    if (closing) return;
    const finish = () => {
      onClose();
      closing = false;
      dragY = 0;
    };
    if (reduced()) return finish();
    closing = true;
    setTimeout(finish, 220);
  }

  // --- Glissement (commun à la poignée et au contenu) ---
  let startY = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0; // px/ms, positif vers le bas
  const height = () => dialogEl?.offsetHeight ?? window.innerHeight;
  const baseOffset = () => (isMobile && snap === "half" ? height() * HALF : 0);

  function beginDrag(y: number, t: number) {
    startY = lastY = y;
    lastT = t;
    velocity = 0;
    dragging = true;
  }
  function moveDrag(y: number, t: number) {
    dragY = Math.max(-baseOffset(), y - startY); // jamais plus haut que 100 %
    velocity = (y - lastY) / Math.max(1, t - lastT);
    lastY = y;
    lastT = t;
  }
  // Où la feuille se pose : la vitesse compte autant que la position.
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    const pos = baseOffset() + dragY;
    const H = height();
    dragY = 0;
    if (velocity > 1.1 || pos > H * 0.45) return close(); // geste franc, ou tirée trop bas
    if (velocity > 0.45) return snap === "full" ? (snap = "half") : close();
    if (velocity < -0.45) return (snap = "full");
    snap = pos < H * 0.125 ? "full" : "half";
  }

  // Poignée (pointeur : doigt ou souris). Un simple tap bascule 75 % / 100 %.
  function grabStart(e: PointerEvent) {
    beginDrag(e.clientY, e.timeStamp);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function grabMove(e: PointerEvent) {
    if (dragging) moveDrag(e.clientY, e.timeStamp);
  }
  function grabEnd() {
    if (!dragging) return;
    if (Math.abs(dragY) < 3) {
      dragging = false;
      dragY = 0;
      snap = snap === "half" ? "full" : "half";
    } else endDrag();
  }

  // Contenu (tactile) : écouteurs non passifs, il faut pouvoir annuler le scroll natif
  // quand c'est la feuille, et non le contenu, que le doigt déplace.
  $effect(() => {
    const el = scroller;
    if (!el) return;
    let mode: "idle" | "drag" | "scroll" = "idle";
    let y0 = 0;
    const onStart = (e: TouchEvent) => {
      mode = "idle";
      y0 = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (!isMobile) return;
      const y = e.touches[0].clientY;
      const dy = y - y0;
      if (mode === "idle") {
        if (Math.abs(dy) < 6) return;
        if (snap === "half" && dy < 0) {
          snap = "full"; // on remonte le doigt : la feuille s'ouvre en grand, puis le contenu défile
          mode = "scroll";
        } else if (dy > 0 && (snap === "half" || el.scrollTop <= 0)) {
          mode = "drag";
          beginDrag(y, e.timeStamp);
        } else mode = "scroll";
      }
      if (mode === "drag") {
        e.preventDefault();
        moveDrag(y, e.timeStamp);
      }
    };
    const onEnd = () => {
      if (mode === "drag") endDrag();
      mode = "idle";
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  });

  function onScroll() {
    if (isMobile && snap === "half" && scroller && scroller.scrollTop > 8) snap = "full";
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "Tab" || !dialogEl) return;
    // Piège à focus minimal : Tab reste dans la feuille.
    const focusables = dialogEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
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

  const translate = $derived(
    closing ? "110%" : `calc(${isMobile && snap === "half" ? `${HALF} * (100dvh - 0.75rem)` : "0px"} + ${dragY}px)`
  );
  const scrim = $derived(closing ? 0 : 0.45 * (1 - Math.min(Math.max(dragY, 0) / 500, 1)));
</script>

{#if open}
  <div class="bs-backdrop animate-fade-in" style="background: rgba(23, 21, 29, {scrim});" onclick={close} role="presentation">
    <div
      bind:this={dialogEl}
      class="bs"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-labelledby={labelledby}
      tabindex="-1"
      data-lenis-prevent
      style="transform: translateY({translate}); transition: {dragging ? 'none' : `transform ${closing ? '0.22s ease-in' : '0.34s cubic-bezier(0.16, 1, 0.3, 1)'}`};"
      onclick={(e) => e.stopPropagation()}
      onkeydown={onKeydown}
    >
      <!-- Poignée : se tire dans les deux sens (téléphone). Le × reste pour la souris et le clavier. -->
      <div
        class="bs-grab"
        aria-hidden="true"
        onpointerdown={grabStart}
        onpointermove={grabMove}
        onpointerup={grabEnd}
        onpointercancel={grabEnd}
      >
        <span></span>
      </div>

      {#if showClose}
        <button type="button" class="bs-close pill-icon" aria-label="Fermer" title="Fermer" onclick={close}>
          <Papicon icon="Cross" size={16} />
        </button>
      {/if}

      {#if header}
        <div class="bs-header">{@render header({ close })}</div>
      {/if}

      <div class="bs-scroll" bind:this={scroller} onscroll={onScroll}>
        {@render children({ close })}
      </div>
    </div>
  </div>
{/if}

<style>
  .bs-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .bs {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: calc(100dvh - 0.75rem);
    overflow: hidden;
    background: var(--bg);
    border-radius: 1.5rem 1.5rem 0 0;
    will-change: transform;
    animation: bsUp 0.38s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .bs-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .bs-grab {
    position: absolute;
    z-index: 10;
    top: 0;
    left: 50%;
    translate: -50% 0;
    display: flex;
    justify-content: center;
    width: 9rem;
    height: 2.75rem;
    padding-top: 0.6rem;
    touch-action: none;
    cursor: grab;
  }
  .bs-grab span {
    display: block;
    width: 2.75rem;
    height: 0.375rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: 0 0 0 1px rgba(23, 21, 29, 0.12), 0 1px 4px rgba(23, 21, 29, 0.35);
  }
  .bs-close {
    position: absolute;
    z-index: 10;
    top: max(1rem, env(safe-area-inset-top));
    right: 1rem;
    width: 2.75rem;
    height: 2.75rem;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: 0 4px 12px rgba(23, 21, 29, 0.15);
  }
  .bs-header {
    flex: none;
  }
  @keyframes bsUp {
    from {
      transform: translateY(100%);
    }
  }
  @media (min-width: 768px) {
    .bs-backdrop {
      align-items: center;
      padding: 1.5rem;
    }
    .bs {
      height: 94vh;
      max-width: 72rem;
      border-radius: 1.5rem;
      border: 1px solid var(--border);
      animation: none;
    }
    .bs-grab {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bs {
      animation: none;
    }
  }
</style>
