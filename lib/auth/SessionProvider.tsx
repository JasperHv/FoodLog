import { supabase } from "@lib/supabase/supabase"
import type { Session } from "@supabase/supabase-js"
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react"

type SessionContextValue = {
  session: Session | null
  isLoading: boolean
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (__DEV__) {
        // Log the user only, never the session: it holds the access and
        // refresh tokens. Plain logging is safe here; calling other Supabase
        // methods inside this callback is not (it can deadlock).
        console.log(`[auth] ${event}`, session?.user ?? "no user")
      }
      // Every event carries the latest session (null when signed out),
      // including INITIAL_SESSION, which is what ends the loading state.
      setSession(session)
      setIsLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // Dev only: log which profile (reference number) just signed in. A separate
  // effect on purpose: querying inside onAuthStateChange's callback can deadlock.
  const userId = session?.user.id
  useEffect(() => {
    if (!__DEV__ || !userId) return

    supabase
      .from("profiles")
      .select("reference, display_name")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (error) {
          console.log("[auth] could not load profile:", error.message)
        } else {
          console.log(
            `[auth] profile #${data.reference} (${data.display_name ?? "no display name"})`
          )
        }
      })
  }, [userId])

  return (
    <SessionContext.Provider value={{ session, isLoading }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) {
    throw new Error("useSession must be used inside a <SessionProvider>")
  }
  return value
}
