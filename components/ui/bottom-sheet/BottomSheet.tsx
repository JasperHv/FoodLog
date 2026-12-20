import { Button } from "@components/ui/buttons/Button"
import { useThemedStyles } from "@lib/theme"
import { ReactNode, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Modal, Pressable, Text, useWindowDimensions, View } from "react-native"
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { scheduleOnRN } from "react-native-worklets"
import { BACKDROP_OPACITY, makeStyles } from "./BottomSheet.styles"

const DURATION = 250

type Props = {
  /** Whether the sheet is open. The caller owns this; the sheet never closes itself. */
  visible: boolean
  /** Asked to close: backdrop tap, close button, or the Android back button. */
  onClose: () => void
  /** Shown in a header with a close button. Without it the sheet is just its content. */
  title?: string
  /** What a screen reader announces for a sheet without a title. */
  accessibilityLabel?: string
  children: ReactNode
}

/**
 * A modal sheet that slides up from the bottom, with a dimmed backdrop and, when
 * given a title, a header with a close button. Built on React Native's `Modal`, no library.
 *
 * Controlled: set `visible` to open it, and set it back to false in `onClose`.
 * The sheet stays mounted until its slide-out has finished, so closing is
 * animated.
 *
 * It cannot be dragged down; backdrop tap, the close button and the Android back
 * button close it.
 * @param props.visible Whether the sheet is open.
 * @param props.onClose Called when the user asks to close it.
 * @param props.title Shown in the header; without it there is no header.
 * @param props.accessibilityLabel Announced instead of the title when there is none.
 * @param props.children The sheet's content, below the header.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  accessibilityLabel,
  children,
}: Props) {
  const { t } = useTranslation()
  const styles = useThemedStyles(makeStyles)
  const { height } = useWindowDimensions()
  const { bottom } = useSafeAreaInsets()

  // The Modal stays mounted while the slide-out runs.
  const [mounted, setMounted] = useState(visible)
  if (visible && !mounted) setMounted(true)
  const progress = useSharedValue(0)

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, {
        duration: DURATION,
        easing: Easing.out(Easing.cubic),
      })
    } else {
      progress.value = withTiming(
        0,
        { duration: DURATION, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) scheduleOnRN(setMounted, false)
        },
      )
    }
  }, [visible, progress])

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, BACKDROP_OPACITY]),
  }))
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [height, 0]) },
    ],
  }))

  return (
    <Modal
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={mounted}
    >
      {/* The modal scope is the common parent, so the backdrop's close control stays reachable. */}
      <View accessibilityViewIsModal style={styles.root}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            accessibilityLabel={t("common.close")}
            accessibilityRole="button"
            onPress={onClose}
            style={{ flex: 1 }}
          />
        </Animated.View>
        <Animated.View
          accessibilityLabel={title ? undefined : accessibilityLabel}
          style={[
            styles.sheet,
            { paddingBottom: Math.max(bottom, 20) },
            sheetStyle,
          ]}
        >
          {title ? (
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>
                {title}
              </Text>
              <Button
                accessibilityLabel={t("common.close")}
                icon="xmark"
                onPress={onClose}
                type="ghost"
                variant="tertiary"
              />
            </View>
          ) : null}
          <View style={[styles.gap, !title && styles.headless]}>
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  )
}
