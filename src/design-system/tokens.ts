/**
 * Restaurant Ordering System — Design Tokens Architecture
 *
 * Single Source of Truth for Visual Identity, Themes, Spacing, and Accessibility.
 * Designed to avoid AI tropes (no excessive glassmorphism, no neon glows, no gradient clutter).
 * Focuses on high-contrast readability, crisp subtle borders, natural elevation, and multi-tenant customizability.
 */

export const tokens = {
  /**
   * Color System (Semantic Tokens mapped to CSS Variables)
   */
  colors: {
    // Canvas & Surfaces
    background: "var(--background)",
    surface: "var(--surface)",
    surfaceSecondary: "var(--surface-secondary)",
    surfaceHover: "var(--surface-hover)",

    // Primary Brand Identity
    primary: "var(--primary)",
    primaryHover: "var(--primary-hover)",
    primaryForeground: "var(--primary-foreground)",
    primarySubtle: "var(--primary-subtle)",

    // Secondary & Neutral Actions
    secondary: "var(--secondary)",
    secondaryHover: "var(--secondary-hover)",
    secondaryForeground: "var(--secondary-foreground)",

    // Accent Highlighting (Badges, Special Deals, Ribbons)
    accent: "var(--accent)",
    accentHover: "var(--accent-hover)",
    accentForeground: "var(--accent-foreground)",
    accentSubtle: "var(--accent-subtle)",

    // Typography & Content Hierarchy
    textPrimary: "var(--text-primary)",
    textSecondary: "var(--text-secondary)",
    textMuted: "var(--text-muted)",
    textInverse: "var(--text-inverse)",

    // Borders & Dividers
    border: "var(--border)",
    borderSubtle: "var(--border-subtle)",
    borderStrong: "var(--border-strong)",

    // Focus & Accessibility
    ring: "var(--ring)",
    ringOffset: "var(--ring-offset)",

    // Functional & Feedback Statuses
    success: "var(--success)",
    successForeground: "var(--success-foreground)",
    successSubtle: "var(--success-subtle)",

    warning: "var(--warning)",
    warningForeground: "var(--warning-foreground)",
    warningSubtle: "var(--warning-subtle)",

    danger: "var(--danger)",
    dangerForeground: "var(--danger-foreground)",
    dangerSubtle: "var(--danger-subtle)",

    info: "var(--info)",
    infoForeground: "var(--info-foreground)",
    infoSubtle: "var(--info-subtle)",
  },

  /**
   * Typography Scale & Font Families
   */
  typography: {
    fonts: {
      arabic: "var(--font-cairo), system-ui, -apple-system, sans-serif",
      sans: "var(--font-cairo), var(--font-inter), system-ui, -apple-system, sans-serif",
      mono: "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    sizes: {
      display: { fontSize: "2.25rem", lineHeight: "2.75rem", letterSpacing: "-0.02em" }, // 36px
      h1: { fontSize: "1.875rem", lineHeight: "2.375rem", letterSpacing: "-0.015em" },    // 30px
      h2: { fontSize: "1.5rem", lineHeight: "2rem", letterSpacing: "-0.01em" },           // 24px
      h3: { fontSize: "1.25rem", lineHeight: "1.75rem", letterSpacing: "-0.005em" },      // 20px
      h4: { fontSize: "1.0625rem", lineHeight: "1.5rem", letterSpacing: "0em" },          // 17px
      bodyLarge: { fontSize: "1rem", lineHeight: "1.5rem" },                             // 16px
      body: { fontSize: "0.875rem", lineHeight: "1.375rem" },                             // 14px
      bodySmall: { fontSize: "0.75rem", lineHeight: "1.125rem" },                         // 12px
      caption: { fontSize: "0.6875rem", lineHeight: "0.875rem" },                        // 11px
    },
    weights: {
      regular: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
      extrabold: "800",
    },
  },

  /**
   * Spatial Layout Scale (4px / 8px Grid)
   */
  spacing: {
    0: "0rem",
    0.5: "0.125rem", // 2px
    1: "0.25rem",     // 4px
    1.5: "0.375rem", // 6px
    2: "0.5rem",      // 8px
    2.5: "0.625rem", // 10px
    3: "0.75rem",     // 12px
    3.5: "0.875rem", // 14px
    4: "1rem",        // 16px
    5: "1.25rem",     // 20px
    6: "1.5rem",      // 24px
    7: "1.75rem",     // 28px
    8: "2rem",        // 32px
    9: "2.25rem",     // 36px
    10: "2.5rem",     // 40px
    12: "3rem",       // 48px
    14: "3.5rem",     // 56px
    16: "4rem",       // 64px
    20: "5rem",       // 80px
    24: "6rem",       // 96px
  },

  /**
   * Corner Radii (Consistent tactile rounding)
   */
  radii: {
    none: "0px",
    xs: "0.25rem",   // 4px
    sm: "0.375rem",  // 6px
    md: "0.625rem",  // 10px
    lg: "0.875rem",  // 14px
    xl: "1.125rem",  // 18px
    "2xl": "1.5rem", // 24px
    full: "9999px",
  },

  /**
   * Natural Elevation Shadows (No heavy dark halos)
   */
  shadows: {
    none: "none",
    subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
    card: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)",
    cardHover: "0 4px 12px 0 rgba(0, 0, 0, 0.06), 0 1px 3px 0 rgba(0, 0, 0, 0.04)",
    elevated: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.04)",
    overlay: "0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -4px rgba(0, 0, 0, 0.03)",
    dropdown: "0 12px 24px -4px rgba(0, 0, 0, 0.08), 0 4px 8px -2px rgba(0, 0, 0, 0.04)",
  },

  /**
   * Micro-interactions & Transitions
   */
  motion: {
    transitionFast: "150ms cubic-bezier(0.16, 1, 0.3, 1)",
    transitionNormal: "220ms cubic-bezier(0.16, 1, 0.3, 1)",
    transitionSlow: "350ms cubic-bezier(0.16, 1, 0.3, 1)",
  },
} as const;

export type DesignTokens = typeof tokens;
