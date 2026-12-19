import { SymbolView } from "expo-symbols"
import { StyleSheet, View } from "react-native"

type Props = {
  size?: number
  tintColor: string
  /** The colour behind the icon; the line cuts a gap of it out of the checkmark. */
  gapColor: string
}

const LINE = 2
const GAP = 6

/**
 * A bold checkmark with a thin diagonal line through it, from top left to
 * bottom right: "not eaten". SF Symbols has no such symbol, so the line is a
 * rotated bar over a `checkmark`, on top of a wider bar in the background colour
 * that cuts a small gap around it.
 * @param props.size The width and height of the icon.
 * @param props.tintColor The colour of the checkmark and the line.
 * @param props.gapColor The colour behind the icon, used for the gap.
 */
export function StrikeCheckmark({ size = 22, tintColor, gapColor }: Props) {
  const length = size * 1.25

  const bar = (thickness: number, color: string) => ({
    backgroundColor: color,
    borderRadius: thickness / 2,
    height: thickness,
    left: (size - length) / 2,
    top: (size - thickness) / 2,
    width: length,
  })

  return (
    <View style={{ height: size, width: size }}>
      <SymbolView
        name="checkmark"
        size={size}
        style={StyleSheet.absoluteFill}
        tintColor={tintColor}
        weight="bold"
      />
      <View style={[styles.bar, bar(GAP, gapColor)]} />
      <View style={[styles.bar, bar(LINE, tintColor)]} />
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { position: "absolute", transform: [{ rotate: "45deg" }] },
})
