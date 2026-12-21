import type { Theme } from "@config/theme"
import { useTheme, useThemedStyles } from "@lib/theme"
import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text } from "react-native"

type Props = {
  /** What the row says, for example `Create "pasteli"`. */
  label: string
  onPress: () => void
}

/**
 * The always-visible row under the search field that starts making a custom
 * food, for what Open Food Facts does not have.
 * @param props.label The text of the row.
 * @param props.onPress Called when the row is pressed.
 */
export function CreateCustomFoodRow({ label, onPress }: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  const styles = useThemedStyles(makeStyles)

  return (
    <Pressable
      accessibilityHint={t("customFood.createHint")}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <SymbolView
        name="plus.circle"
        size={20}
        tintColor={theme.colors.textPrimary}
      />
      <Text numberOfLines={1} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  )
}

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: 12,
      borderWidth: 1,
      flexDirection: "row",
      gap: 8,
      marginBottom: 12,
      marginHorizontal: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    pressed: { opacity: theme.states.pressed },
    label: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: 15,
      fontWeight: "600",
    },
  })
