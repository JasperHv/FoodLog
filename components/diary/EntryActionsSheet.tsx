import { BottomSheet } from "@components/ui/bottom-sheet/BottomSheet"
import { Button } from "@components/ui/buttons/Button"
import type { DayEntry } from "@lib/supabase/api/types"
import { useState } from "react"
import { useTranslation } from "react-i18next"

type Props = {
  /** The entry to act on; null keeps the sheet closed. */
  entry: DayEntry | null
  /** False hides the eaten/planned button (future days are always planned). */
  canToggle: boolean
  /** True while a save is running for this entry; both buttons are disabled. */
  pending: boolean
  onToggle: (entry: DayEntry) => void
  onDelete: (entry: DayEntry) => void
  onClose: () => void
}

/**
 * What can be done with one diary entry: switch it between eaten and planned,
 * or delete it. Both close the sheet at once; the diary updates optimistically.
 * @param props.entry The entry, or null when the sheet is closed.
 * @param props.canToggle Whether the eaten/planned button is shown.
 * @param props.pending Whether a save is running for this entry.
 * @param props.onToggle Called when the eaten/planned button is pressed.
 * @param props.onDelete Called when the delete button is pressed.
 * @param props.onClose Called when the user asks to close the sheet.
 */
export function EntryActionsSheet({
  entry,
  canToggle,
  pending,
  onToggle,
  onDelete,
  onClose,
}: Props) {
  const { t } = useTranslation()

  // Keeps showing the last entry while the sheet slides out, after `entry` is null.
  const [shown, setShown] = useState(entry)
  if (entry && entry !== shown) setShown(entry)

  const current = entry ?? shown
  const status = pending ? "disabled" : "idle"

  return (
    <BottomSheet
      onClose={onClose}
      title={current?.food_name ?? ""}
      visible={entry !== null}
    >
      {current && canToggle ? (
        <Button
          onPress={() => {
            onClose()
            onToggle(current)
          }}
          status={status}
          style={{ alignSelf: "stretch" }}
          variant="tertiary"
        >
          {current.status === "eaten"
            ? t("diary.entry.markPlanned")
            : t("diary.entry.markEaten")}
        </Button>
      ) : null}
      {current ? (
        <Button
          onPress={() => {
            onClose()
            onDelete(current)
          }}
          status={status}
          style={{ alignSelf: "stretch" }}
          variant="danger"
        >
          {t("diary.entry.delete")}
        </Button>
      ) : null}
    </BottomSheet>
  )
}
