# Release Guide

Public package: `test-portal-integration-cli`. The first public npm version is
`2.1.0`, with tag `v2.1.0`. This follows the existing repository tag `v2.0.0`. The required npm owner is **igor_ventionteams**.

## Prepare and review

1. Review the package, workflow, and documentation changes through the normal
   repository process. Development work uses the agreed `develop` base; this guide
   does not change branch policy or the GitHub default branch.
2. Ensure `.github/workflows/publish.yml` is present on the GitHub **default
   branch**. GitHub only offers manual dispatch after that prerequisite is met.
   The tag must also contain the release workflow, scripts, and package changes.
3. Select the reviewed release commit and create its stable `vX.Y.Z` tag through
   the authorized release process. Package metadata, both lockfile versions and
   names, and the tag must agree. For this first release use `v2.1.0`.
4. Check the exact version on public npm before release. Never overwrite or
   automatically bump a published version.

Pushing a branch or tag, opening a PR, or creating a GitHub Release **does not
publish**. Only an explicit **Run workflow** invocation publishes.

## First publication: owner setup

The owner must log into npm as `igor_ventionteams`, not a personal account. Check
`npm whoami --registry=https://registry.npmjs.org` before preparing a credential.
Do not paste tokens into chat, repository files, or logs.

For the previously absent package, configure a short-lived npm publishing
credential that can create the unscoped package and satisfies npm's publishing
policy (including any required bypass-2FA permission). Store it in the GitHub
repository's Actions secret **NPM_TOKEN**. Keep the token narrowly scoped with a
short expiry. The workflow exposes it only to the bootstrap publication step,
checks its actual identity with `npm whoami`, and refuses any identity other than
`igor_ventionteams`. Missing or rejected credentials stop publication. A registry
lookup error is never treated as proof that the package is absent.

After an explicit release decision, open **Actions → Publish CLI to public npm →
Run workflow**. Choose the reviewed workflow ref, set **release_tag** to
`v2.1.0` and **authentication** to `bootstrap`. Bootstrap refuses an existing
package. Confirm the selected tag resolves to the intended commit before running.

## Validation and the tested archive

The GitHub-hosted runner uses Node.js 24 and checks that npm supports trusted
publishing (npm >=11.5.1). Before publication it runs:

```bash
npm ci
npm run format:check
npm run typecheck
npm run lint
npm test -- --runInBand
node --test scripts/release-check.test.js
npm run clean
npm run build
npm pack --json --pack-destination /tmp
npm run smoke:package -- /tmp/test-portal-integration-cli-2.1.0.tgz
```

The smoke check installs the archive in temporary directories without registry
credentials. It checks archive contents, help/version, library import, conversion,
local/global installation, npm execution, and multipart/API-key upload to a
loopback receiver. It does not upload to a real project. Publication consumes
that same archive, without rebuilding or invoking package publish scripts.

For local contribution checks also run `npm run format` and inspect its diff.
Local checks are evidence about the archive, not evidence of publication.

## Verify the result

Read the workflow summary for package/version, selected tag/commit,
authentication mode, publication outcome, and public metadata verification.
The workflow checks duplicate versions and waits a bounded time for public
metadata. Publication failure and publication-success/verification-failure have
separate summaries. If a publish step fails or is interrupted, inspect npm before
retrying: a response failure can occur after registry acceptance. No automatic
second publication attempt runs.

After successful publication, verify outside the checkout with no npm credentials:

```bash
npm view test-portal-integration-cli@2.1.0 --registry=https://registry.npmjs.org
npx test-portal-integration-cli@2.1.0 -i report.json -t playwright -o converted.json
```

Use a supported Playwright JSON report. Separately verify upload against an
**authorized** Test Portal environment using `TEST_PORTAL_URL` and
`TEST_PORTAL_API_KEY`; fetching the CLI needs no registry authentication. Record
local archive checks, workflow/public installation, and live upload separately.
Never republish `2.1.0` to test setup; corrections require an approved new version.

## Switch to trusted publishing

After the first package exists, the owner configures its npm **Trusted Publisher**:

- Provider: GitHub Actions
- Organization or user: `VENTIONINC`
- Repository: `TestPortal-cli`
- Workflow filename: `publish.yml`
- Allow direct publication with `npm publish`
- No environment name (this workflow does not select a GitHub environment)

While logged in as `igor_ventionteams`, verify package ownership and these exact
settings, revoke the bootstrap credential in npm, and remove GitHub's `NPM_TOKEN`
secret. For later reviewed version tags, use the same manual button with
**authentication: trusted** (the default). It grants `id-token: write` and injects
no stored npm token; there is no token fallback. The preflight also requires
`igor_ventionteams` among the package maintainers. `npm whoami` is not an OIDC
permission check. Saving trusted-publisher settings does not prove publication;
a subsequent explicitly requested versioned release establishes that evidence.

See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) and
[GitHub manual dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).
