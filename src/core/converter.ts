// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { promises as fs } from 'fs';
import { resolve } from 'path';
import { UnifiedReport } from '@/types/unified-report';
import { ConvertOptions } from '@/types/providers';
import { ProviderRegistry } from '@/core/provider-registry';
import { HttpClient } from '@/utils/http-client';
import { convertUnifiedToCTRF } from '@/utils/ctrf-converter';

import { uploadError } from '@/utils/upload-error';
import { WebhookConfig } from '@/types/webhook';

export class Converter {
  private providers: ProviderRegistry;
  private httpClient: HttpClient;

  constructor() {
    this.providers = new ProviderRegistry();
    this.httpClient = new HttpClient();
  }

  async convert(options: ConvertOptions): Promise<UnifiedReport> {
    const { input, provider } = options;

    await this.validateInputFile(input);

    const providerInstance = this.providers.getProvider(provider);
    if (!providerInstance) {
      throw new Error(`Unsupported provider: ${provider}`);
    }

    const isValid = await providerInstance.validate(input);
    if (!isValid) {
      throw new Error(`Invalid ${provider} format in file: ${input}`);
    }

    const unifiedReport = await providerInstance.convert(input);

    return unifiedReport;
  }

  async convertAndSave(options: ConvertOptions): Promise<UnifiedReport> {
    return this.save(options, false);
  }

  /** @internal */
  async convertForCli(options: ConvertOptions): Promise<UnifiedReport> {
    return this.save(options, true);
  }

  private async save(
    options: ConvertOptions,
    required: boolean
  ): Promise<UnifiedReport> {
    const unifiedReport = await this.convert(options);

    const webhookPromise = options.webhook
      ? this.sendWebhook(unifiedReport, options.webhook, required)
      : Promise.resolve();

    const outputPromise = this.handleOutput(unifiedReport, options);

    const [webhookResult, outputResult] = await Promise.allSettled([
      webhookPromise,
      outputPromise,
    ]);

    if (required && webhookResult.status === 'rejected') {
      const local =
        outputResult.status === 'rejected'
          ? ' Local output failed: ' + outputResult.reason.message
          : '';
      throw new Error('Upload failed: ' + webhookResult.reason.message + local);
    }

    if (outputResult.status === 'rejected') {
      throw outputResult.reason;
    }

    if (webhookResult.status === 'rejected') {
      console.error('❌ Webhook failed:', webhookResult.reason.message);
    } else if (!required && options.webhook) {
      console.log('✅ Successfully sent to webhook:', options.webhook.url);
    }

    return unifiedReport;
  }

  private async handleOutput(
    report: UnifiedReport,
    options: ConvertOptions
  ): Promise<void> {
    // Convert to CTRF format for output
    const ctrfReport = await convertUnifiedToCTRF(report);

    if (options.stdout) {
      console.log(JSON.stringify(ctrfReport, null, 2));
    } else if (options.output) {
      const output = this.resolveOutputPath(options);
      await fs.writeFile(output, JSON.stringify(ctrfReport, null, 2), 'utf8');
    } else if (!options.webhook) {
      // No webhook configured and no explicit output - fallback to file
      const output = this.resolveOutputPath(options);
      await fs.writeFile(output, JSON.stringify(ctrfReport, null, 2), 'utf8');
    }
    // If webhook is configured but no output/stdout specified, skip file output
  }

  private async sendWebhook(
    report: UnifiedReport,
    config: WebhookConfig,
    required: boolean
  ): Promise<void> {
    const response = await this.httpClient
      .sendWebhook(report, config)
      .catch(error => {
        if (required) throw new Error('Request failed');
        throw error;
      });

    if (!response.success) {
      if (required) throw new Error(uploadError(response, config));
      throw new Error(
        response.error || `HTTP ${response.status}: ${response.statusText}`
      );
    }
  }

  private async validateInputFile(inputPath: string): Promise<void> {
    try {
      const stats = await fs.stat(inputPath);
      if (!stats.isFile()) {
        throw new Error(`Input path is not a file: ${inputPath}`);
      }
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        throw new Error(`Input file not found: ${inputPath}`);
      }
      throw error;
    }
  }

  private resolveOutputPath(options: ConvertOptions): string {
    if (options.output) {
      return resolve(options.output);
    }

    const inputPath = resolve(options.input);
    const ext = inputPath.endsWith('.json') ? '.unified.json' : '.unified.json';
    return inputPath.replace(/\.[^/.]+$/, ext);
  }

  getAvailableProviders(): string[] {
    return this.providers.getAvailableProviders();
  }
}
