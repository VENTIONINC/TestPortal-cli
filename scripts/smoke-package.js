// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { execFileSync, execFile } = require('node:child_process');
const { promisify } = require('node:util');

async function main() {
  const archive = path.resolve(process.argv[2] || '');
  assert.ok(
    fs.statSync(archive).isFile(),
    'Pass the npm pack archive as an argument'
  );
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-package-'));
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) =>
        !/^(npm_config_|node_auth_token$|npm_token$|test_portal_|node_path$|node_options$)/i.test(
          key
        )
    )
  );
  Object.assign(env, {
    HOME: temp,
    NPM_CONFIG_USERCONFIG: path.join(temp, 'npmrc'),
    NPM_CONFIG_GLOBALCONFIG: path.join(temp, 'global-npmrc'),
    NPM_CONFIG_CACHE: process.env.TP_SMOKE_CACHE || path.join(temp, 'cache'),
    NPM_CONFIG_REGISTRY: 'https://registry.npmjs.org/',
    NO_PROXY: '127.0.0.1,localhost',
  });
  fs.writeFileSync(env.NPM_CONFIG_USERCONFIG, '');
  fs.writeFileSync(env.NPM_CONFIG_GLOBALCONFIG, '');
  const run = (command, args) =>
    execFileSync(command, args, {
      cwd: temp,
      env,
      encoding: 'utf8',
      timeout: 120000,
    });
  let server;
  try {
    const files = run('tar', ['-tzf', archive]).split('\n');
    for (const file of [
      'package.json',
      'dist/cli.js',
      'dist/index.js',
      'dist/index.d.ts',
      'README.md',
      'LICENSE',
      'NOTICE',
    ]) {
      assert.ok(
        files.includes(`package/${file}`),
        `Missing archive file: ${file}`
      );
    }
    assert.ok(
      !files.some(file => /^package\/(src|tests|node_modules)\//.test(file))
    );
    fs.writeFileSync(path.join(temp, 'package.json'), '{"private":true}');
    fs.copyFileSync(
      path.join(__dirname, '../examples/playwright-example.json'),
      path.join(temp, 'report.json')
    );
    run('npm', ['install', '--no-audit', '--no-fund', archive]);
    const installed = JSON.parse(
      fs.readFileSync(
        path.join(temp, 'node_modules/test-portal-integration-cli/package.json')
      )
    );
    assert.equal(installed.name, 'test-portal-integration-cli');
    assert.equal(installed.license, 'Apache-2.0');
    assert.deepEqual(installed.bin, { 'test-portal-cli': 'dist/cli.js' });
    assert.equal(installed.types, 'dist/index.d.ts');
    const cli = path.join(temp, 'node_modules/.bin/test-portal-cli');
    assert.equal(run(cli, ['--version']).trim(), installed.version);
    assert.match(run(cli, ['--help']), /Usage: test-portal-cli/);
    run('node', [
      '-e',
      "const {convert}=require('test-portal-integration-cli'); convert({input:'report.json',provider:'playwright'}).then(r=>{if(r.framework!=='playwright'||r.stats.total<1)process.exit(1)}).catch(e=>{console.error(e);process.exit(1)})",
    ]);
    run(cli, ['-i', 'report.json', '-t', 'playwright', '-o', 'converted.json']);
    const converted = JSON.parse(
      fs.readFileSync(path.join(temp, 'converted.json'))
    );
    assert.ok(converted.results.tests.length > 0);
    let received;
    server = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', chunk => chunks.push(chunk));
      req.on('end', () => {
        received = {
          headers: req.headers,
          body: Buffer.concat(chunks).toString(),
        };
        res.end('{}');
      });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    env.TEST_PORTAL_URL = `http://127.0.0.1:${server.address().port}/upload`;
    env.TEST_PORTAL_API_KEY = 'package-smoke-key';
    await promisify(execFile)(
      cli,
      ['-i', 'report.json', '-t', 'playwright', '--retries', '1'],
      { cwd: temp, env, timeout: 15000 }
    );
    assert.equal(received?.headers['x-api-key'], 'package-smoke-key');
    assert.match(
      received.headers['content-type'],
      /^multipart\/form-data; boundary=/
    );
    assert.match(received.body, /name="report"; filename="ctrf-report.json"/);
    const uploaded = JSON.parse(
      received.body
        .slice(received.body.indexOf('\r\n\r\n') + 4)
        .split('\r\n--')[0]
    );
    assert.ok(uploaded.results.tests.length > 0);
    delete env.TEST_PORTAL_URL;
    delete env.TEST_PORTAL_API_KEY;
    run('npm', [
      'install',
      '--global',
      '--prefix',
      path.join(temp, 'global'),
      '--no-audit',
      '--no-fund',
      archive,
    ]);
    assert.equal(
      run(path.join(temp, 'global/bin/test-portal-cli'), ['--version']).trim(),
      installed.version
    );
    run('npm', [
      'exec',
      '--yes',
      '--package',
      archive,
      '--',
      'test-portal-cli',
      '-i',
      'report.json',
      '-t',
      'playwright',
      '-o',
      'npx.json',
    ]);
    assert.ok(
      JSON.parse(fs.readFileSync(path.join(temp, 'npx.json'))).results.tests
        .length > 0
    );
    console.log(
      `Packed package passed: ${installed.name}@${installed.version} (local/global/npm exec, import, conversion, multipart upload)`
    );
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
