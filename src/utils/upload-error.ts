// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { WebhookConfig, WebhookResponse } from '@/types/webhook';

export function uploadError(
  response: WebhookResponse,
  config: WebhookConfig
): string {
  if (!response.status) {
    if (response.statusText === 'Timeout') return 'Request timed out';
    switch (response.code) {
      case 'ECONNREFUSED':
        return 'Connection refused';
      case 'ENOTFOUND':
      case 'EAI_AGAIN':
        return 'DNS lookup failed';
      case 'ECONNRESET':
        return 'Connection reset';
      default:
        return 'Connection failed';
    }
  }

  const status = 'HTTP ' + response.status;
  const body: unknown = response.data;
  const fields =
    body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const url = new URL(config.url);
  const secrets = [
    process.env.TEST_PORTAL_API_KEY,
    ...Object.values(config.headers ?? {}),
    url.username,
    url.password,
    ...url.searchParams.values(),
    ...url.pathname.split('/'),
    url.hash.slice(1),
  ];
  for (const [name, value] of Object.entries(config.headers ?? {})) {
    if (/^(proxy-)?authorization$/i.test(name)) {
      secrets.push(value.trim().replace(/^\S+\s+/, ''));
    }
  }
  for (const value of [...secrets]) {
    if (!value) continue;
    try {
      secrets.push(decodeURIComponent(value));
    } catch {
      // Keep the original value for malformed percent escapes.
    }
  }

  for (const candidate of [fields.message, fields.error, fields.detail, body]) {
    if (typeof candidate !== 'string') continue;
    const reason = candidate.replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim();
    if (/^[<{[]/.test(reason)) continue;
    // Match against the original text so a shorter match cannot expose a suffix.
    const hidden = new Uint8Array(reason.length);
    for (const secret of new Set(secrets)) {
      if (!secret) continue;
      let start = reason.indexOf(secret);
      while (start !== -1) {
        hidden.fill(1, start, start + secret.length);
        start = reason.indexOf(secret, start + 1);
      }
    }
    const safe = reason
      .split('')
      .filter((_, index) => !hidden[index])
      .join('')
      .split(/[;,]/)
      .filter(
        part =>
          !/\/\/|@|[=?#]|api[-_ ]?key|authorization|bearer|basic\b|password|token|secret|cookie|credential|[\w-]{32}/i.test(
            part
          )
      )
      .join(',')
      .trim();
    if (safe) return status + ': ' + safe.slice(0, 200);
  }
  return status;
}
