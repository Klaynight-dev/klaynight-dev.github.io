/**
 * Domain color system — see DESIGN.md "Palette domaines (ajout)".
 * Each hue maps to a real content category (project category or skill
 * group), never applied decoratively. `bg`/`text` pairs are pre-tinted so
 * every combination clears AA contrast (4.5:1+) without runtime computation.
 * `bg`/`text` are CSS variables (light + dark values in app.css); `hue` is theme-independent.
 */
export type Domain = "webdev" | "design" | "apps" | "backend" | "cloud" | "ai";

export const domainColors: Record<Domain, { hue: string; bg: string; text: string }> = {
  webdev: { hue: "#B570E5", bg: "var(--dom-webdev-bg)", text: "var(--dom-webdev-text)" },
  design: { hue: "#AFDB8F", bg: "var(--dom-design-bg)", text: "var(--dom-design-text)" },
  apps: { hue: "#C4BE8E", bg: "var(--dom-apps-bg)", text: "var(--dom-apps-text)" },
  backend: { hue: "#0D837E", bg: "var(--dom-backend-bg)", text: "var(--dom-backend-text)" },
  cloud: { hue: "#A6D1EA", bg: "var(--dom-cloud-bg)", text: "var(--dom-cloud-text)" },
  ai: { hue: "#F0936B", bg: "var(--dom-ai-bg)", text: "var(--dom-ai-text)" }
};

export const projectCategoryDomain: Record<"Web Development" | "Web Design" | "Applications" | "IA", Domain> = {
  "Web Development": "webdev",
  "Web Design": "design",
  "Applications": "apps",
  "IA": "ai"
};
