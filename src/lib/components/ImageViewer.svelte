<script lang="ts">
  import { onMount } from "svelte";
  import Papicon from "./Papicon.svelte";

  // Visionneuse plein écran, façon Discord.
  //  - Les images sont alignées sur une bande : l'actuelle au centre, ses voisines rognées de chaque côté.
  //    Toucher une voisine y va ; glisser à gauche ou à droite (ou ‹ › sur PC, les flèches) change d'image.
  //  - PC : image entière avec de la marge ; téléphone : elle prend tout l'écran sans être rognée.
  //  - Un clic (ou tap) sur l'image zoome vers le point cliqué, un second dézoome ; molette et
  //    pincement zooment aussi, glisser déplace l'image zoomée.
  //  - Glisser vers le bas, cliquer hors de l'image, Échap ou × la ferme.
  let { images, index = $bindable(0), onClose }: { images: { src: string; alt: string }[]; index?: number; onClose: () => void } = $props();

  const MIN = 1;
  const MAX = 6;
  let stage: HTMLDivElement | undefined = $state();
  let slideEls: HTMLElement[] = $state([]);
  let thumbEls: HTMLElement[] = $state([]);
  let stageW = $state(0);
  let layout = $state(0); // incrémenté quand une image charge ou que l'écran change : recalcule le centrage
  let loaded = $state(0);
  let ready = $state(false);
  let s = $state(1);
  let x = $state(0);
  let y = $state(0);
  let dismissY = $state(0);
  let dismissing = $state(false);
  let moving = $state(false);
  let dragX = $state(0);
  let axis: "x" | "y" | null = null;
  let vx = 0; // px/ms, positif vers la droite

  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDist = 0;
  let travelled = 0;
  let downTarget: EventTarget | null = null;
  let lastT = 0;
  let velocity = 0; // px/ms, positif vers le bas

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const curImg = () => slideEls[index]?.querySelector("img") ?? null;

  // Décalage de la bande pour centrer l'image actuelle dans l'écran.
  const tx = $derived.by(() => {
    layout;
    const el = slideEls[index];
    return el && stageW ? stageW / 2 - (el.offsetLeft + el.offsetWidth / 2) : 0;
  });

  // Même centrage pour la rangée d'aperçus : l'actuel au milieu, les autres s'éloignent en rapetissant.
  const thumbTx = $derived.by(() => {
    layout;
    const el = thumbEls[index];
    return el && stageW ? stageW / 2 - (el.offsetLeft + el.offsetWidth / 2) : 0;
  });

  function imgDone() {
    loaded++;
    layout++;
    if (loaded >= images.length) ready = true;
  }

  function closeWithSlide() {
    if (dismissing) return;
    if (reduced()) return onClose();
    dismissing = true;
    dismissY = window.innerHeight;
    setTimeout(onClose, 200);
  }

  // Garde l'image dans l'écran : on ne peut pas la perdre hors champ.
  function clamp() {
    const img = curImg();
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

  function reset() {
    s = 1;
    x = y = dismissY = 0;
  }

  function zoomStep(factor: number) {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    zoomAt(s * factor, r.left + r.width / 2, r.top + r.height / 2);
  }

  // Va à l'image n ; l'ancienne se dézoome pendant que la bande glisse.
  function goTo(n: number) {
    dragX = 0;
    if (n < 0 || n >= images.length || n === index) return;
    reset();
    index = n;
  }
  const go = (dir: 1 | -1) => goTo(index + dir);

  function down(e: PointerEvent) {
    if (dismissing || (e.target as HTMLElement).closest("button")) return;
    // Avec la capture, e.target devient le stage à la levée : on retient ce qu'on a vraiment touché.
    if (pointers.size === 0) downTarget = e.target;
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
      dragX = 0;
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
          // Pas d'image au bout : l'image résiste de plus en plus, puis revient en ressort au lâcher.
          const edge = (index === 0 && dx > 0 && dragX >= 0) || (index === images.length - 1 && dx < 0 && dragX <= 0);
          dragX += edge ? dx * (0.4 / (1 + Math.abs(dragX) / 80)) : dx;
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
        if (Math.abs(dragX) > 60 || Math.abs(vx) > 0.5) go(dragX < 0 ? 1 : -1);
        else dragX = 0;
      } else if (s <= MIN && dismissY !== 0) {
        if (velocity > 0.6 || dismissY > 120) closeWithSlide();
        else dismissY = 0;
      }
      return; // un glissement, pas un tap
    }
    dismissY = 0;

    // Un clic : sur l'image actuelle il bascule le zoom, sur une voisine il y va, dans le noir il ferme.
    const t = downTarget instanceof HTMLImageElement ? Number(downTarget.dataset.i) : -1;
    if (t === index) s > MIN ? reset() : zoomAt(2.5, e.clientX, e.clientY);
    else if (t >= 0) goTo(t);
    else closeWithSlide();
  }

  function wheel(e: WheelEvent) {
    e.preventDefault();
    zoomAt(s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }

  function key(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeWithSlide();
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
    const measure = () => {
      stageW = stage?.clientWidth ?? 0;
      layout++;
    };
    measure();
    window.addEventListener("resize", measure);
    const fallback = setTimeout(() => (ready = true), 800); // une image qui ne charge pas ne bloque pas l'affichage
    return () => {
      stage?.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", measure);
      clearTimeout(fallback);
    };
  });
  const fall = $derived(dismissing ? 0 : 1 - Math.min(Math.max(dismissY, 0) / 400, 0.7)); // 1 au repos, tend vers 0 quand on ferme
</script>

<div
  bind:this={stage}
  class="viewer"
  role="dialog"
  aria-modal="true"
  aria-label={images[index]?.alt ? `Image agrandie : ${images[index].alt}` : "Image agrandie"}
  tabindex="-1"
  data-lenis-prevent
  data-no-blobity
  style="--fall: {fall}; transition: {moving ? 'none' : 'background-color 0.22s ease'};"
  onkeydown={key}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  ondblclick={(e) => e.stopPropagation()}
>
  <div
    class="track"
    style="transform: translate({tx + dragX}px, {dismissY}px); opacity: {ready ? 1 : 0}; transition: {moving || !ready ? 'none' : 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)'};"
  >
    {#each images as im, i (im.src)}
      <div class="slide" bind:this={slideEls[i]}>
        <img
          src={im.src}
          alt={im.alt}
          data-i={i}
          draggable="false"
          onload={imgDone}
          onerror={imgDone}
          style={i === index
            ? `transform: translate(${x}px, ${y}px) scale(${s}); transition: ${moving ? "none" : "transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease"}; cursor: ${s > MIN ? "zoom-out" : "zoom-in"};`
            : "opacity: 0.55; cursor: pointer; transition: opacity 0.2s ease;"}
        />
      </div>
    {/each}
  </div>

  {#if images.length > 1}
    <button type="button" class="viewer-btn viewer-nav" style="left: 1rem;" aria-label="Image précédente" disabled={index === 0} onclick={() => go(-1)}>‹</button>
    <button type="button" class="viewer-btn viewer-nav" style="right: 1rem;" aria-label="Image suivante" disabled={index === images.length - 1} onclick={() => go(1)}>›</button>
    <p class="viewer-count" aria-live="polite">{index + 1} / {images.length}</p>
    <!-- Aperçus de toutes les images dans le vide sous l'image : l'actuel au centre, les autres rapetissent
         en s'éloignant et se fondent sur les bords (il y en a d'autres), un tap y va. -->
    <div class="thumbs">
      <div class="thumbs-row" style="transform: translateX({thumbTx}px); transition: {ready ? 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)' : 'none'};">
        {#each images as im, i (im.src)}
          <button
            type="button"
            class="thumb"
            class:current={i === index}
            style="--d: {Math.abs(i - index)};"
            bind:this={thumbEls[i]}
            aria-label="Image {i + 1} sur {images.length}"
            aria-current={i === index}
            onclick={() => goTo(i)}
          >
            <img src={im.src} alt="" draggable="false" />
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <div class="viewer-bar">
    <button type="button" class="viewer-btn" aria-label={s > MIN ? "Dézoomer" : "Zoomer"} title={s > MIN ? "Dézoomer" : "Zoomer"} onclick={() => (s > MIN ? reset() : zoomStep(2.5))}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4M8 11h6" />{#if s <= MIN}<path d="M11 8v6" />{/if}
      </svg>
    </button>
    <button type="button" class="viewer-btn viewer-close" aria-label="Fermer l'image" onclick={closeWithSlide}>
      <Papicon icon="Cross" size={16} />
    </button>
  </div>
</div>

<style>
  .viewer {
    --pad-x: 4.5rem;
    --pad-top: 4.5rem;
    --pad-bottom: 6.25rem;
    --gap: 1.75rem;
    position: fixed;
    inset: 0;
    z-index: 10001;
    overflow: hidden;
    --base: 0.86;
    --rgb: 12 11 16;
    background: rgb(var(--rgb) / calc(var(--base) * var(--fall, 1)));
    touch-action: none;
    user-select: none;
    outline: none;
  }
  /* Téléphone : l'image prend tout l'écran, sans marge ni rognage ; pas de flèches, on glisse. */
  @media (max-width: 767px) {
    .viewer {
      /* Un liseré de marge : les images voisines dépassent un peu, signe qu'on peut glisser. */
      --pad-x: 1.5rem;
      --pad-top: calc(env(safe-area-inset-top) + 3.5rem);
      --pad-bottom: calc(env(safe-area-inset-bottom) + 6.25rem);
      --gap: 0.5rem;
      /* Fond noir plein : rien d'autre que l'image. */
      --base: 1;
      --rgb: 0 0 0;
    }
  }
  /* Le blob de Blobity cache la souris système : ici on rend la vraie. */
  :global(html.custom-cursor-on) .viewer,
  :global(html.custom-cursor-on) .viewer * {
    cursor: default;
  }
  :global(html.custom-cursor-on) .viewer button:not(:disabled) {
    cursor: pointer;
  }
  /* La bande : toutes les images côte à côte, centrées sur l'actuelle par le script. */
  .track {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: var(--gap);
    padding: var(--pad-top) 0 var(--pad-bottom);
    will-change: transform;
  }
  .slide {
    flex: none;
    display: grid;
    place-items: center;
  }
  img {
    display: block;
    max-width: calc(100vw - 2 * var(--pad-x));
    max-height: calc(100dvh - var(--pad-top) - var(--pad-bottom));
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
  /* Après .viewer-btn (display: grid) pour l'emporter : pas de flèches sur téléphone, on glisse. */
  @media (max-width: 767px), (pointer: coarse) {
    .viewer-nav {
      display: none;
    }
  }
  .viewer-count {
    position: absolute;
    top: max(1.45rem, calc(env(safe-area-inset-top) + 0.45rem));
    left: 1.25rem;
    color: rgba(255, 255, 255, 0.85);
    font-size: 0.85rem;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
  }
  .thumbs {
    position: absolute;
    left: 0;
    right: 0;
    bottom: max(1.5rem, calc(env(safe-area-inset-bottom) + 0.9rem));
    overflow: hidden;
    padding: 0.4rem 0;
    mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent);
  }
  .thumbs-row {
    display: flex;
    gap: 0.5rem;
    width: max-content;
  }
  .thumb {
    flex: none;
    width: min(4.5rem, 12vw);
    height: min(3.25rem, 8.5vw);
    border-radius: 0.5rem;
    overflow: hidden;
    opacity: calc(1 - 0.2 * min(var(--d), 3));
    transform: scale(calc(1 - 0.09 * min(var(--d), 3)));
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2);
    transition: opacity 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
  }
  .thumb.current {
    box-shadow: 0 0 0 2px #fff;
    transform: scale(1.06);
  }
  .thumb img {
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    object-fit: cover;
    border-radius: 0;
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
