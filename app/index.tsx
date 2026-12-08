import { Redirect } from "expo-router"
import { useSession } from "@lib/auth/SessionProvider"
export default function Root() {
  const { session } = useSession()
  const isLoggedIn = session !== null

  if (isLoggedIn) {
    return <Redirect href="/(app)/diary" />
  }

  return <Redirect href="/auth/prelogin" />
}
