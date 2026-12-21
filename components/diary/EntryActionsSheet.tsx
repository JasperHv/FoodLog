import { BottomSheet } from "@components/ui/bottom-sheet/BottomSheet"
import { CheckMarkIcon } from "@components/ui/icons/CheckMarkIcon"
import { StrikeCheckMarkIcon } from "@components/ui/icons/StrikeCheckMarkIcon"
import type { DayEntry } from "@lib/supabase/api/types"
import { useTheme } from "@lib/theme"
import { SymbolView } from "expo-symbols"
import { ReactNode, useState } from "react"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, Text, View } from "react-native"

type Props = {
  /** The entry to act on; null keeps the sheet closed. */
  entry: DayEntry | null
  /** False hides the eaten/planned action (future days are always planned). */
  canToggle: boolean
  /** True while a save is running for this entry; both actions are disabled (and while the sheet closes). */
  pending: boolean
  onEdit: (entry: DayEntry) => void
  onToggle: (entry: DayEntry) => void
  onDelete: (entry: DayEntry) => void
  onClose: () => void
}

/**
 * What can be done with one diary entry, as a small row of icon actions: switch it
 * edit it (amount and meal), switch it between eaten and planned, or delete it. An eaten entry offers "Planned" with a
 * struck-through checkmark, a planned one offers "Eaten" with a checkmark. Both
 * close the sheet at once; the diary updates optimistically.
 * @param props.entry The entry, or null when the sheet is closed.
 * @param props.canToggle Whether the eaten/planned action is shown.
 * @param props.pending Whether a save is running for this entry.
 * @param props.onEdit Called when the edit action is pressed.
 * @param props.onToggle Called when the eaten/planned action is pressed.
 * @param props.onDelete Called when the delete action is pressed.
 * @param props.onClose Called when the user asks to close the sheet.
 */
export function EntryActionsSheet({
  entry,
  canToggle,
  pending,
  onEdit,
  onToggle,
  onDelete,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const theme = useTheme()

  // Keeps showing the last entry while the sheet slides out, after `entry` is null.
  const [shown, setShown] = useState(entry)
  if (entry && entry !== shown) setShown(entry)

  const current = entry ?? shown
  // While the sheet slides out `entry` is null but the buttons are still on screen.
  const disabled = pending || entry === null
  const eaten = current?.status === "eaten"
  const ink = theme.colors.textPrimary

  return (
    <BottomSheet
      accessibilityLabel={current?.food_name ?? undefined}
      onClose={onClose}
      visible={entry !== null}
    >
      {current ? (
        <View style={styles.actions}>
          <Action
            disabled={disabled}
            icon={<SymbolView name="pencil" size={22} tintColor={ink} />}
            label={t("diary.entry.edit")}
            onPress={() => {
              onClose()
              onEdit(current)
            }}
          />
          {canToggle ? (
            <Action
              disabled={disabled}
              icon={
                eaten ? (
                  <StrikeCheckMarkIcon
                    gapColor={theme.colors.surface}
                    tintColor={ink}
                  />
                ) : (
                  <CheckMarkIcon tintColor={ink} />
                )
              }
              label={eaten ? t("diary.entry.planned") : t("diary.entry.eaten")}
              onPress={() => {
                onClose()
                onToggle(current)
              }}
            />
          ) : null}
          <Action
            danger
            disabled={disabled}
            icon={
              <SymbolView
                name="trash"
                size={22}
                tintColor={theme.colors.danger}
              />
            }
            label={t("diary.entry.delete")}
            onPress={() => {
              onClose()
              onDelete(current)
            }}
          />
        </View>
      ) : null}
    </BottomSheet>
  )
}

type ActionProps = {
  icon: ReactNode
  label: string
  disabled: boolean
  danger?: boolean
  onPress: () => void
}

function Action({ icon, label, disabled, onPress, danger }: ActionProps) {
  const theme = useTheme()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          opacity: disabled
            ? theme.states.disabled
            : pressed
              ? theme.states.pressed
              : 1,
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.label,
          { color: danger ? theme.colors.danger : theme.colors.textPrimary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row" },
  action: {
    alignItems: "center",
    flex: 1,
    gap: 4,
    paddingVertical: 8,
  },
  label: { fontSize: 12, fontWeight: "600" },
})
