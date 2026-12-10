import { ColorTokens, darkColors, lightColors } from "./tokens"

export type Theme = {
  colors: ColorTokens
  scheme: "light" | "dark"
  /** Opacity multipliers for interaction states. */
  states: {
    disabled: number
    pressed: number
  }
}

export const darkTheme: Theme = {
  colors: darkColors,
  scheme: "dark",
  states: { disabled: 0.4, pressed: 0.7 },
}

export const lightTheme: Theme = {
  colors: lightColors,
  scheme: "light",
  states: { disabled: 0.4, pressed: 0.7 },
}
