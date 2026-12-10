import { useTheme, useThemedStyles } from "@lib/theme"
import { SFSymbol, SymbolView } from "expo-symbols"
import { ReactNode, useEffect } from "react"
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  Text,
  ViewStyle,
} from "react-native"
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import {
  ButtonType,
  ButtonVariant,
  makeStyles,
  resolveColors,
} from "./Button.styles"

type ButtonBaseProps = Omit<
  PressableProps,
  "children" | "onPress" | "style"
> & {
  icon?: SFSymbol
  iconPosition?: "left" | "right"
  iconSize?: number
  onPress: () => void
  status?: "loading" | "disabled" | "idle"
  style?: StyleProp<ViewStyle>
  type?: ButtonType
  variant?: ButtonVariant
}

// A button with no visible label has nothing for a screen reader to announce,
// so the type demands an accessibilityLabel exactly when there are no children.
export type ButtonProps = ButtonBaseProps &
  (
    | { children: ReactNode }
    | { children?: undefined; icon: SFSymbol; accessibilityLabel: string }
  )

export const Button = ({
  children,
  disabled,
  icon,
  iconPosition = "left",
  iconSize = 18,
  onPress,
  status = "idle",
  style,
  type = "contained",
  variant = "primary",
  ...rest
}: ButtonProps) => {
  const styles = useThemedStyles(makeStyles)
  const theme = useTheme()
  const colors = resolveColors(theme, type, variant)
  const iconOnly = children === undefined || children === null
  const idle = status === "idle"

  const animation = useSharedValue(idle ? 1 : 0)

  useEffect(() => {
    animation.value = withTiming(idle ? 1 : 0, {
      duration: 200,
      easing: Easing.ease,
    })
  }, [animation, idle])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animation.value, [0, 1], [theme.states.disabled, 1]),
  }))

  const iconView = icon ? (
    <SymbolView name={icon} size={iconSize} tintColor={colors.content} />
  ) : null

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        // Screen readers announce it as a button; a caller can still pass another role.
        accessibilityRole="button"
        accessibilityState={{ busy: status === "loading", disabled: !idle }}
        {...rest}
        disabled={disabled || !idle}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          iconOnly ? styles.iconOnly : styles.withLabel,
          { backgroundColor: colors.background, borderColor: colors.border },
          { opacity: pressed ? theme.states.pressed : 1 },
          style,
        ]}
      >
        {status === "loading" ? (
          <ActivityIndicator color={colors.content} />
        ) : (
          <>
            {iconPosition === "left" && iconView}
            {!iconOnly && (
              <Text style={[styles.label, { color: colors.content }]}>
                {children}
              </Text>
            )}
            {iconPosition === "right" && iconView}
          </>
        )}
      </Pressable>
    </Animated.View>
  )
}
