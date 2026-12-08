# Auth plan (Supabase email + password)

Branch: `feat-auth` · PR: https://github.com/JasperHv/FoodLog/pull/1

## Decisions

- Sign-in: email + password only (`signInWithPassword`). Accounts already exist, public sign-ups are disabled, so there is **no working register flow**. `register.tsx` stays unimplemented for now.
- One generic, translated login error. Supabase does not say whether the email or the password was wrong, and we do not show its raw message.
- Session storage: **plain AsyncStorage first**. Encrypted storage (`LargeSecureStore`) is a later, separate step.
- iOS only (no `Platform.OS !== "web"` guards).
- Screens read the session from a React context. The data layer does **not** receive the session: supabase-js attaches the access token to requests itself, and row-level security reads `auth.uid()` from it.
- Any new visible text goes through `t()` into both `locales/en-NL.json` and `locales/nl-NL.json`.

## Concepts

- **Session** = access token (JWT, about 1h) + refresh token. The app trades the refresh token for a new access token before expiry.
- The session must be **stored on the device** or you would log in on every launch.
- `getSession()` reads local storage (trusts the device, fine for routing). `getClaims()` / `getUser()` verify the token with the server; use them when you need a verified identity.

## Steps

- [x] **1. Packages** — `expo-secure-store`, `@react-native-async-storage/async-storage`, `react-native-get-random-values`, `react-native-url-polyfill`, `aes-js` (+ types) installed.
- [x] **2. Client config** (`lib/supabase/supabase.ts`) — AsyncStorage, `autoRefreshToken`, `persistSession`, `detectSessionInUrl: false`, URL polyfill, `AppState` listener (registered once) calling `startAutoRefresh` / `stopAutoRefresh`.
  Docs: https://supabase.com/docs/reference/javascript/initializing
- [x] **3. Auth UI** — `components/_auth/LoginForm`, `RegisterForm`, `app/auth/*` screens, i18n strings.
- [x] **4. Login call** (`app/auth/login.tsx`) — `signInWithPassword`, loading state, one generic translated error (`auth.login.error`).
  Docs: https://supabase.com/docs/reference/javascript/auth-signinwithpassword
- [ ] **5. Session provider** (`lib/auth/SessionProvider.tsx`) — context exposing `{ session, isLoading }` + `useSession()`. Subscribe to `onAuthStateChange` in a `useEffect`, `INITIAL_SESSION` ends loading, unsubscribe on cleanup. Do not call other Supabase methods inside the callback (defer with `setTimeout`).
  Docs: https://supabase.com/docs/reference/javascript/auth-onauthstatechange
- [ ] **6. Routing guards** — wrap the app in `SessionProvider` in `app/_layout.tsx`; use `Stack.Protected` so `(app)` is only reachable with a session and `auth` only without one. Show nothing (or the splash screen) while `isLoading`, to avoid a login-screen flash. Remove the `isLoggedIn = false` placeholder in `app/index.tsx` and the manual `navigate("/(app)/diary")` after login.
  Docs: https://docs.expo.dev/router/advanced/protected.md · https://docs.expo.dev/router/advanced/authentication/
- [ ] **7. Sign out** — button on Settings (`app/(app)/settings/index.tsx`) calling `supabase.auth.signOut()`; the guard returns the user to login.
  Docs: https://supabase.com/docs/reference/javascript/auth-signout
- [ ] **8. Verify on iOS** — login with a real account; session survives a full app restart; sign out returns to login; tabs unreachable while signed out; no login flash on startup; `npx expo lint` and `npx tsc --noEmit` pass.

## Later

- [ ] Encrypted session storage: `LargeSecureStore` (AES key in SecureStore, ciphertext in AsyncStorage). Skeleton exists at `lib/supabase/LargeSecureStore.ts`. Swapping it in is a one-line change to `storage`. Docs: https://supabase.com/docs/reference/javascript/initializing (React Native example) and https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
- [ ] Remove or implement `register.tsx` and `reset-password.tsx` (reset needs email links + deep links).

## Out of scope here

Generated database types, the `lib/api/` data layer, Open Food Facts, anything in the diary screen beyond routing.
