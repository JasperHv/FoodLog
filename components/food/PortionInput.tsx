import { TextInput } from "@components/ui/text-input/TextInput"
import { Host, Picker } from "@expo/ui"
import {
  DEFAULT_AMOUNT,
  getFoodUnit,
  getUnitOptions,
  type FoodPortion,
  type PortionUnit,
} from "@lib/food/portion/portion"
import { useTheme } from "@lib/theme"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

type Props = {
  /** The food's unit and serving info: decides which units the dropdown offers. */
  food: FoodPortion
  /** What the user typed, as text (parsing is up to the parent). */
  amount: string
  unit: PortionUnit
  onAmountChange: (amount: string) => void
  onUnitChange: (unit: PortionUnit) => void
}

/**
 * The amount field and its unit dropdown. The dropdown offers the food's own
 * unit (g or ml), plus "serving" only when the food has a serving size.
 * @param props.food The food's unit and serving info.
 * @param props.amount The text in the field.
 * @param props.unit The picked unit.
 * @param props.onAmountChange Called with the new text on every edit.
 * @param props.onUnitChange Called with the newly picked unit.
 */
export function PortionInput({
  food,
  amount,
  unit,
  onAmountChange,
  onUnitChange,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()

  const foodUnit = t(`diary.details.amountUnit.${getFoodUnit(food)}`) // "g" or "ml"

  const unitOptions = getUnitOptions(food).map((value) => ({
    value,
    label: t(`diary.details.amountUnit.${value}`, {
      amount: food.serving_amount,
      unit: foodUnit,
    }),
  }))

  return (
    <View style={styles.row}>
      <View style={styles.amount}>
        <TextInput
          keyboardType="numeric"
          label={t("diary.details.amount")}
          onChangeText={onAmountChange}
          placeholder={String(DEFAULT_AMOUNT)}
          style={styles.amountField}
          value={amount}
        />
      </View>
      <View
        style={[
          styles.unit,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Host
          matchContents={{ vertical: true }}
          seedColor={theme.colors.textPrimary}
          style={styles.picker}
        >
          <Picker
            accessibilityLabel={t("diary.details.unit")}
            selectedValue={unit}
            onValueChange={onUnitChange}
          >
            {unitOptions.map((o) => (
              <Picker.Item key={o.value} label={o.label} value={o.value} />
            ))}
          </Picker>
        </Host>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { alignItems: "flex-end", flexDirection: "row", gap: 12 },
  amount: { width: 110 },
  amountField: { fontWeight: "700", textAlign: "center" },
  unit: {
    borderRadius: 12,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 8,
  },
  picker: { width: "100%" },
})
