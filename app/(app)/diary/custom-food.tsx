import { CustomFoodForm } from "@components/food/CustomFoodForm"
import { useSession } from "@lib/auth/SessionProvider"
import { findDuplicate } from "@lib/food/custom-food/find-duplicate"
import {
  EMPTY_FORM_VALUES,
  parseCustomFoodForm,
  type CustomFoodFormValues,
  type CustomFoodRow,
  type FieldKey,
  type FormErrors,
} from "@lib/food/custom-food/parse-custom-food-form"
import {
  parseDateParam,
  parseMealSlotParam,
} from "@lib/diary/route-params/route-params"
import { useCustomFoods } from "@lib/hooks/use-custom-foods"
import { useSaveCustomFood } from "@lib/hooks/use-save-custom-food"
import { useProfile } from "@lib/profile/ProfileProvider"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert } from "react-native"

/**
 * Creates a custom food and goes straight to its details screen, so it can be
 * added to the diary with the day and meal the user came from.
 */
export default function CustomFoodScreen() {
  const { t } = useTranslation()
  const { replace } = useRouter()
  const params = useLocalSearchParams<{
    name?: string
    date?: string
    mealSlot?: string
  }>()
  // A URL can carry anything, so the day and the meal are checked.
  const date = parseDateParam(params.date)
  const mealSlot = parseMealSlotParam(params.mealSlot)

  // False until the profile has loaded, so nutrition fields never flash for
  // someone who may not see numbers.
  const { showMacros } = useProfile()
  const { session } = useSession()
  const { foods: customFoods } = useCustomFoods()
  const { saveCustomFood, isSaving, saveError } = useSaveCustomFood()

  const [values, setValues] = useState<CustomFoodFormValues>(() => ({
    ...EMPTY_FORM_VALUES,
    // The text typed in the search box.
    name: typeof params.name === "string" ? params.name.trim() : "",
  }))
  const [errors, setErrors] = useState<FormErrors>({})

  const handleChange = (next: CustomFoodFormValues, edited?: FieldKey) => {
    setValues(next)
    // An error goes away as soon as its field is edited.
    if (edited && errors[edited]) {
      setErrors(({ [edited]: _gone, ...rest }) => rest)
    }
  }

  /** Replaces the form with the food's details, so Back goes to the search. */
  const openFoodDetails = (foodId: string) =>
    replace({
      pathname: "/(app)/diary/food-details",
      params: {
        foodId,
        ...(date && { date }),
        ...(mealSlot && { mealSlot }),
      },
    })

  const createFoodAndOpenDetails = async (row: CustomFoodRow) => {
    const food = await saveCustomFood(row)
    if (food) openFoodDetails(food.id)
  }

  const handleSubmit = () => {
    if (!session) return
    const result = parseCustomFoodForm(values, { showMacros })
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})

    // A warning, not a block: two foods may share a name (a different recipe).
    const duplicate = findDuplicate(customFoods, result.row)
    if (!duplicate) {
      void createFoodAndOpenDetails(result.row)
      return
    }
    Alert.alert(
      t("customFood.duplicate.title", { name: duplicate.name }),
      t("customFood.duplicate.message"),
      [
        {
          text: t("customFood.duplicate.useExisting"),
          onPress: () => openFoodDetails(duplicate.id),
        },
        {
          text: t("customFood.duplicate.createAnyway"),
          onPress: () => void createFoodAndOpenDetails(result.row),
        },
        { text: t("customFood.cancel"), style: "cancel" },
      ],
    )
  }

  return (
    <CustomFoodForm
      errors={errors}
      hasSaveError={saveError !== null}
      isSaving={isSaving}
      onChange={handleChange}
      onSubmit={handleSubmit}
      showMacros={showMacros}
      values={values}
    />
  )
}
