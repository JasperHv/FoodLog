import { useSegments } from "expo-router"
import { useEffect } from "react"

export function useTrackScreenView() {
  // Route template, not the URL: ["(app)", "diary"] -> "(app)/diary",
  // and a future entry/[id] stays "entry/[id]" instead of one value per id.
  // Joined to a string because useSegments() returns a new array every render.
  const screen = useSegments().join("/")

  useEffect(() => {
    console.log("[screen_view]", screen)
    // TODO later: analytics.track("screen_view", { screen })
  }, [screen])
}
