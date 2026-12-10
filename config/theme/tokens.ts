/**
 * Semantic color tokens — the API components should use.
 *
 * Every token names a *role* ("the label on a filled button") rather than a
 * value ("dark green"), so the same call-site works in light and dark mode.
 * Both records are typed as `ColorTokens`, so a token added to one mode fails
 * to compile until the other defines it too.
 */
export type ColorTokens = {
  /** Fill of the main accent (secondary buttons, highlights). */
  accent: string
  /** Quieter accent fill (tertiary buttons). */
  accentMuted: string
  /** Screen background. */
  background: string
  /** Hairline separators and outlines. */
  border: string
  /** Outline of the focused input. */
  borderFocus: string
  /** Destructive actions. */
  danger: string
  /** Label/icon colour on top of `accent`. */
  onAccent: string
  /** Fill of cards and outlined controls. */
  surface: string
  /** Fill of the main, high-contrast button. */
  surfaceInverted: string
  /** Label/icon colour on top of `surfaceInverted` and `danger`. */
  textInverted: string
  /** Default text. */
  textPrimary: string
  /** Labels, placeholders and helper text. */
  textSecondary: string
}

// TODO(human): choose FoodLog's brand colours for the light theme.
export const lightColors: ColorTokens = {
  accent: "#2E7D32",
  accentMuted: "#DCEBDD",
  background: "#FFFFFF",
  border: "#E2E2E2",
  borderFocus: "#111111",
  danger: "#C62828",
  onAccent: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceInverted: "#111111",
  textInverted: "#FFFFFF",
  textPrimary: "#111111",
  textSecondary: "#6B6B6B",
}

export const darkColors: ColorTokens = {
  accent: "#66BB6A",
  accentMuted: "#25382A",
  background: "#0B0B0B",
  border: "#2A2A2A",
  borderFocus: "#F5F5F5",
  danger: "#EF5350",
  onAccent: "#0B0B0B",
  surface: "#161616",
  surfaceInverted: "#F5F5F5",
  textInverted: "#111111",
  textPrimary: "#F5F5F5",
  textSecondary: "#A0A0A0",
}
