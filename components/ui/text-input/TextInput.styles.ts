import { Theme } from "@config/theme"
import { StyleSheet } from "react-native"

export const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      gap: 6,
    },
    label: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: "500",
    },
    field: {
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      fontSize: 16,
      minHeight: 48,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    message: {
      fontSize: 13,
    },
  })
