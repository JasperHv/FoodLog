import { CustomFoodForm } from "@components/food/CustomFoodForm"
import { StatusScreen } from "@components/food/StatusScreen"
import { Button } from "@components/ui/buttons/Button"
import { useSession } from "@lib/auth/SessionProvider"
import { canEditCustomFood } from "@lib/food/custom-food/can-edit-custom-food"
import { findDuplicate } from "@lib/food/custom-food/find-duplicate"
import { foodToFormValues } from "@lib/food/custom-food/food-to-form-values"
import {
  parseCustomFoodForm,
  type CustomFoodFormValues,
  type CustomFoodRow,
  type FieldKey,
  type FormErrors,
} from "@lib/food/custom-food/parse-custom-food-form"
import { useCustomFoods } from "@lib/hooks/use-custom-foods"
import { useIsMounted } from "@lib/hooks/use-is-mounted"
import { useUpdateCustomFood } from "@lib/hooks/use-update-custom-food"
import { getFoodById, type Food } from "@lib/supabase/api"
import { useTheme } from "@lib/theme"
import { useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, Alert, Text } from "react-native"

type Props = {
  /** The custom food to edit (a UUID; the screen checks that). */
  foodId: string
  /** Whether the user may see numbers (required, no default). */
  showMacros: boolean
  isCoach: boolean
  /** True while the profile loads: permission is not known yet. */
  isProfileLoading: boolean
}

type State =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error" }
  | { status: "ready"; food: Food }

/**
 * Loads a custom food and lets the user change it. Only the creator or a coach
 * may; the database makes the final call. Without `showMacros` the nutrition
 * fields are hidden and the stored numbers are left untouched.
 * @param props.foodId The food to edit.
 * @param props.showMacros Whether the user may see numbers.
 * @param props.isCoach Whether the user coaches anyone.
 * @param props.isProfileLoading Waits for the profile before judging permission.
 */
export function EditCustomFood({
  foodId,
  showMacros,
  isCoach,
  isProfileLoading,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { session } = useSession()
  const [state, setState] = useState<State>({ status: "loading" })
  // Bumped by the retry button to run the effect again.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    getFoodById(foodId)
      .then((food) => {
        if (cancelled) return
        setState(food ? { status: "ready", food } : { status: "notFound" })
      })
      .catch(() => {
        if (cancelled) return
        setState({ status: "error" })
      })

    return () => {
      cancelled = true
    }
  }, [foodId, reloadKey])

  const retry = () => {
    setState({ status: "loading" })
    setReloadKey((key) => key + 1)
  }

  const message = (text: string) => (
    <Text style={{ color: theme.colors.textPrimary }}>{text}</Text>
  )

  if (state.status === "notFound") {
    return <StatusScreen>{message(t("diary.details.notFound"))}</StatusScreen>
  }

  if (state.status === "error") {
    return (
      <StatusScreen>
        {message(t("diary.details.error"))}
        <Button onPress={retry}>{t("common.retry")}</Button>
      </StatusScreen>
    )
  }

  if (state.status === "loading" || isProfileLoading) {
    return (
      <StatusScreen>
        <ActivityIndicator />
      </StatusScreen>
    )
  }

  const allowed = canEditCustomFood({
    food: state.food,
    userId: session?.user.id,
    isCoach,
  })
  if (!allowed) {
    return <StatusScreen>{message(t("customFood.notAllowed"))}</StatusScreen>
  }

  return <EditForm food={state.food} showMacros={showMacros} />
}

/** The form for a loaded food: the initial values come from it. */
function EditForm({ food, showMacros }: { food: Food; showMacros: boolean }) {
  const { t } = useTranslation()
  const { back, canGoBack, replace } = useRouter()
  const { foods: customFoods, isLoading: isLoadingFoods } = useCustomFoods()
  const { updateFood, isSaving, updateError } = useUpdateCustomFood()
  const isMounted = useIsMounted()

  const [values, setValues] = useState<CustomFoodFormValues>(() =>
    foodToFormValues(food),
  )
  const [errors, setErrors] = useState<FormErrors>({})

  const handleChange = (next: CustomFoodFormValues, edited?: FieldKey) => {
    setValues(next)
    if (edited && errors[edited]) {
      setErrors(({ [edited]: _gone, ...rest }) => rest)
    }
  }

  const saveAndClose = async (row: CustomFoodRow) => {
    if (!(await updateFood(food.id, row))) return
    // Closed meanwhile: the change is saved, but back() would close another screen.
    if (!isMounted.current) return
    // Back to the details screen, which reloads the food. Opened directly (deep
    // link) there is nothing to go back to.
    if (canGoBack()) back()
    else
      replace({
        pathname: "/(app)/diary/food-details",
        params: { foodId: food.id },
      })
  }

  const handleSubmit = () => {
    const result = parseCustomFoodForm(values, {
      showMacros,
      existingNutrients: (food.nutrients ?? {}) as Record<string, unknown>,
    })
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})

    const duplicate = findDuplicate(customFoods, result.row, food.id)
    if (!duplicate) {
      void saveAndClose(result.row)
      return
    }
    Alert.alert(
      t("customFood.duplicate.title", { name: duplicate.name }),
      t("customFood.duplicate.messageEdit"),
      [
        {
          text: t("customFood.duplicate.saveAnyway"),
          onPress: () => void saveAndClose(result.row),
        },
        { text: t("customFood.cancel"), style: "cancel" },
      ],
    )
  }

  return (
    <CustomFoodForm
      errors={errors}
      hasSaveError={updateError !== null}
      isEditing
      // Also busy until the existing foods are in, for the duplicate warning.
      isSaving={isSaving || isLoadingFoods}
      onChange={handleChange}
      onSubmit={handleSubmit}
      showMacros={showMacros}
      values={values}
    />
  )
}
