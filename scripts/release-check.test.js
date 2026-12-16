// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  validateRelease,
  validatePublisher,
  preflight,
  verify,
} = require('./release-check');
<<<<<<< HEAD
const pkg = { name: 'test-portal-integration-cli', version: '1.2.3' };
=======
const pkg = { name: 'test-portal-integration-cli', version: '2.1.1' };
>>>>>>> origin/develop
const lock = { ...pkg, packages: { '': pkg } };
const registry = (status, data) => async () => ({
  status,
  json: async () => data,
});
<<<<<<< HEAD
test('release identity accepts a stable version and rejects missing/invalid tags and metadata mismatches', () => {
  assert.equal(validateRelease('v1.2.3', pkg, lock), '1.2.3');
  for (const tag of ['', '1.2.3', 'v01.2.3', 'v1.2.4', 'v1.2.3-beta'])
    assert.throws(() => validateRelease(tag, pkg, lock));
  assert.throws(() =>
    validateRelease('v1.2.3', { ...pkg, name: '@old/package' }, lock)
  );
  assert.throws(() =>
    validateRelease('v1.2.3', pkg, { ...lock, version: '1.2.4' })
  );
  assert.throws(() =>
    validateRelease('v1.2.3', pkg, {
=======
test('release identity accepts the initial version and rejects missing/invalid tags and metadata mismatches', () => {
  assert.equal(validateRelease('v2.1.1', pkg, lock), '2.1.1');
  for (const tag of ['', '2.1.1', 'v02.1.1', 'v2.1.2', 'v2.1.1-beta'])
    assert.throws(() => validateRelease(tag, pkg, lock));
  assert.throws(() =>
    validateRelease('v2.1.1', { ...pkg, name: '@old/package' }, lock)
  );
  assert.throws(() =>
    validateRelease('v2.1.1', pkg, { ...lock, version: '2.1.2' })
  );
  assert.throws(() =>
    validateRelease('v2.1.1', pkg, {
>>>>>>> origin/develop
      ...lock,
      packages: { '': { ...pkg, name: 'wrong' } },
    })
  );
});
test('publisher requires the corporate identity', () => {
  validatePublisher('igor_ventionteams\n');
  assert.throws(() => validatePublisher('personal-account'));
});
test('bootstrap only accepts confirmed absence, never transport/authentication errors', async () => {
<<<<<<< HEAD
  await preflight('bootstrap', '1.2.3', registry(404));
  for (const status of [401, 403, 429, 500])
    await assert.rejects(preflight('bootstrap', '1.2.3', registry(status)));
  await assert.rejects(
    preflight('bootstrap', '1.2.3', async () => {
=======
  await preflight('bootstrap', '2.1.1', registry(404));
  for (const status of [401, 403, 429, 500])
    await assert.rejects(preflight('bootstrap', '2.1.1', registry(status)));
  await assert.rejects(
    preflight('bootstrap', '2.1.1', async () => {
>>>>>>> origin/develop
      throw new Error('network');
    })
  );
  await assert.rejects(
<<<<<<< HEAD
    preflight('bootstrap', '1.2.3', registry(200, { versions: {} }))
=======
    preflight('bootstrap', '2.1.1', registry(200, { versions: {} }))
>>>>>>> origin/develop
  );
});
test('trusted preflight rejects duplicate versions and incorrect ownership', async () => {
  const existing = {
    versions: {},
    maintainers: [{ name: 'igor_ventionteams' }],
  };
<<<<<<< HEAD
  await preflight('trusted', '1.2.3', registry(200, existing));
  await assert.rejects(
    preflight(
      'trusted',
      '1.2.3',
      registry(200, { ...existing, versions: { '1.2.3': {} } })
=======
  await preflight('trusted', '2.1.1', registry(200, existing));
  await assert.rejects(
    preflight(
      'trusted',
      '2.1.1',
      registry(200, { ...existing, versions: { '2.1.1': {} } })
>>>>>>> origin/develop
    )
  );
  await assert.rejects(
    preflight(
      'trusted',
<<<<<<< HEAD
      '1.2.3',
=======
      '2.1.1',
>>>>>>> origin/develop
      registry(200, { ...existing, maintainers: [] })
    )
  );
});
test('verification is bounded and cannot publish or republish', async () => {
  let calls = 0;
  await assert.rejects(
    verify(
<<<<<<< HEAD
      '1.2.3',
=======
      '2.1.1',
>>>>>>> origin/develop
      async () => {
        calls++;
        return { status: 404 };
      },
      async () => {}
    )
  );
  assert.equal(calls, 31);
  let propagationChecks = 0;
  await verify(
<<<<<<< HEAD
    '1.2.3',
=======
    '2.1.1',
>>>>>>> origin/develop
    async () => {
      propagationChecks++;
      return propagationChecks <= 6
        ? { status: 404 }
        : {
            status: 200,
            json: async () => ({
              ...pkg,
              dist: { tarball: 'https://registry.npmjs.org/archive.tgz' },
            }),
          };
    },
    async delay => {
      assert.equal(delay, 10000);
    }
  );
  assert.equal(propagationChecks, 7);
  await verify(
<<<<<<< HEAD
    '1.2.3',
=======
    '2.1.1',
>>>>>>> origin/develop
    registry(200, {
      ...pkg,
      dist: { tarball: 'https://registry.npmjs.org/archive.tgz' },
    })
  );
});
test('workflow is manual-only and validates the same archive before either publication path', () => {
  const fs = require('node:fs');
  const yaml = require('js-yaml');
  const workflow = yaml.load(
    fs.readFileSync('.github/workflows/publish.yml', 'utf8')
  );
  assert.deepEqual(Object.keys(workflow.on), ['workflow_dispatch']);
  assert.deepEqual(
    workflow.on.workflow_dispatch.inputs.authentication.options,
    ['trusted', 'bootstrap']
  );
  assert.equal(workflow.jobs.publish.permissions['id-token'], 'write');
  assert.deepEqual(workflow.on.workflow_dispatch.inputs.operation.options, [
    'publish',
    'verify',
  ]);
  assert.equal(workflow.jobs.publish.if, "inputs.operation == 'publish'");
  const verification = workflow.jobs.verify;
  assert.equal(verification.needs, 'publish');
  assert.match(verification.if, /always\(\)/);
  assert.match(verification.if, /inputs.operation == 'verify'/);
  assert.match(verification.if, /needs.publish.result == 'success'/);
  assert.deepEqual(verification.permissions, { contents: 'read' });
  assert.doesNotMatch(
    JSON.stringify(verification),
    /npm publish|secrets\.|NODE_AUTH_TOKEN|id-token/
  );
  assert.ok(
    verification.steps.some(step =>
      step.run?.includes('release-check.js verify "$VERSION"')
    )
  );
  assert.ok(
    verification.steps.some(step =>
      step.run?.includes('npx --yes "test-portal-integration-cli@$VERSION"')
    )
  );
  assert.equal(
    verification.steps.find(
      step => step.name === 'Checkout workflow verification tools'
    ).with.ref,
    undefined
  );
  assert.equal(
    verification.steps.find(step => step.name === 'Validate selected release')[
      'working-directory'
    ],
    'release-source'
  );

  const steps = workflow.jobs.publish.steps;
  const smoke = steps.findIndex(
    s => s.name === 'Smoke-test the release archive'
  );
  const publishes = steps.filter(s => s.run?.includes('npm publish'));
  assert.equal(publishes.length, 2);
  for (const step of publishes) {
    assert.ok(steps.indexOf(step) > smoke);
    assert.equal(step.env.ARCHIVE, '${{ steps.pack.outputs.archive }}');
    assert.match(step.run, /npm publish "\$ARCHIVE".*--ignore-scripts/);
    assert.doesNotMatch(step.run, /npm run build/);
  }
  const trusted = steps.find(s => s.id === 'trusted');
  assert.ok(!trusted.env.NODE_AUTH_TOKEN);
  assert.match(trusted.run, /unset NODE_AUTH_TOKEN NPM_TOKEN/);
  const bootstrap = steps.find(s => s.id === 'bootstrap');
  assert.ok(
    bootstrap.run.indexOf('release-check.js publisher') <
      bootstrap.run.indexOf('npm publish')
  );
  const validation = steps.find(s => s.name === 'Validate').run;
  for (const command of [
    'npm run format:check',
    'npm run typecheck',
    'npm run lint',
    'npm test -- --runInBand',
    'npm run clean',
    'npm run build',
  ])
    assert.ok(validation.includes(command));
});
test('source check requires an actual matching tag and commit, not a branch', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { execFileSync, spawnSync } = require('node:child_process');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-release-source-'));
  const script = path.resolve('scripts/release-check.js');
  const git = args => execFileSync('git', args, { cwd: temp, stdio: 'pipe' });
  const check = () =>
<<<<<<< HEAD
    spawnSync(process.execPath, [script, 'source', 'v1.2.3'], {
=======
    spawnSync(process.execPath, [script, 'source', 'v2.1.1'], {
>>>>>>> origin/develop
      cwd: temp,
      encoding: 'utf8',
    });
  try {
    fs.writeFileSync(path.join(temp, 'package.json'), JSON.stringify(pkg));
    fs.writeFileSync(
      path.join(temp, 'package-lock.json'),
      JSON.stringify(lock)
    );
    git(['init']);
    git(['add', '.']);
    git([
      '-c',
      'user.name=Release Test',
      '-c',
      'user.email=test@example.invalid',
      'commit',
      '-m',
      'fixture',
    ]);
<<<<<<< HEAD
    git(['branch', 'v1.2.3']);
    assert.notEqual(check().status, 0);
    git(['tag', 'v1.2.3']);
=======
    git(['branch', 'v2.1.1']);
    assert.notEqual(check().status, 0);
    git(['tag', 'v2.1.1']);
>>>>>>> origin/develop
    assert.equal(check().status, 0);
    fs.writeFileSync(path.join(temp, 'other'), 'next commit');
    git(['add', '.']);
    git([
      '-c',
      'user.name=Release Test',
      '-c',
      'user.email=test@example.invalid',
      'commit',
      '-m',
      'next',
    ]);
    assert.notEqual(check().status, 0);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
test('bootstrap rejects missing credentials and npm authentication rejection without publishing', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { spawnSync } = require('node:child_process');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-release-auth-'));
  const script = path.resolve('scripts/release-check.js');
  try {
    const env = { ...process.env, PATH: temp, NODE_AUTH_TOKEN: '' };
    assert.notEqual(
      spawnSync(process.execPath, [script, 'publisher'], { env }).status,
      0
    );
    fs.writeFileSync(
      path.join(temp, 'npm'),
      '#!/bin/sh\n[ "$1" = whoami ] || exit 99\nexit 1\n',
      { mode: 0o755 }
    );
    env.NODE_AUTH_TOKEN = 'fake-test-value';
    assert.notEqual(
      spawnSync(process.execPath, [script, 'publisher'], { env }).status,
      0
    );
    fs.writeFileSync(
      path.join(temp, 'npm'),
      '#!/bin/sh\n[ "$1" = whoami ] || exit 99\necho personal-account\n',
      { mode: 0o755 }
    );
    assert.notEqual(
      spawnSync(process.execPath, [script, 'publisher'], { env }).status,
      0
    );
    fs.writeFileSync(
      path.join(temp, 'npm'),
      '#!/bin/sh\n[ "$1" = whoami ] || exit 99\necho igor_ventionteams\n',
      { mode: 0o755 }
    );
    assert.equal(
      spawnSync(process.execPath, [script, 'publisher'], { env }).status,
      0
    );
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
test('public install step executes outside a matching source package with empty npm configuration', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { spawnSync } = require('node:child_process');
  const yaml = require('js-yaml');
  const workflow = yaml.load(
    fs.readFileSync('.github/workflows/publish.yml', 'utf8')
  );
  const step = workflow.jobs.verify.steps.find(s => s.id === 'install');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-workflow-install-'));
  try {
    const checkout = path.join(temp, 'checkout');
    const fixtureDir = path.join(checkout, 'release-source/examples');
    const runner = path.join(temp, 'runner');
    const bin = path.join(temp, 'bin');
    for (const dir of [fixtureDir, runner, bin])
      fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(checkout, 'package.json'), JSON.stringify(pkg));
    fs.writeFileSync(path.join(fixtureDir, 'playwright-example.json'), '{}');
    fs.writeFileSync(
      path.join(bin, 'npx'),
      `#!/usr/bin/env node
const fs = require('node:fs');
const assert = require('node:assert/strict');
assert.ok(!fs.existsSync('package.json'), 'npx must not run inside the source package');
assert.equal(fs.readFileSync(process.env.NPM_CONFIG_USERCONFIG, 'utf8'), '');
assert.equal(fs.readFileSync(process.env.NPM_CONFIG_GLOBALCONFIG, 'utf8'), '');
const args = process.argv.slice(2);
if (args.includes('--version')) console.log(process.env.VERSION);
else {
  assert.ok(fs.existsSync(args[args.indexOf('-i') + 1]));
  fs.writeFileSync(args[args.indexOf('-o') + 1], JSON.stringify({reportFormat:'CTRF',results:{tests:[{}]}}));
}
`,
      { mode: 0o755 }
    );
    const result = spawnSync('bash', ['-e', '-o', 'pipefail', '-c', step.run], {
      cwd: checkout,
      env: {
        ...process.env,
        PATH: `${bin}${path.delimiter}${process.env.PATH}`,
        GITHUB_WORKSPACE: checkout,
        RUNNER_TEMP: runner,
        VERSION: pkg.version,
      },
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(path.join(runner, 'converted.json')));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
