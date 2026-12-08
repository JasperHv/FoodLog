import { Redirect } from "expo-router"

export default function Root() {
  const isLoggedIn = false // TODO: Replace with your actual login check logic

  if (isLoggedIn) {
    return <Redirect href="/(app)/diary" />
  }

  return <Redirect href="/auth/preloging" />
}
