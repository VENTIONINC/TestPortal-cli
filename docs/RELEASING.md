# Release Guide

<<<<<<< HEAD
Public package: `test-portal-integration-cli`.

Replace `X.Y.Z` in the examples with the version being released or verified.

## Prepare and review

1. Review the package, workflow, and documentation changes through the normal
   repository process. Development work uses the agreed `develop` base; this guide
   does not change branch policy or the GitHub default branch.
2. Ensure `.github/workflows/publish.yml` is present on the GitHub **default
   branch**. GitHub only offers manual dispatch after that prerequisite is met.
   The tag must also contain the release workflow, scripts, and package changes.
3. Select the reviewed release commit and create its stable `vX.Y.Z` tag through
   the authorized release process. Package metadata, both lockfile versions and
   names, and the tag must agree.
4. Check the exact version on public npm before release. Never overwrite or
   automatically bump a published version.

Pushing a branch or tag, opening a PR, or creating a GitHub Release **does not
publish**. Subsequent releases require an explicit **Run workflow** invocation.

## Publish through the manual workflow

After reviewing and merging the release, open **Actions → Publish CLI to
public npm → Run workflow** on `main`. Set **release_tag** to `vX.Y.Z` and
**authentication** to `trusted`. Confirm the tag points to the reviewed release
commit. This publishes a real new version; it is not a dry run.

Trusted mode uses OIDC without a stored npm token. Configure the package's
trusted publisher before running it, as described below. The workflow retains an
alternate `bootstrap` input for an absent package, but its preflight rejects
bootstrap when the package already exists. Token-free OIDC is verified by
publication, not `npm whoami`.
=======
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
   names, and the tag must agree. The next release uses `v2.1.1`; `v2.1.0` is already published.
4. Check the exact version on public npm before release. Never overwrite or
   automatically bump a published version.

Pushing a branch or tag, opening a PR, or creating a GitHub Release **does not
publish**. Subsequent releases require an explicit **Run workflow** invocation.

## First publication and current authentication

The owner published the full `2.1.0` archive locally using the
`igor_ventionteams` login and personally completed npm's browser authentication.
No GitHub `NPM_TOKEN` was needed for that publication. Public metadata, archive
integrity, and credential-free npx conversion were verified separately.

The npm trusted publisher is configured for `VENTIONINC/TestPortal-cli` and
`publish.yml`, with direct `npm publish` permission. At setup it is **pending
validation**: a successful trusted workflow publication is needed to validate
it. Read npm's displayed validation deadline; an expired configuration must be
recreated. Never republish `2.1.0` to validate trust.

After reviewing and merging the next version, open **Actions → Publish CLI to
public npm → Run workflow** on `main`. Set **release_tag** to `v2.1.1` and
**authentication** to `trusted`. Confirm the tag points to the reviewed release
commit. This publishes a real new version; it is not a dry run.

Trusted mode uses OIDC without a stored npm token. The workflow retains an
alternate `bootstrap` input for an absent package, but its preflight rejects
bootstrap now that this package exists. Do not configure a CI token for this
release. The account's npm owner remains `igor_ventionteams`; token-free OIDC is
verified by publication, not `npm whoami`.
>>>>>>> origin/develop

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
<<<<<<< HEAD
npm run smoke:package -- /tmp/test-portal-integration-cli-X.Y.Z.tgz
=======
npm run smoke:package -- /tmp/test-portal-integration-cli-2.1.1.tgz
>>>>>>> origin/develop
```

The smoke check installs the archive in temporary directories without registry
credentials. It checks archive contents, help/version, library import, conversion,
local/global installation, npm execution, and multipart/API-key upload to a
loopback receiver. It does not upload to a real project. Publication consumes
that same archive, without rebuilding or invoking package publish scripts.

For local contribution checks also run `npm run format` and inspect its diff.
Local checks are evidence about the archive, not evidence of publication.

## Retry verification without a new package version

The workflow has an **operation** input: `publish` (the default) or `verify`.
Publishing and public verification run in separate jobs. If npm accepts a publish
but its package processing takes longer than the verification window, use
**Re-run failed jobs** to rerun only verification. The successful publish job is
not repeated.

To check an already accepted release using the latest workflow configuration,
choose **Run workflow** on `main`, set **operation: verify** and the existing
<<<<<<< HEAD
**release_tag**, such as `vX.Y.Z`. This skips the publishing job and checks release
=======
**release_tag**, such as `v2.1.1`. This skips the publishing job and checks release
>>>>>>> origin/develop
metadata, public installation, and conversion without an npm token or a new
version. The verification tools come from the selected workflow ref, while
package/version/commit identity is validated from the selected release tag.

## Verify the result

Read the workflow summary for package/version, selected tag/commit,
authentication mode, publication outcome, and public metadata verification.
The workflow checks duplicate versions and waits a bounded time for public
metadata (up to five minutes of polling delays, plus request time). Publication failure and publication-success/verification-failure have
separate summaries. If a publish step fails or is interrupted, inspect npm before
retrying: a response failure can occur after registry acceptance. No automatic
second publication attempt runs.

After successful publication, verify outside the checkout with no npm credentials:

```bash
<<<<<<< HEAD
npm view test-portal-integration-cli@X.Y.Z --registry=https://registry.npmjs.org
npx test-portal-integration-cli@X.Y.Z -i report.json -t playwright -o converted.json
=======
npm view test-portal-integration-cli@2.1.1 --registry=https://registry.npmjs.org
npx test-portal-integration-cli@2.1.1 -i report.json -t playwright -o converted.json
>>>>>>> origin/develop
```

Use a supported Playwright JSON report. Separately verify upload against an
**authorized** Test Portal environment using `TEST_PORTAL_URL` and
`TEST_PORTAL_API_KEY`; fetching the CLI needs no registry authentication. Record
local archive checks, workflow/public installation, and live upload separately.
<<<<<<< HEAD
Use verification-only runs to check existing releases. Changed package contents
require an approved new version.
=======
Never republish `2.1.0` to test setup; corrections require an approved new version.
>>>>>>> origin/develop

## Switch to trusted publishing

After the first package exists, the owner configures its npm **Trusted Publisher**:

- Provider: GitHub Actions
- Organization or user: `VENTIONINC`
- Repository: `TestPortal-cli`
- Workflow filename: `publish.yml`
- Allow direct publication with `npm publish`
- No environment name (this workflow does not select a GitHub environment)

<<<<<<< HEAD
Using an npm account authorized to manage the package, verify package ownership
and these settings. If a bootstrap credential or GitHub `NPM_TOKEN` secret was
created, revoke/remove it after configuring trusted publishing. For reviewed
version tags, use the same manual button with
**authentication: trusted** (the default). It grants `id-token: write` and injects
no stored npm token; there is no token fallback. The preflight also checks
package ownership. `npm whoami` is not an OIDC
permission check. Saving trusted-publisher settings does not prove publication;
a successful explicitly requested versioned release establishes that evidence.
If npm shows the configuration as pending validation, follow its displayed
validation deadline and recreate an expired configuration.
=======
While logged in as `igor_ventionteams`, verify package ownership and these exact
settings. If a bootstrap credential or GitHub `NPM_TOKEN` secret was created,
revoke/remove it; the interactive first publication did not require either. For later reviewed version tags, use the same manual button with
**authentication: trusted** (the default). It grants `id-token: write` and injects
no stored npm token; there is no token fallback. The preflight also requires
`igor_ventionteams` among the package maintainers. `npm whoami` is not an OIDC
permission check. Saving trusted-publisher settings does not prove publication;
a subsequent explicitly requested versioned release establishes that evidence.
>>>>>>> origin/develop

See [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) and
[GitHub manual dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).
