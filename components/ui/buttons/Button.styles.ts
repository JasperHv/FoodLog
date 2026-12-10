import { Theme } from "@config/theme"
import { StyleSheet } from "react-native"

export type ButtonType = "contained" | "outlined" | "ghost"
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger"

type ButtonColors = {
  /** Fill behind the button. */
  background: string
  /** Outline; transparent when the button has none. */
  border: string
  /** Label and icon colour. */
  content: string
}

export const makeStyles = (_theme: Theme) =>
  StyleSheet.create({
    base: {
      alignItems: "center",
      borderRadius: 40,
      borderWidth: 1,
      flexDirection: "row",
      justifyContent: "center",
      minHeight: 48,
    },
    withLabel: {
      gap: 8,
      minWidth: 145,
      paddingHorizontal: 20,
      paddingVertical: 14,
    },
    iconOnly: {
      borderRadius: 48,
      minWidth: 48,
    },
    label: {
      fontSize: 16,
      fontWeight: "600",
    },
  })

/**
 * Which tokens a type + variant combination paints with. Every pairing of
 * fill and content colour lives here, so adding a variant is one entry, and a
 * missing one is a compile error rather than an invisible button.
 */
export const resolveColors = (
  theme: Theme,
  type: ButtonType,
  variant: ButtonVariant,
): ButtonColors => {
  const { colors } = theme

  const fill: Record<ButtonVariant, { background: string; content: string }> = {
    primary: {
      background: colors.surfaceInverted,
      content: colors.textInverted,
    },
    secondary: { background: colors.accent, content: colors.onAccent },
    tertiary: { background: colors.accentMuted, content: colors.textPrimary },
    danger: { background: colors.danger, content: colors.textInverted },
  }

  // Outlined and ghost buttons have no fill, so the variant colour moves to the
  // label and outline.
  const ink: Record<ButtonVariant, string> = {
    primary: colors.textPrimary,
    secondary: colors.accent,
    tertiary: colors.accent,
    danger: colors.danger,
  }

  if (type === "contained") {
    return {
      background: fill[variant].background,
      border: "transparent",
      content: fill[variant].content,
    }
  }

  if (type === "outlined") {
    return {
      background: colors.surface,
      border: ink[variant],
      content: ink[variant],
    }
  }

  return {
    background: "transparent",
    border: "transparent",
    content: ink[variant],
  }
}
