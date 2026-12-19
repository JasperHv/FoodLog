type Input = {
  isCoach: boolean | null | undefined
  showMacros: boolean | null | undefined
}

/**
 * May this user see calories and macros? A coach always may; everyone else only
 * when their own `show_macros` flag is on. Anything unknown (null/undefined, e.g.
 * while the profile is loading or failed to load) counts as "no".
 */
export function canSeeMacros({ isCoach, showMacros }: Input): boolean {
  return isCoach === true || showMacros === true
}
