import { SymbolView } from "expo-symbols"
import { StyleProp, ViewStyle } from "react-native"

type Props = {
  size?: number
  tintColor: string
  style?: StyleProp<ViewStyle>
}

/**
 * A bold checkmark.
 * @param props.size The width and height of the icon.
 * @param props.tintColor The colour of the checkmark.
 * @param props.style Extra style for the icon's view.
 */
export function CheckMarkIcon({ size = 22, tintColor, style }: Props) {
  return (
    <SymbolView
      name="checkmark"
      size={size}
      style={style}
      tintColor={tintColor}
      weight="bold"
    />
  )
}
