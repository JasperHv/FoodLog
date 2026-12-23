// Writes the release version into app.json (`expo.version`).
//
// Why a script and not a JSON rewrite: `expo.version` is what the "appVersion"
// runtime version policy reads, and a JSON.parse / JSON.stringify round trip
// would reformat the whole file. This replaces only the one version value.
//
// Used by semantic-release (see .releaserc.json), run from the repo root:
//   node script/app-version/set-app-version.cjs 1.2.3 [path/to/app.json]

const fs = require("node:fs")

const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/
const VERSION_VALUE = /("version"\s*:\s*")[^"]*(")/g

/**
 * Returns `source` (the text of app.json) with its one "version" value replaced.
 * Throws when the version is not semver, or when "version" does not appear
 * exactly once (then it is unclear which one is the app version).
 *
 * @param {string} source
 * @param {string} version
 * @returns {string}
 */
function setAppVersion(source, version) {
  if (!SEMVER.test(version)) {
    throw new Error(`Not a semantic version: "${version}"`)
  }
  const matches = source.match(VERSION_VALUE) ?? []
  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly one "version" in app.json, found ${matches.length}`,
    )
  }
  return source.replace(VERSION_VALUE, `$1${version}$2`)
}

function main() {
  const [version, file = "app.json"] = process.argv.slice(2)
  if (!version) {
    console.error(
      "Usage: node script/app-version/set-app-version.cjs <version> [app.json]",
    )
    process.exit(1)
  }
  fs.writeFileSync(file, setAppVersion(fs.readFileSync(file, "utf8"), version))
  console.log(`${file}: version set to ${version}`)
}

if (require.main === module) {
  main()
}

module.exports = { setAppVersion }
