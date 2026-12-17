import { Host, Picker } from "@expo/ui"
import { MEAL_SLOTS, type MealSlot } from "@lib/food/meal-slots/meal-slots"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, Text, View } from "react-native"

type Props = {
  value: MealSlot
  onChange: (slot: MealSlot) => void
}

/**
 * The "Eaten for" dropdown with all meal slots, in day order.
 * @param props.value The picked meal slot.
 * @param props.onChange Called with the newly picked slot.
 */
export function MealSlotInput({ value, onChange }: Props) {
  const { t } = useTranslation()
  const theme = useTheme()

  const options = MEAL_SLOTS.map((slot) => ({
    label: t(`diary.mealSlots.${slot}`),
    value: slot,
  }))

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {t("diary.details.eatenFor")}
      </Text>
      <Host
        matchContents={{ vertical: true }}
        seedColor={theme.colors.textPrimary}
        style={styles.picker}
      >
        <Picker
          accessibilityLabel={t("diary.details.eatenFor")}
          selectedValue={value}
          onValueChange={onChange}
        >
          {options.map((o) => (
            <Picker.Item key={o.value} label={o.label} value={o.value} />
          ))}
        </Picker>
      </Host>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  label: { fontSize: 12 },
  picker: { marginLeft: -8, width: "100%" },
})
