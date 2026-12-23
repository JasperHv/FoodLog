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

There are no tags yet, so the **first** release is **v1.0.0**, whatever the commits say. The
version in `app.json` stays `0.0.1` until then.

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
