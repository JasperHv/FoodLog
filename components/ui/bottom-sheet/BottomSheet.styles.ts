import { Theme } from "@config/theme"
import { StyleSheet } from "react-native"

export const BACKDROP_OPACITY = 0.4

export const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: { flex: 1, justifyContent: "flex-end" },
    backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "#000000" },
    sheet: {
      backgroundColor: theme.colors.surface,
      borderTopColor: theme.colors.border,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      // The page behind can be near-black in dark mode, so the rounded corners
      // need an edge to show up against.
      borderTopWidth: 1,
      paddingHorizontal: 20,
    },
    header: {
      alignItems: "center",
      flexDirection: "row",
      gap: 8,
      paddingVertical: 20,
    },
    title: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: 18,
      fontWeight: "700",
    },
    gap: { gap: 12 },
    // Without a header the content needs its own space from the sheet's top edge.
    headless: { paddingTop: 16 },
  })
