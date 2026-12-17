import { pickTrackedParams } from "@lib/analytics/tracked-params"
import { useGlobalSearchParams, useSegments } from "expo-router"
import { useEffect } from "react"

export function useTrackScreenView() {
  // Route template, not the URL: ["(app)", "diary"] -> "(app)/diary",
  // and a future entry/[id] stays "entry/[id]" instead of one value per id.
  // Joined to a string because useSegments() returns a new array every render.
  const screen = useSegments().join("/")

  // Params go in a separate field, from an allowlist only (never all params:
  // auth deep links can carry tokens). Global, because this hook lives in the
  // root layout and the params belong to the deepest focused screen.
  // Serialized because the object is new every render.
  const params = JSON.stringify(pickTrackedParams(useGlobalSearchParams()))

  useEffect(() => {
    console.log("[screen_view]", screen, params)
  }, [screen, params])
}
