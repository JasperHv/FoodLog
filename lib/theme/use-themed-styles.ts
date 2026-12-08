import { Theme } from "@config/theme"
import { useTheme } from "./use-theme"

type StylesFactory<T> = (theme: Theme) => T

// One result per (factory, scheme), shared by every instance of a component.
const cache = new WeakMap<
  StylesFactory<unknown>,
  Map<Theme["scheme"], unknown>
>()

/**
 * Declare `makeStyles` at module scope. An inline factory is a new function on
 * every render, so it never hits the cache.
 */
export const useThemedStyles = <T>(makeStyles: StylesFactory<T>): T => {
  const theme = useTheme()
  const perScheme = cache.get(makeStyles) ?? new Map<Theme["scheme"], unknown>()

  cache.set(makeStyles, perScheme)

  if (!perScheme.has(theme.scheme)) {
    perScheme.set(theme.scheme, makeStyles(theme))
  }

  return perScheme.get(theme.scheme) as T
}
