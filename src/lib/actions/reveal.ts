// Scroll-reveal action: adds "is-visible" once an element enters the viewport.
// Same reduced-motion guard as SmoothScroll.svelte and CustomCursor.svelte —
// content must never depend on this to become visible.
// Vitesse de défilement (px/ms), partagée par tous les éléments : plus on défile vite,
// plus l'apparition est courte et sans délai, pour ne jamais laisser un vide derrière soi.
let speed = 0;
let lastY = scrollY;
let lastT = performance.now();
addEventListener(
  "scroll",
  () => {
    const t = performance.now();
    speed = Math.abs(scrollY - lastY) / Math.max(1, t - lastT);
    lastY = scrollY;
    lastT = t;
  },
  { passive: true }
);
const currentSpeed = () => (performance.now() - lastT > 120 ? 0 : speed);

export function reveal(node: HTMLElement, params?: { delay?: number }) {
  node.classList.add("reveal");

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.classList.add("is-visible");
    return {};
  }

  if (params?.delay) {
    node.style.transitionDelay = `${params.delay}ms`;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const v = currentSpeed();
          if (v > 0.6) {
            node.style.transitionDelay = "0ms";
            node.style.transitionDuration = `${Math.max(90, 450 / (1 + v * 2))}ms`;
          }
          node.classList.add("is-visible");
          observer.unobserve(node);
        }
      }
    },
    { threshold: 0.05, rootMargin: "0px 0px 12% 0px" }
  );

  observer.observe(node);

  return {
    destroy() {
      observer.disconnect();
    }
  };
}
