import { useSession } from "@lib/auth/SessionProvider"
import { getCustomFoods, type Food } from "@lib/supabase/api"
import { useFocusEffect } from "expo-router"
import { useCallback, useRef, useState } from "react"

/**
 * The custom foods everyone made (the catalogue is shared), A to Z. It loads when
 * the screen is focused, so a food made elsewhere shows up when the user comes
 * back, without any cache to invalidate.
 *
 * A refetch keeps the foods already on screen: `isLoading` is true only until
 * the first load ends, and a failed refetch sets `error` but keeps `foods`.
 * @returns `foods` is empty until the first load ends; `error` is cleared when a
 * refetch starts.
 */
export function useCustomFoods() {
  const { session, isLoading: isSessionLoading } = useSession()
  const userId = session?.user.id

  const [foods, setFoods] = useState<Food[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  // Counts fetches; only the latest one may update state. Bumped on blur and
  // unmount too, so a late response never lands on a screen that is gone.
  const latestRequest = useRef(0)

  useFocusEffect(
    useCallback(() => {
      if (!userId) {
        // Signed out: do not keep the previous user's foods.
        setFoods((current) => (current.length ? [] : current))
        return
      }

      const requestId = ++latestRequest.current
      setError(null)

      getCustomFoods()
        .then((custom) => {
          if (requestId !== latestRequest.current) return
          setFoods(custom)
        })
        .catch((e: unknown) => {
          if (requestId !== latestRequest.current) return
          setError(e instanceof Error ? e : new Error(String(e)))
        })
        .finally(() => {
          if (requestId !== latestRequest.current) return
          setIsFetching(false)
        })

      return () => {
        latestRequest.current++
      }
    }, [userId]),
  )

  return {
    foods,
    // Waiting for the session counts as loading: there is no user to fetch for yet.
    isLoading: isSessionLoading || (userId !== undefined && isFetching),
    error,
  }
}
