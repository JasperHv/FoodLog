import { useSession } from "@lib/auth/SessionProvider"
import { canSeeMacros } from "@lib/profile/can-see-macros/can-see-macros"
import { getIsCoach, getProfile, type Profile } from "@lib/supabase/api"
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

type ProfileState = {
  profile: Profile | null
  isCoach: boolean
  error: Error | null
  /** The user the error belongs to, so it is never shown for another user. */
  errorUserId: string | null
  isFetching: boolean
}

type ProfileContextValue = {
  /** The signed-in user's profile, or null while loading, signed out or failed. */
  profile: Profile | null
  /** True when some profile has `coach_id` = this user. False until known. */
  isCoach: boolean
  /** May this user see calories and macros? False until the profile has loaded. */
  showMacros: boolean
  /** True while the session or the profile is loading. */
  isLoading: boolean
  /** The load error, if the last load failed. Numbers stay hidden then. */
  error: Error | null
  /** Loads the profile again (nothing retries by itself). */
  refetch: () => void
}

const ProfileContext = createContext<ProfileContextValue | null>(null)

const EMPTY: ProfileState = {
  profile: null,
  isCoach: false,
  error: null,
  errorUserId: null,
  isFetching: false,
}

/**
 * Supabase throws plain objects with a `message`, not `Error`s, and
 * `String(object)` would turn that message into "[object Object]".
 */
const toError = (e: unknown) => {
  if (e instanceof Error) return e
  if (
    typeof e === "object" &&
    e !== null &&
    "message" in e &&
    typeof e.message === "string"
  ) {
    return new Error(e.message)
  }
  return new Error(String(e))
}

/**
 * Loads the signed-in user's profile and whether they coach anyone, once per
 * sign-in. Everything defaults to "hide numbers": while loading, when signed
 * out, and when the load fails. State is cleared when the user changes, so one
 * account's flags never show for the next.
 */
export function ProfileProvider({ children }: PropsWithChildren) {
  const { session, isLoading: isSessionLoading } = useSession()
  const userId = session?.user.id

  const [state, setState] = useState<ProfileState>(EMPTY)
  // Counts loads; only the latest may update state (a user switch, a refetch,
  // or an unmount drops the one already on its way).
  const latestRequest = useRef(0)

  const load = useCallback((id: string) => {
    const requestId = ++latestRequest.current
    setState({ ...EMPTY, isFetching: true })

    Promise.all([getProfile(id), getIsCoach(id)])
      .then(([profile, isCoach]) => {
        if (requestId !== latestRequest.current) return
        setState({ ...EMPTY, profile, isCoach })
        if (__DEV__) {
          // Dev only: which profile signed in and what it may see.
          console.log(
            `[profile] #${profile.reference} (${profile.display_name ?? "no display name"}) coach=${isCoach} showMacros=${canSeeMacros({ isCoach, showMacros: profile.show_macros })}`,
          )
        }
      })
      .catch((e: unknown) => {
        if (requestId !== latestRequest.current) return
        const error = toError(e)
        if (__DEV__)
          console.log("[profile] could not load profile:", error.message)
        setState({ ...EMPTY, error, errorUserId: id })
      })
  }, [])

  useEffect(() => {
    if (!userId) {
      latestRequest.current++
      setState((current) => (current === EMPTY ? current : EMPTY))
      return
    }
    load(userId)
    return () => {
      latestRequest.current++
    }
  }, [userId, load])

  const refetch = useCallback(() => {
    if (userId) load(userId)
  }, [userId, load])

  const value = useMemo<ProfileContextValue>(() => {
    // A profile that belongs to another user (the user just changed and the
    // effect has not run yet) counts as not loaded.
    const profile = state.profile?.id === userId ? state.profile : null
    const isCoach = profile ? state.isCoach : false
    // Same masking for the error: another user's failure is not ours.
    const error = state.errorUserId === userId ? state.error : null
    return {
      profile,
      isCoach,
      showMacros: canSeeMacros({ isCoach, showMacros: profile?.show_macros }),
      isLoading:
        isSessionLoading || (userId !== undefined && !profile && !error),
      error,
      refetch,
    }
  }, [state, userId, isSessionLoading, refetch])

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  )
}

export function useProfile() {
  const value = useContext(ProfileContext)
  if (!value) {
    throw new Error("useProfile must be used inside a <ProfileProvider>")
  }
  return value
}
