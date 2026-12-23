# Releasing FoodLog

A release is one button: **Actions, release, Run workflow** (on `main`). It does two things.

1. **release job**: [semantic-release](https://semantic-release.gitbook.io) reads the commits
   since the last tag and picks the next version. It then
   - sets `version` in `package.json`, `package-lock.json` and `app.json`
     (`app.json` is the **appVersion** runtime version, see
     [`script/app-version/set-app-version.cjs`](../script/app-version/set-app-version.cjs)),
   - writes `CHANGELOG.md`,
   - pushes a `chore(release): X.Y.Z [skip ci]` commit and the tag `vX.Y.Z` to `main`,
   - creates the GitHub Release with the notes.
2. **publish job**: runs `eas update --branch main --environment production --platform ios`
   from the tag, so the new version reaches Expo Go on her phone.

Config: [`.releaserc.json`](../.releaserc.json) and
[`.github/workflows/release.yml`](../.github/workflows/release.yml). Modelled on frank-app's
release workflow.

## Which version comes out

It follows the commit prefixes, which land on `main` through squash-merged PR titles:

| Commit / PR title                       | Bump                       |
| --------------------------------------- | -------------------------- |
| `feat: ...`                             | minor (1.2.0 to 1.3.0)     |
| `fix: ...`, `perf: ...`, `refactor: ...`, `revert: ...` | patch (1.2.0 to 1.2.1) |
| `feat!: ...` or a `BREAKING CHANGE:` footer | major (1.2.0 to 2.0.0) |
| `docs`, `chore`, `ci`, `test`, `style`, `build` | no release on their own |

The first release was **v1.0.0**: with no tag yet, semantic-release starts there whatever the
commits say. The version it picks is the highest bump since the last tag, so several merged
PRs give one release.

## Trying it first

Tick **Dry run**. It works out the next version and the notes and prints them in the log.
It changes nothing and publishes nothing.

## One-time setup

The release commit goes straight to `main`, which is protected (pull request required). So a
GitHub App pushes it, and that App is allowed to bypass the rule.

1. **Create the App.** GitHub, Settings, Developer settings, GitHub Apps, New GitHub App.
   - Name: for example `foodlog-release-bot`. Homepage URL: the repo URL. Untick Webhook, Active.
   - Repository permissions: **Contents: Read and write**. Nothing else.
   - "Where can this App be installed": only on this account.
2. **Install it** on `JasperHv/FoodLog` only.
3. **Generate a private key** on the App's page (a `.pem` file downloads).
4. **Add to the repo** (Settings, Secrets and variables, Actions):
   - variable `RELEASE_APP_CLIENT_ID`: the App's Client ID,
   - secret `RELEASE_APP_PRIVATE_KEY`: the whole contents of the `.pem` file.
5. **Let the App bypass the ruleset.** Settings, Rules, Rulesets, "main branch protection",
   Bypass list, Add bypass, pick the App, mode **Always**. (Keep
   [`.github/ruleset-main.json`](../.github/ruleset-main.json) in step with it.)
6. **Expo token.** expo.dev, Account settings, Access tokens, create one. Add it as secret
   `EXPO_TOKEN`.
7. The `production` environment variables must already exist on Expo (`eas env:list
   --environment production`). They do if you published by hand before.

## The Expo organization and her phone

The Expo project belongs to the organization **`foodlog-jasperhv`**, not to a personal
account. Expo Go only opens published updates for a project that is owned by the account you
are logged in with, or by an organization you are a member of. So she needs her own free Expo
account, **and** that account has to be a member of the organization.

One-time setup:

1. **Create the organization** on expo.dev (the free plan is enough): account menu, create a
   new organization, name `foodlog-jasperhv`.
2. **Move the project** into it: project settings, "Transfer project" (Expo's docs put it
   under the General or the Advanced tab). You need to be Owner of the account it leaves and
   Owner or Admin of the one it goes to. A project can only be transferred a few times.
3. **Set `"owner": "foodlog-jasperhv"` in `app.json`.** It has to match: with the old owner
   `eas project:info` reports a mismatch and `eas update` is refused. The `projectId`
   (`extra.eas.projectId`) does not change.
4. **Invite her** under the organization's Members, as Member. She accepts the invitation
   from her own account.
5. **Her phone.** She logs in to Expo Go with her own account and opens the **branch link**
   once:

   ```text
   exp://u.expo.dev/<projectId>/branch/<branchId>
   ```

   The `projectId` is in `app.json`. The `branchId` is the one of the branch `main`: the
   Branches tab in the Expo dashboard, or `eas branch:list --json`. The link also works as a
   QR code (any QR generator; the iPhone camera opens it in Expo Go). It follows the **latest**
   update on `main`. Do not use the Preview QR on an update's page in the dashboard: that one
   is pinned to that single update and never moves on.
6. **`EXPO_TOKEN`** (step 6 above) has to belong to an account that is Owner or Member of the
   organization.

After that, FoodLog stays in her Expo Go list and every release arrives on its own. If she
still sees the old version after a release, she closes FoodLog completely and opens it again.
The Profile tab shows the version at the bottom, so she can tell which one she is on.

**Expo Go and the SDK.** The App Store version of Expo Go supports one SDK at a time. It is
SDK 58 now and moves to SDK 59 in early January 2027. FoodLog has to be upgraded to SDK 59 in
the same week, and her automatic app updates should stay off until then; an SDK 58 FoodLog
does not open in an SDK 59 Expo Go. Expo also calls Expo Go a playground that is not meant for
distribution to end users, so this is a pragmatic route without a paid Apple account, not a
store replacement.

## Good to know

- The repo uses SHA-256 git hashes (64 characters). Expo Update rejects hashes over 40
  characters, so the publish job runs with `EAS_NO_VCS=1`. semantic-release itself works on
  a SHA-256 repo.
- A good run logs `The next release version is X.Y.Z` and the release notes. If the log
  stops after `Start step "analyzeCommits"` the run is **not** fine, even though it shows
  green: semantic-release exited silently. The commit analyzer needs `"presetConfig": {}`
  in `.releaserc.json`; without it the `conventionalcommits` preset never finishes loading.
  Nothing is released or published in that case.
- Only people with write access can run the workflow, and secrets are not given to forks.
- Two runs never overlap (`concurrency: release`).
- The release commit has `[skip ci]`, so it does not trigger the other workflows.
- If a release goes wrong halfway (tag but no publish), re-run only the failed job from the
  Actions run, or publish by hand: `eas update --branch main --environment production
  --platform ios --message "vX.Y.Z"`.
