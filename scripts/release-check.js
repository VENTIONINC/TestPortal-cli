// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const NAME = 'test-portal-integration-cli';

function validateRelease(tag, pkg, lock) {
  assert.match(
    tag || '',
    /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/,
    'Select a stable vX.Y.Z release tag'
  );
  assert.equal(pkg.name, NAME, 'Unexpected package name');
  assert.equal(lock.name, pkg.name, 'Lockfile name mismatch');
  assert.equal(
    lock.packages?.['']?.name,
    pkg.name,
    'Lockfile root name mismatch'
  );
  for (const version of [
    pkg.version,
    lock.version,
    lock.packages?.['']?.version,
  ]) {
    assert.equal(
      version,
      tag.slice(1),
      'Tag/package/lockfile version mismatch'
    );
  }
  return pkg.version;
}
function validatePublisher(identity) {
  assert.equal(
    identity.trim(),
    'igor_ventionteams',
    'Publisher must be igor_ventionteams; stop and configure the correct credential'
  );
}
async function lookup(url, fetcher = fetch) {
  const response = await fetcher(url, { signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (response.status !== 200)
    throw new Error(`Registry lookup failed: HTTP ${response.status}`);
  return response.json();
}
async function preflight(mode, version, fetcher) {
  assert.ok(
    ['trusted', 'bootstrap'].includes(mode),
    'Choose trusted or bootstrap authentication'
  );
  const pkg = await lookup(`https://registry.npmjs.org/${NAME}`, fetcher);
  if (mode === 'bootstrap')
    assert.equal(pkg, null, 'Bootstrap is only allowed for an absent package');
  if (pkg) {
    assert.ok(
      Object.hasOwn(pkg, 'versions'),
      'Registry response has no versions'
    );
    assert.ok(
      !Object.hasOwn(pkg.versions, version),
      'Version already published; changed contents require a new version'
    );
    assert.ok(
      pkg.maintainers?.some(owner => owner.name === 'igor_ventionteams'),
      'Required owner igor_ventionteams is missing'
    );
  }
}
async function verify(
  version,
  fetcher,
  pause = ms => new Promise(resolve => setTimeout(resolve, ms))
) {
  for (let attempt = 0; attempt < 31; attempt++) {
    try {
      const pkg = await lookup(
        `https://registry.npmjs.org/${NAME}/${version}`,
        fetcher
      );
      if (pkg?.name === NAME && pkg.version === version && pkg.dist?.tarball)
        return;
    } catch (error) {
      if (attempt === 30) throw error;
    }
    if (attempt < 30) await pause(10000);
  }
  throw new Error(
    'Public metadata is not visible after bounded verification; inspect npm before retrying publication'
  );
}
async function main() {
  const [operation, argument] = process.argv.slice(2);
  const pkg = JSON.parse(fs.readFileSync('package.json'));
  if (operation === 'source') {
    const version = validateRelease(
      argument,
      pkg,
      JSON.parse(fs.readFileSync('package-lock.json'))
    );
    // A branch or arbitrary commit with the same spelling cannot replace a tag.
    const commit = execFileSync(
      'git',
      ['rev-parse', '--verify', `refs/tags/${argument}^{commit}`],
      { encoding: 'utf8' }
    ).trim();
    assert.equal(
      execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      commit,
      'Checkout does not match release tag'
    );
    if (process.env.GITHUB_OUTPUT)
      fs.appendFileSync(
        process.env.GITHUB_OUTPUT,
        `version=${version}\ncommit=${commit}\n`
      );
    console.log(`Validated ${NAME}@${version} from ${argument} (${commit})`);
  } else if (operation === 'preflight') {
    await preflight(argument, pkg.version);
  } else if (operation === 'publisher') {
    assert.ok(process.env.NODE_AUTH_TOKEN, 'Bootstrap requires NPM_TOKEN');
    validatePublisher(
      execFileSync('npm', ['whoami', '--registry=https://registry.npmjs.org'], {
        encoding: 'utf8',
      })
    );
    console.log('Verified npm publisher: igor_ventionteams');
  } else if (operation === 'verify') {
    const version = argument || pkg.version;
    assert.match(
      version,
      /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/,
      'Select a stable X.Y.Z version'
    );
    await verify(version);
    console.log(`Public metadata verified: ${NAME}@${version}`);
  } else throw new Error('Unknown release check');
}
module.exports = {
  validateRelease,
  validatePublisher,
  lookup,
  preflight,
  verify,
};
if (require.main === module)
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
