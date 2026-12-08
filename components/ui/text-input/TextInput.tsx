import { useTheme, useThemedStyles } from "@lib/theme"
import { Ref, useState } from "react"
import {
  TextInput as BaseTextInput,
  TextInputProps as BaseTextInputProps,
  Text,
  TextInputInstance,
  View,
} from "react-native"
import { makeStyles } from "./TextInput.styles"

export type TextInputProps = Omit<BaseTextInputProps, "editable"> & {
  /** Shown under the field when `status` is `error`; replaces `helperText`. */
  errorMessage?: string
  /** Quiet hint under the field. */
  helperText?: string
  /** Visible label above the field. Also the accessibility label. */
  label: string
  /** Forwarded to the native input, e.g. to focus it from the previous field. */
  ref?: Ref<TextInputInstance>
  status?: "idle" | "error" | "disabled"
}

export const TextInput = ({
  errorMessage,
  helperText,
  label,
  onBlur,
  onFocus,
  ref,
  status = "idle",
  style,
  ...rest
}: TextInputProps) => {
  const styles = useThemedStyles(makeStyles)
  const theme = useTheme()
  const [focused, setFocused] = useState(false)

  const error = status === "error"
  const message = error ? errorMessage : helperText

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.borderFocus
      : theme.colors.border

  return (
    <View
      style={[
        styles.container,
        status === "disabled" && { opacity: theme.states.disabled },
      ]}
    >
      <Text style={styles.label}>{label}</Text>
      <BaseTextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textSecondary}
        {...rest}
        editable={status !== "disabled"}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        ref={ref}
        style={[styles.field, { borderColor }, style]}
      />
      {message ? (
        <Text
          style={[
            styles.message,
            { color: error ? theme.colors.danger : theme.colors.textSecondary },
          ]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  )
}
