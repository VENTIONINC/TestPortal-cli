// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { execFile } from 'child_process';
import { createServer } from 'http';
import { once } from 'events';
import { join } from 'path';
import {
  cleanupTempDir,
  createTempDir,
  readCTRFReport,
  writePlaywrightFixture,
} from './test-utils';

it('checks CLI delivery and preserved reports across retries', async () => {
  const dir = await createTempDir('delivery');
  let attempts = 0;
  const server = createServer((req, res) => {
    req.resume();
    attempts++;
    switch (req.url?.split('?')[0]) {
      case '/timeout':
        return;
      case '/recover':
        if (attempts === 1) {
          res.writeHead(503).end('temporary');
          return;
        }
        break;
      case '/reject':
        res
          .writeHead(422)
          .end(JSON.stringify({ message: 'Missing project ID' }));
        return;
      case '/api':
        res
          .writeHead(401)
          .end(
            'Access denied; apiXYZ123; api-secret; Bearer private-token; custom-secret; ' +
              req.url
          );
        return;
      default:
        break;
    }
    res.end('ok');
  });
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string')
      throw new Error('Missing port');
    const base = 'http://127.0.0.1:' + address.port;
    const input = await writePlaywrightFixture(dir, 'passing.json');
    async function run(path: string, code: number, ...args: string[]) {
      attempts = 0;
      const env = {
        ...process.env,
        TEST_PORTAL_URL: path === '/timeout' ? base + path : '',
        TEST_PORTAL_API_KEY: 'api-secret',
        NO_PROXY: '127.0.0.1',
      };
      const endpoint =
        path && !env.TEST_PORTAL_URL ? ['--webhook', base + path] : [];
      const result = await new Promise<{
        stdout: string;
        stderr: string;
        exit: number | string;
      }>(resolve => {
        execFile(
          process.execPath,
          [
            join(__dirname, '../dist/cli.js'),
            '-i',
            input,
            '-t',
            'playwright',
            '--retries',
            '2',
            '--retry-delay',
            '1',
            '--timeout',
            '250',
            '--headers',
            '{"Authorization":"Bearer apiXYZ123","X-Test":"custom-secret"}',
            ...endpoint,
            ...args,
          ],
          { cwd: dir, env, timeout: 5000 },
          (err, stdout, stderr) =>
            resolve({ exit: err?.code ?? 0, stdout, stderr })
        );
      });
      expect(result.stdout + result.stderr).not.toMatch(
        /XYZ123|api-secret|private-token|custom-secret|query-secret|Successfully sent/
      );
      expect(result.exit).toBe(code);
      expect(result.stderr.match(/Upload failed/g) ?? []).toHaveLength(code);
      return result;
    }
    const file = join(dir, 'saved.json');
    expect((await run('/reject', 1, '-o', file)).stderr).toContain(
      '422: Missing project ID'
    );
    expect(attempts).toBe(2);
    expect((await readCTRFReport(file)).results.summary.passed).toBe(1);
    expect((await run('/api?key=query-secret', 1)).stderr).toContain(
      '401: Access denied'
    );
    const timeout = await run('/timeout', 1, '--stdout');
    expect(timeout.stderr).toContain('timed out');
    expect(JSON.parse(timeout.stdout).results.summary.passed).toBe(1);
    await run('/recover', 0);
    expect(attempts).toBe(2);
    await run('/ok', 0);
    expect(attempts).toBe(1);
    await run('', 0);
    expect(
      (await readCTRFReport(join(dir, 'passing.unified.json'))).results.summary
        .passed
    ).toBe(1);
    await new Promise<void>(resolve => server.close(() => resolve()));
    expect((await run('/closed', 1)).stderr).toContain('Connection refused');
  } finally {
    if (server.listening) server.close();
    await cleanupTempDir(dir);
  }
}, 20000);
