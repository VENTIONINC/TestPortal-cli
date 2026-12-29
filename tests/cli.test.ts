// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { createProgram } from '@/cli';
import { Converter } from '@/core/converter';
import { UnifiedReport } from '@/types/unified-report';

describe('CLI', () => {
  const originalEnv = process.env;
  const report: UnifiedReport = {
    id: 'report-1',
    framework: 'playwright',
    stats: {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0,
      startTime: '2026-05-10T10:00:00.000Z',
    },
    suites: [],
    createdAt: '2026-05-10T10:00:00.000Z',
  };

  let converter: Converter;

  beforeEach(() => {
    process.env = { ...originalEnv };
    converter = {
      getAvailableProviders: jest.fn().mockReturnValue(['playwright']),
      convertForCli: jest.fn().mockResolvedValue(report),
    } as unknown as Converter;
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.exitCode = 0;
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('should parse conversion and webhook options into converter options', async () => {
    const program = createProgram(converter);

    await program.parseAsync([
      'node',
      'cli',
      '--input',
      'input.json',
      '--type',
      'playwright',
      '--output',
      'output.json',
      '--stdout',
      '--webhook',
      'https://example.com/webhook',
      '--headers',
      '{"X-Team":"qa"}',
      '--method',
      'PUT',
      '--timeout',
      '5000',
      '--retries',
      '2',
      '--retry-delay',
      '50',
      '--no-verify-ssl',
    ]);

    expect(converter.convertForCli).toHaveBeenCalledWith({
      input: 'input.json',
      output: 'output.json',
      provider: 'playwright',
      stdout: true,
      webhook: {
        url: 'https://example.com/webhook',
        method: 'PUT',
        timeout: 5000,
        retries: 2,
        retryDelay: 50,
        verifySSL: false,
        headers: {
          'X-Team': 'qa',
        },
      },
    });
  });

  it('should use TEST_PORTAL_URL as webhook fallback', async () => {
    process.env.TEST_PORTAL_URL = 'https://example.com/from-env';
    const program = createProgram(converter);

    await program.parseAsync([
      'node',
      'cli',
      '--input',
      'input.json',
      '--type',
      'playwright',
    ]);

    expect(converter.convertForCli).toHaveBeenCalledWith(
      expect.objectContaining({
        webhook: expect.objectContaining({
          url: 'https://example.com/from-env',
        }),
      })
    );
  });

  it('should report invalid header JSON and exit without conversion', async () => {
    const program = createProgram(converter);

    await program.parseAsync([
      'node',
      'cli',
      '--input',
      'input.json',
      '--type',
      'playwright',
      '--webhook',
      'https://example.com/webhook',
      '--headers',
      '{bad-json',
    ]);

    expect(console.error).toHaveBeenCalledWith(
      '❌ Error:',
      'Invalid JSON format for headers'
    );
    expect(converter.convertForCli).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  it('should report conversion failures and exit non-zero', async () => {
    jest
      .spyOn(converter, 'convertForCli')
      .mockRejectedValueOnce(new Error('conversion failed'));

    const program = createProgram(converter);

    await program.parseAsync([
      'node',
      'cli',
      '--input',
      'input.json',
      '--type',
      'playwright',
    ]);

    expect(console.error).toHaveBeenCalledWith(
      '❌ Error:',
      'conversion failed'
    );
    expect(process.exitCode).toBe(1);
  });
});
