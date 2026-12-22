import { useEffect, useRef } from "react"

/**
 * Tells async code whether its screen is still there. Closing a screen does not
 * stop a save that is running, and navigating afterwards would act on whatever
 * screen is open by then.
 * @returns A ref that is false once the component has unmounted.
 */
export function useIsMounted() {
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  return isMounted
}
