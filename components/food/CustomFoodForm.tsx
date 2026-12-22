import { Button } from "@components/ui/buttons/Button"
import { TextInput } from "@components/ui/text-input/TextInput"
import { Host, Picker } from "@expo/ui"
import {
  MAIN_FIELDS,
  MICRO_DEFS,
  type CustomFoodFormValues,
  type FieldKey,
  type FormErrors,
} from "@lib/food/custom-food/parse-custom-food-form"
import type { FoodUnit } from "@lib/food/portion/portion"
import { useTheme } from "@lib/theme"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

const UNITS: FoodUnit[] = ["g", "ml"]

type Props = {
  values: CustomFoodFormValues
  errors: FormErrors
  /** Whether the user may see numbers (required, no default); false hides every nutrition field. */
  showMacros: boolean
  /** Editing an existing food: the unit is locked and the button says "Save changes". */
  isEditing?: boolean
  isSaving: boolean
  /** True when the last save failed. */
  hasSaveError: boolean
  /** Called with the new values, and the field that was edited (to clear its error). */
  onChange: (values: CustomFoodFormValues, edited?: FieldKey) => void
  onSubmit: () => void
}

/**
 * The custom food form, for creating and editing. Controlled: the screen holds the values and the
 * errors, and checks them with `parseCustomFoodForm`. The name and the unit are
 * required; everything else is optional, so a name alone is enough.
 * Nutrition fields are only shown when `showMacros` is true.
 * @param props.values What the fields hold, as text.
 * @param props.errors The error per field from the last submit.
 * @param props.showMacros Whether the nutrition fields are shown (required, no default).
 * @param props.isEditing Locks the unit: diary entries store their amount in it.
 * @param props.isSaving Shows a spinner on the button and blocks a tap: while saving, or while the screen is not ready to save.
 * @param props.hasSaveError Shows the "couldn't save" message above the button.
 * @param props.onChange Called on every edit.
 * @param props.onSubmit Called when the button is pressed.
 */
export function CustomFoodForm({
  values,
  errors,
  showMacros,
  isEditing = false,
  isSaving,
  hasSaveError,
  onChange,
  onSubmit,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  const brandRef = useRef<TextInputInstance>(null)
  const [showMore, setShowMore] = useState(false)

  const errorOf = (key: FieldKey) => {
    const error = errors[key]
    return error ? t(`customFood.errors.${error}`) : undefined
  }
  const statusOf = (key: FieldKey) => (errors[key] ? "error" : "idle")

  const set = (patch: Partial<CustomFoodFormValues>, edited: FieldKey) =>
    onChange({ ...values, ...patch }, edited)

  const unitLabel = t(`diary.details.amountUnit.${values.unit}`)

  return (
    <SafeAreaView edges={["bottom"]} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          autoCapitalize="sentences"
          errorMessage={errorOf("name")}
          label={t("customFood.name")}
          onChangeText={(name) => set({ name }, "name")}
          onSubmitEditing={() => brandRef.current?.focus()}
          returnKeyType="next"
          status={statusOf("name")}
          value={values.name}
        />
        <TextInput
          autoCapitalize="words"
          errorMessage={errorOf("brand")}
          label={t("customFood.brand")}
          onChangeText={(brand) => set({ brand }, "brand")}
          ref={brandRef}
          returnKeyType="done"
          status={statusOf("brand")}
          value={values.brand}
        />

        <View style={styles.unitGroup}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
            {t("customFood.unit")}
          </Text>
          {isEditing ? (
            <Text style={[styles.locked, { color: theme.colors.textPrimary }]}>
              {unitLabel}
              {" · "}
              <Text style={{ color: theme.colors.textSecondary }}>
                {t("customFood.unitLocked")}
              </Text>
            </Text>
          ) : (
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
                  accessibilityLabel={t("customFood.unit")}
                  selectedValue={values.unit}
                  onValueChange={(unit: FoodUnit) => onChange({ ...values, unit })}
                >
                  {UNITS.map((unit) => (
                    <Picker.Item
                      key={unit}
                      label={t(`diary.details.amountUnit.${unit}`)}
                      value={unit}
                    />
                  ))}
                </Picker>
              </Host>
            </View>
          )}
        </View>

        <TextInput
          errorMessage={errorOf("servingAmount")}
          keyboardType="decimal-pad"
          label={t("customFood.servingAmount", { unit: unitLabel })}
          onChangeText={(servingAmount) =>
            set({ servingAmount }, "servingAmount")
          }
          status={statusOf("servingAmount")}
          value={values.servingAmount}
        />
        <TextInput
          errorMessage={errorOf("servingLabel")}
          helperText={t("customFood.servingLabelHelper")}
          label={t("customFood.servingLabel")}
          onChangeText={(servingLabel) =>
            set({ servingLabel }, "servingLabel")
          }
          status={statusOf("servingLabel")}
          value={values.servingLabel}
        />

        {showMacros ? (
          <View style={styles.section}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {t("customFood.nutritionTitle", { unit: values.unit })}
            </Text>
            <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
              {t("customFood.nutritionHelper")}
            </Text>
            {MAIN_FIELDS.map(({ id }) => {
              const key: FieldKey = `main.${id}`
              return (
                <TextInput
                  errorMessage={errorOf(key)}
                  key={id}
                  keyboardType="decimal-pad"
                  label={t(`customFood.main.${id}`)}
                  onChangeText={(text) =>
                    onChange(
                      { ...values, main: { ...values.main, [id]: text } },
                      key,
                    )
                  }
                  status={statusOf(key)}
                  value={values.main[id]}
                />
              )
            })}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: showMore }}
              onPress={() => setShowMore((open) => !open)}
              style={styles.toggle}
            >
              <Text
                style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}
              >
                {showMore
                  ? t("customFood.fewerNutrients")
                  : t("customFood.moreNutrients")}
              </Text>
            </Pressable>
            {showMore
              ? MICRO_DEFS.map((def) => {
                  const key: FieldKey = `micro.${def.id}`
                  return (
                    <TextInput
                      errorMessage={errorOf(key)}
                      key={def.id}
                      keyboardType="decimal-pad"
                      label={`${t(`diary.details.nutrients.${def.id}`)} (${def.unit})`}
                      onChangeText={(text) =>
                        onChange(
                          {
                            ...values,
                            micro: { ...values.micro, [def.id]: text },
                          },
                          key,
                        )
                      }
                      status={statusOf(key)}
                      value={values.micro[def.id] ?? ""}
                    />
                  )
                })
              : null}
          </View>
        ) : (
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            {t("customFood.addLaterHint")}
          </Text>
        )}
      </ScrollView>

      {hasSaveError ? (
        <Text style={[styles.error, { color: theme.colors.danger }]}>
          {t("customFood.saveError")}
        </Text>
      ) : null}
      <Button
        onPress={onSubmit}
        status={isSaving ? "loading" : "idle"}
        style={styles.button}
        variant="secondary"
      >
        {isEditing ? t("customFood.saveChanges") : t("customFood.save")}
      </Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  content: { gap: 16, paddingBottom: 16, paddingTop: 16 },
  section: { gap: 16 },
  title: { fontSize: 18, fontWeight: "700" },
  hint: { fontSize: 14 },
  label: { fontSize: 13 },
  unitGroup: { gap: 4 },
  locked: { fontSize: 16, paddingVertical: 8 },
  unit: {
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 8,
  },
  picker: { width: "100%" },
  toggle: { paddingVertical: 8 },
  toggleLabel: { fontSize: 16, fontWeight: "600" },
  error: { fontSize: 14, textAlign: "center" },
  button: { marginBottom: 8, marginTop: 8 },
})
