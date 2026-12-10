<script lang="ts">
  import { onMount } from "svelte";
  import Papicon from "./Papicon.svelte";

  // Visionneuse plein écran, façon Discord : l'image s'ouvre entière, un peu dézoomée, et c'est à
  // nous de zoomer (pincer, molette, double tap / double clic, boutons + −). Glisser vers le bas
  // la ferme ; glisser vers la gauche ou la droite (ou ‹ › et les flèches) change d'image.
  // Un tap hors de l'image, Échap ou × la referme.
  let { images, index = $bindable(0), onClose }: { images: { src: string; alt: string }[]; index?: number; onClose: () => void } = $props();
  const current = $derived(images[index]);

  const MIN = 1;
  const MAX = 6;
  let stage: HTMLDivElement | undefined = $state();
  let img: HTMLImageElement | undefined = $state();
  let s = $state(1);
  let x = $state(0);
  let y = $state(0);
  let dismissY = $state(0);
  let dismissing = $state(false);
  let moving = $state(false);
  let dragX = $state(0);
  let fade = $state(1);
  let instant = $state(false);
  let navigating = false;
  let axis: "x" | "y" | null = null;
  let vx = 0; // px/ms, positif vers la droite

  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDist = 0;
  let travelled = 0;
  let lastTap = { t: 0, x: 0, y: 0 };
  let lastT = 0;
  let velocity = 0; // px/ms, positif vers le bas

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function closeWithSlide() {
    if (dismissing) return;
    if (reduced()) return onClose();
    dismissing = true;
    dismissY = window.innerHeight;
    setTimeout(onClose, 200);
  }

  // Garde l'image dans l'écran : on ne peut pas la perdre hors champ.
  function clamp() {
    if (!stage || !img) return;
    const mx = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
    x = Math.min(mx, Math.max(-mx, x));
    y = Math.min(my, Math.max(-my, y));
  }

  // Zoome vers un point de l'écran (le point reste sous le doigt / le curseur).
  function zoomAt(next: number, cx: number, cy: number) {
    if (!stage) return;
    dismissY = 0;
    next = Math.min(MAX, Math.max(MIN, next));
    const r = stage.getBoundingClientRect();
    const px = cx - (r.left + r.width / 2);
    const py = cy - (r.top + r.height / 2);
    x = px - (px - x) * (next / s);
    y = py - (py - y) * (next / s);
    s = next;
    clamp();
  }

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // Image suivante (+1) ou précédente (−1) : l'actuelle sort sur le côté, la nouvelle arrive de l'autre.
  async function go(dir: 1 | -1) {
    const n = index + dir;
    if (n < 0 || n >= images.length || navigating) {
      dragX = 0;
      return;
    }
    if (reduced()) {
      index = n;
      reset();
      return;
    }
    navigating = true;
    dragX = -dir * window.innerWidth * 0.5;
    fade = 0;
    await sleep(160);
    instant = true;
    index = n;
    reset();
    dragX = dir * window.innerWidth * 0.3;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    instant = false;
    dragX = 0;
    fade = 1;
    await sleep(260);
    navigating = false;
  }

  function reset() {
    s = 1;
    x = y = dismissY = 0;
    if (!navigating) dragX = 0;
  }

  function zoomStep(factor: number) {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    zoomAt(s * factor, r.left + r.width / 2, r.top + r.height / 2);
  }

  function down(e: PointerEvent) {
    if (dismissing || (e.target as HTMLElement).closest("button")) return;
    stage?.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travelled = 0;
    axis = null;
    vx = 0;
    lastT = e.timeStamp;
    velocity = 0;
    moving = true;
    if (pointers.size === 2) {
      dismissY = 0;
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  function move(e: PointerEvent) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    travelled += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) zoomAt(s * (d / pinchDist), (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinchDist = d;
    } else {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (s > MIN) {
        x += dx;
        y += dy;
        clamp();
      } else {
        // Image au repos : le premier mouvement choisit l'axe. Horizontal = changer d'image,
        // vertical = fermer vers le bas (comme les feuilles BottomSheet).
        if (!axis && travelled > 8) axis = images.length > 1 && Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        const dt = Math.max(1, e.timeStamp - lastT);
        if (axis === "x") {
          dragX += dx;
          vx = dx / dt;
        } else if (axis === "y") {
          dismissY = Math.max(-40, dismissY + dy);
          velocity = dy / dt;
        }
        lastT = e.timeStamp;
      }
    }
  }

  function up(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return;
    pinchDist = 0;
    if (pointers.size === 0) moving = false;
    if (travelled > 8) {
      if (s <= MIN && axis === "x") {
        if (Math.abs(dragX) > 80 || Math.abs(vx) > 0.5) go(dragX < 0 ? 1 : -1);
        else dragX = 0;
      } else if (s <= MIN && dismissY !== 0) {
        if (velocity > 0.6 || dismissY > 120) closeWithSlide();
        else dismissY = 0;
      }
      return; // un glissement, pas un tap
    }
    dismissY = 0;

    const now = e.timeStamp;
    if (now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
      s > MIN ? reset() : zoomAt(2.5, e.clientX, e.clientY);
      lastTap.t = 0;
    } else {
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      // Tap dans le noir autour de l'image, image au repos : on ferme.
      if (e.target === stage && s === MIN) setTimeout(() => lastTap.t === now && onClose(), 300);
    }
  }

  function wheel(e: WheelEvent) {
    e.preventDefault();
    zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }

  function key(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "+" || e.key === "=") zoomStep(1.4);
    else if (e.key === "-") zoomStep(1 / 1.4);
    else if (e.key === "0") reset();
  }

  // Molette non passive : sinon le navigateur fait défiler la page derrière.
  onMount(() => {
    stage?.addEventListener("wheel", wheel, { passive: false });
    stage?.focus();
    return () => stage?.removeEventListener("wheel", wheel);
  });
  const scrim = $derived(dismissing ? 0 : 0.94 * (1 - Math.min(Math.max(dismissY, 0) / 400, 0.7)));
  const dismissScale = $derived(1 - Math.min(Math.max(dismissY, 0) / 1400, 0.15));
</script>

<div
  bind:this={stage}
  class="viewer"
  role="dialog"
  aria-modal="true"
  aria-label={current.alt ? `Image agrandie : ${current.alt}` : "Image agrandie"}
  tabindex="-1"
  data-lenis-prevent
  data-no-blobity
  style="background: rgba(12, 11, 16, {scrim}); transition: {moving ? 'none' : 'background-color 0.22s ease'};"
  onkeydown={key}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  ondblclick={(e) => e.stopPropagation()}
>
  <img
    bind:this={img}
    src={current.src}
    alt={current.alt}
    draggable="false"
    style="transform: translate({x + dragX}px, {y + dismissY}px) scale({s * dismissScale}); opacity: {fade}; transition: {moving || instant ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.16s ease'}; cursor: {s > MIN ? 'grab' : 'zoom-in'};"
  />

  {#if images.length > 1}
    <button type="button" class="viewer-btn viewer-nav" style="left: 1rem;" aria-label="Image précédente" disabled={index === 0} onclick={() => go(-1)}>‹</button>
    <button type="button" class="viewer-btn viewer-nav" style="right: 1rem;" aria-label="Image suivante" disabled={index === images.length - 1} onclick={() => go(1)}>›</button>
    <p class="viewer-count" aria-live="polite">{index + 1} / {images.length}</p>
  {/if}

  <div class="viewer-bar">
    <button type="button" class="viewer-btn" aria-label="Dézoomer" disabled={s <= MIN} onclick={() => zoomStep(1 / 1.4)}>−</button>
    <button type="button" class="viewer-btn" aria-label="Zoomer" disabled={s >= MAX} onclick={() => zoomStep(1.4)}>+</button>
    <button type="button" class="viewer-btn viewer-close" aria-label="Fermer l'image" onclick={onClose}>
      <Papicon icon="Cross" size={16} />
    </button>
  </div>
</div>

<style>
  .viewer {
    position: fixed;
    inset: 0;
    z-index: 10001;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: rgba(12, 11, 16, 0.94);
    touch-action: none;
    user-select: none;
    outline: none;
    padding: 4.5rem 1rem 3rem;
  }
  /* Le blob de Blobity cache la souris système : ici on rend la vraie. */
  :global(html.custom-cursor-on) .viewer,
  :global(html.custom-cursor-on) .viewer * {
    cursor: default;
  }
  :global(html.custom-cursor-on) .viewer button:not(:disabled) {
    cursor: pointer;
  }
  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 0.5rem;
    will-change: transform;
  }
  .viewer-bar {
    position: absolute;
    top: max(1rem, env(safe-area-inset-top));
    right: 1rem;
    display: flex;
    gap: 0.5rem;
  }
  .viewer-btn {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 999px;
    background: rgba(40, 38, 48, 0.78);
    color: #fff;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.22);
    font-size: 1.4rem;
    line-height: 1;
    backdrop-filter: blur(8px);
    transition: background-color 0.15s ease, opacity 0.15s ease;
  }
  .viewer-btn:disabled {
    opacity: 0.35;
  }
  .viewer-nav {
    position: absolute;
    top: 50%;
    translate: 0 -50%;
    font-size: 1.9rem;
    padding-bottom: 0.2rem;
  }
  .viewer-count {
    position: absolute;
    bottom: max(0.9rem, env(safe-area-inset-bottom));
    left: 50%;
    translate: -50% 0;
    color: rgba(255, 255, 255, 0.85);
    font-size: 0.85rem;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
  }
  .viewer-close {
    background: #fff;
    color: #17151d;
  }
  @media (hover: hover) {
    .viewer-btn:not(:disabled):hover {
      background: rgba(70, 67, 82, 0.9);
    }
    .viewer-close:not(:disabled):hover {
      background: #fff;
    }
  }
</style>
