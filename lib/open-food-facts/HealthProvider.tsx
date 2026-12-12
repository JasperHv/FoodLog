import { checkProductHealth, checkSearchHealth } from "@lib/open-food-facts/api"
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"
import { AppState } from "react-native"

/** "unknown" until the first check finishes. */
export type ServiceStatus = "unknown" | "up" | "down"

type HealthContextValue = {
  product: ServiceStatus
  search: ServiceStatus
  /** Runs both checks again, e.g. after a request failed. */
  refresh: () => void
}

const HealthContext = createContext<HealthContextValue | null>(null)

const toStatus = (ok: boolean): ServiceStatus => (ok ? "up" : "down")

/**
 * Checks the Open Food Facts servers in the background on start and whenever
 * the app returns to the foreground. The result is a hint, not a guarantee:
 * it never blocks rendering, and every real request still handles its own
 * failure. A device that is offline shows up as "down".
 */
export function HealthProvider({ children }: PropsWithChildren) {
  const [product, setProduct] = useState<ServiceStatus>("unknown")
  const [search, setSearch] = useState<ServiceStatus>("unknown")
  // Only the latest check may write, so a slow older one can't overwrite it.
  const latest = useRef(0)

  const refresh = useCallback(() => {
    const id = ++latest.current
    // Each probe updates its own status as soon as it finishes, so a slow one
    // can't hold back the other. The checks never throw.
    const apply = (set: (status: ServiceStatus) => void) => (ok: boolean) => {
      if (id === latest.current) set(toStatus(ok))
    }
    void checkProductHealth().then(apply(setProduct))
    void checkSearchHealth().then(apply(setSearch))
  }, [])

  useEffect(() => {
    refresh()
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh()
    })
    return () => subscription.remove()
  }, [refresh])

  return (
    <HealthContext.Provider value={{ product, search, refresh }}>
      {children}
    </HealthContext.Provider>
  )
}

export function useHealth(): HealthContextValue {
  const value = useContext(HealthContext)
  if (!value) throw new Error("useHealth must be used inside HealthProvider")
  return value
}
