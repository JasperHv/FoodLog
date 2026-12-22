import type { Theme } from "@config/theme"
import { useThemedStyles } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text } from "react-native"

/**
 * A small "Needs nutrition" label for a custom food that has no calories yet.
 * Only render it for someone who may see numbers.
 */
export function NeedsNutritionBadge() {
  const { t } = useTranslation()
  const styles = useThemedStyles(makeStyles)

  return <Text style={styles.badge}>{t("customFood.needsNutrition")}</Text>
}

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    badge: {
      alignSelf: "flex-start",
      borderColor: theme.colors.border,
      borderRadius: 6,
      borderWidth: 1,
      color: theme.colors.textSecondary,
      fontSize: 11,
      marginTop: 2,
      overflow: "hidden",
      paddingHorizontal: 6,
      paddingVertical: 1,
    },
  })
