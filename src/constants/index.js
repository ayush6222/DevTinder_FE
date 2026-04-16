// ── App-wide constants ─────────────────────────────────────
// Single source of truth for branding + shared data.

export const APP_NAME        = "StackMate";
export const APP_TAGLINE     = "Find your dev partner";
export const APP_DESCRIPTION = "Swipe through developer profiles, match with engineers who share your stack, and build something awesome together.";
export const THEME_KEY       = "sm-theme";   // localStorage key for theme persistence
export const DEFAULT_THEME   = "dark";

// ── Skill autocomplete list ────────────────────────────────
// Shared between Signup and Profile pages.
export const SKILLS_LIST = [
  "JavaScript", "TypeScript", "React", "Node.js", "Python", "Java",
  "Go", "Rust", "C++", "MongoDB", "PostgreSQL", "Docker", "AWS",
  "GraphQL", "Redis", "Kubernetes", "Next.js", "Vue.js", "Angular",
  "Swift", "Kotlin", "Flutter", "Firebase", "Prisma", "tRPC",
];
