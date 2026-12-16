# 🧪 Test Portal Integration CLI

[![npm version](https://img.shields.io/npm/v/test-portal-integration-cli)](https://www.npmjs.com/package/test-portal-integration-cli)
[![Node.js](https://img.shields.io/node/v/test-portal-integration-cli)](https://www.npmjs.com/package/test-portal-integration-cli)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)

A CLI and Node.js library for converting test reports to CTRF (Common Test Report Format) and uploading them to Test Portal. Save reports locally, print them to stdout, or send them as multipart uploads with API-key authentication.

[Test Portal documentation](https://ventioninc.github.io/TestPortal-documentation/) covers setup, report uploads, integrations, and product workflows.

## ✨ Features

- 🔄 **Multi-framework support**: Jest, Playwright, Cypress, JUnit, Vitest, NUnit, Mocha, Pytest, TestNG
- 📊 **CTRF format**: Common Test Report Format for consistent structure
- 🚀 **CLI & Programmatic**: Use as command-line tool or Node.js library
- 🌐 **Webhook delivery**: Send reports to remote endpoints with retry logic
- 🔒 **Authentication**: Test Portal API keys (`X-API-Key`) and custom HTTP headers
- ⚡ **Fast & reliable**: Built with TypeScript for type safety
- 📝 **Detailed output**: Comprehensive test results with error details

## 🛠️ Development Setup

In a Git checkout, `npm install` automatically activates the versioned Husky
pre-commit hook. The guarded installer skips CI, production installs, installs
without development dependencies, and source trees without Git metadata. To
reactivate the hook in an existing clone, run `npm run prepare` and verify
`git config --local --get core.hooksPath` prints `.husky/_`.

The hook runs these non-interactive checks once each, in order:

1. `npm run typecheck`
2. `npm run lint`
3. `npm test -- --ci`

The hook is for this repository's development checkout. Installing the published
CLI package does not install Husky in a consumer project.

## 🚀 Installation

### Global Installation (CLI)

```bash
npm install -g test-portal-integration-cli
```

### Local Installation (Library)

```bash
npm install test-portal-integration-cli
```

### Direct execution (no installation required)

<<<<<<< HEAD
Replace `X.Y.Z` in version-pinned examples with the package version you want to use.

```bash
npx test-portal-integration-cli@X.Y.Z -i report.json -t playwright -o converted.json
=======
```bash
npx test-portal-integration-cli@2.1.1 -i report.json -t playwright -o converted.json
>>>>>>> origin/develop
```

Global installation exposes `test-portal-cli`. For a project-local installation,
use `npm exec -- test-portal-cli -i report.json -t playwright -o converted.json`.
Public npm installation requires no registry credentials.

## 📦 GitHub Actions Usage

Generate a supported report first, then convert and upload it:

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-node@v4
    with:
      node-version: '22'
  # Your existing test step generates report.json in Playwright JSON format.
  - name: Send test report
    env:
      TEST_PORTAL_URL: ${{ secrets.TEST_PORTAL_URL }}
      TEST_PORTAL_API_KEY: ${{ secrets.TEST_PORTAL_API_KEY }}
<<<<<<< HEAD
    run: npx --yes test-portal-integration-cli@X.Y.Z -i report.json -t playwright
=======
    run: npx --yes test-portal-integration-cli@2.1.1 -i report.json -t playwright
>>>>>>> origin/develop
```

## Migration from GitHub Packages

Replace `@vention-test-portal/test-portal-integration-cli` dependencies with
`test-portal-integration-cli` and update library imports to the unscoped name:

```bash
npm uninstall @vention-test-portal/test-portal-integration-cli
<<<<<<< HEAD
npm install test-portal-integration-cli@X.Y.Z
=======
npm install test-portal-integration-cli@2.1.1
>>>>>>> origin/develop
```

Remove the obsolete `@vention-test-portal:registry=https://npm.pkg.github.com`
entry from project/user npm configuration. Remove a GitHub Packages token entry
only if no other dependency uses it. Preserve unrelated registry settings and
`TEST_PORTAL_URL` / `TEST_PORTAL_API_KEY`. Existing installed `test-portal-cli`
commands keep the same options. The old GitHub Packages versions remain available.

## 📖 Usage

### Environment Configuration

Create a `.env` file in your project root to configure default webhook settings:

```bash
# Test Portal URL - Default webhook URL for sending test reports
TEST_PORTAL_URL=http://localhost:3001/api/v2/upload-ctrf-report-api-key

# Test Portal API Key - Used for authenticating webhook requests
TEST_PORTAL_API_KEY=your-api-key-here

# Optional: custom execution type and test environment for uploaded runs
EXECUTION_TYPE=release
TEST_ENVIRONMENT=develop
```

**Note:** When `TEST_PORTAL_URL` is set, the CLI will automatically send reports to this URL unless `--webhook` is explicitly provided. The `TEST_PORTAL_API_KEY` is automatically added as the `X-API-Key` header for all webhook requests.

`EXECUTION_TYPE` is written to `results.environment.executionType`. `TEST_ENVIRONMENT` is written to `results.environment.testEnvironment` (defaults to `ci` when a CI system is detected and the variable is unset).

```bash
EXECUTION_TYPE=release \
TEST_ENVIRONMENT=develop \
GITHUB_ACTIONS=true GITHUB_RUN_NUMBER=42 GITHUB_WORKFLOW=e2e \
<<<<<<< HEAD
npx test-portal-integration-cli@X.Y.Z -i examples/playwright-example.json -t playwright
=======
npx test-portal-integration-cli@2.1.1 -i examples/playwright-example.json -t playwright
>>>>>>> origin/develop
```

### CLI Examples

`--output` and `--stdout` control local output. A configured `TEST_PORTAL_URL`
still causes an upload; unset it and use a working directory without a `.env`
webhook setting when you only want local conversion. Without output options or
a webhook, the CLI writes `<input-basename>.unified.json` containing CTRF.

The `examples/` paths below refer to files in the GitHub checkout. When using the
npm package, supply paths to your own reports.

```bash
# Write Playwright results as CTRF (also uploads if a webhook is configured)
test-portal-cli -i examples/playwright-example.json -t playwright -o ctrf-report.json

# Send report to TEST_PORTAL_URL from .env (automatic)
test-portal-cli -i examples/playwright-example.json -t playwright

# Override .env webhook URL
test-portal-cli -i playwright-results.json -t playwright --webhook https://api.example.com/reports

# Print CTRF to stdout (also uploads if a webhook is configured)
test-portal-cli -i playwright-results.json -t playwright --stdout

# File output + webhook to .env URL
test-portal-cli -i playwright-results.json -t playwright -o ctrf-report.json
```

### Programmatic Usage

`convert()` returns a `UnifiedReport` with `stats` and `suites`. Its `output`,
`stdout`, and `webhook` options serialize that report as CTRF. The library uses
the supplied `webhook` option; the `TEST_PORTAL_URL` fallback and automatic
`.env` loading belong to the CLI.

```typescript
import { convert } from 'test-portal-integration-cli';

const report = await convert({
  input: './playwright-results.json',
  provider: 'playwright',
  output: './ctrf-report.json',
});

console.log('Conversion complete!', report);
```

## 🛠️ CLI Options

### Required Options

- `-i, --input <path>` - Path to source report file
- `-t, --type <provider>` - Provider type: jest, playwright, cypress, junit, vitest, nunit, mocha, pytest, testng

### Output Options

- `-o, --output <path>` - Write CTRF JSON to a file
- `--stdout` - Output to console instead of file

### Webhook Options

- `--webhook <url>` - Send report to webhook URL (defaults to `TEST_PORTAL_URL` env var)
- `--headers <json>` - Custom headers as JSON string
- `--method <method>` - HTTP method: POST, PUT, PATCH (default: POST)
- `--timeout <ms>` - Request timeout in milliseconds (default: 30000)
- `--retries <count>` - Total upload attempts, including the first (default: 3; use at least 1)
- `--retry-delay <ms>` - Delay between retries in milliseconds (default: 1000)
- `--verify-ssl` / `--no-verify-ssl` - SSL certificate verification

**Authentication:** The CLI automatically uses `TEST_PORTAL_API_KEY` from `.env` as the `X-API-Key` header for all webhook requests.

## 🔗 Advanced Webhook Usage

### Using Environment Variables (Recommended)

Set up your `.env` file once and all reports are automatically sent:

```bash
# .env
TEST_PORTAL_URL=https://test-portal.example.com/api/v2/upload-ctrf-report-api-key
TEST_PORTAL_API_KEY=your-api-key-here
```

```bash
# Reports are automatically sent to TEST_PORTAL_URL with API key authentication
test-portal-cli -i results.json -t playwright
```

### With Custom Headers

```bash
test-portal-cli -i results.json -t playwright \
  --webhook https://api.example.com/reports \
  --headers '{"X-Team": "qa", "X-Environment": "production"}'
```

**Note:** The `X-API-Key` header is automatically included from `TEST_PORTAL_API_KEY` env var.

### With Retry Configuration

```bash
test-portal-cli -i results.json -t playwright \
  --webhook https://api.example.com/reports \
  --retries 5 \
  --retry-delay 2000 \
  --timeout 60000
```

### Self-signed HTTPS endpoints

The CLI exposes `--no-verify-ssl`, but the current implementation fails before
sending a request when that option is used. Use an endpoint with a certificate
trusted by your Node.js environment. The option is retained for compatibility;
this release does not fix that limitation.

## 💻 Programmatic API

### Basic Conversion

```typescript
import { convert } from 'test-portal-integration-cli';

const report = await convert({
  input: './test-results.json',
  provider: 'playwright',
  output: './ctrf-report.json',
});
```

### With Webhook

```typescript
import { convert } from 'test-portal-integration-cli';

const report = await convert({
  input: './test-results.json',
  provider: 'playwright',
  webhook: {
    url: 'https://api.example.com/reports',
    headers: { 'X-API-Key': process.env.TEST_PORTAL_API_KEY! },
    retries: 3,
  },
});
```

### Advanced Usage

```typescript
import { Converter } from 'test-portal-integration-cli';

const converter = new Converter();

// Check available providers
console.log(converter.getAvailableProviders());
// ['playwright', 'cypress', 'jest', 'junit', 'vitest', 'nunit', 'mocha', 'pytest', 'testng']

// Convert with full options
await converter.convertAndSave({
  input: './test-results.json',
  provider: 'playwright',
  output: './ctrf-report.json',
  webhook: {
    url: 'https://api.example.com/webhook',
    method: 'PUT',
    timeout: 45000,
    retries: 5,
    retryDelay: 2000,
    headers: {
      'X-API-Key': 'your-key',
    },
  },
});
```

## 📋 Provider Support

| Framework  | Provider     | Expected input                                   |
| ---------- | ------------ | ------------------------------------------------ |
| Playwright | `playwright` | Playwright JSON report                           |
| Cypress    | `cypress`    | Mochawesome JSON with `stats` and `results`      |
| Jest       | `jest`       | Jest JSON report                                 |
| JUnit      | `junit`      | XML with `testsuite` or `testsuites`             |
| Vitest     | `vitest`     | Vitest JSON report                               |
| NUnit      | `nunit`      | NUnit XML report                                 |
| Mocha      | `mocha`      | Mocha JSON with `stats` and a flat `tests` array |
| Pytest     | `pytest`     | pytest-json-report JSON                          |
| TestNG     | `testng`     | TestNG XML (`testng-results.xml`)                |

Reports must match the provider's expected shape. Jest suite entries need
`testFilePath` and timing information (`perfStats.runtime`). The Cypress provider
reads top-level `results[].tests` and expects each test's `title` as an array;
flatten nested Mochawesome suites before conversion. See the
[Jest](https://ventioninc.github.io/TestPortal-documentation/docs/integrations/jest)
and [Cypress](https://ventioninc.github.io/TestPortal-documentation/docs/integrations/cypress)
guides for normalization examples, and compare converted test counts with the
source report.

## 📊 CTRF Output Format

Files, stdout reports, and webhook uploads use this shape (illustrative values):

```json
{
  "reportFormat": "CTRF",
  "specVersion": "0.0.0",
  "results": {
    "tool": { "name": "playwright" },
    "summary": {
      "tests": 1,
      "passed": 1,
      "failed": 0,
      "pending": 0,
      "skipped": 0,
      "other": 0,
      "start": 1767225600000,
      "stop": 1767225601500
    },
    "tests": [
      {
        "name": "chromium › should log in",
        "status": "passed",
        "duration": 1500,
        "suite": ["Login Tests"],
        "filePath": "tests/login.spec.ts",
        "rawStatus": "passed"
      }
    ],
    "environment": {}
  }
}
```

CTRF test statuses are `passed`, `failed`, `skipped`, `pending`, and `other`.
Unified `todo` maps to CTRF `pending`; `timeout` and `interrupted` map to `other`.
The original normalized status is kept in `rawStatus`. Test durations are in
milliseconds, and summary `start`/`stop` are Unix timestamps in milliseconds.
Available retry and error information is included when the provider supplies it.

Webhook requests send this JSON as a file named `ctrf-report.json` in the multipart
field `report`; receivers must accept multipart form data. The library's returned
`UnifiedReport` has a different shape, as described above.

## 🔧 Framework Specific Notes

### Playwright

- Supports retry attempts and flaky test detection
- Includes project information and browser details
- Maps unexpected status to failed

### Jest

- Includes coverage information when available
- Maps todo tests to todo status
- Aggregates assertion counts

### Cypress

- Supports mochawesome report format
- Converts test names, durations, statuses, and available errors
- Maps pending tests appropriately

### JUnit

- Supports both single testsuite and testsuites formats
- Maps errors to failed status
- Handles skipped tests correctly

### Pytest

- Supports pytest-json-report plugin format
- Maps xfailed (expected failures) to skipped status
- Maps xpassed (unexpected passes) to passed status
- Maps error outcomes to failed status
- Aggregates durations from setup/call/teardown stages
- Extracts errors from stage failures with traceback
- Groups tests by file into suites

### TestNG

- Supports standard TestNG XML output (`testng-results.xml`)
- Maps suites and classes to unified suites
- Filters out configuration methods (e.g., `@BeforeClass`)
- Captures exception details and stack traces

## 📝 Example Output

```bash
✅ Successfully converted ./results.json to unified format
✅ Successfully sent to webhook: https://api.example.com/reports
```

## 🚀 CI/CD Integration

### GitHub Actions

Use repository secrets to configure the Test Portal URL and API key:

```yaml
- name: Convert and Send Test Results
  env:
    TEST_PORTAL_URL: ${{ secrets.TEST_PORTAL_URL }}
    TEST_PORTAL_API_KEY: ${{ secrets.TEST_PORTAL_API_KEY }}
  run: |
<<<<<<< HEAD
    npx test-portal-integration-cli@X.Y.Z -i test-results.json -t playwright
=======
    npx test-portal-integration-cli@2.1.1 -i test-results.json -t playwright
>>>>>>> origin/develop
```

### With File Output

```yaml
- name: Convert and Save Test Results
  env:
    TEST_PORTAL_URL: ${{ secrets.TEST_PORTAL_URL }}
    TEST_PORTAL_API_KEY: ${{ secrets.TEST_PORTAL_API_KEY }}
  run: |
<<<<<<< HEAD
    npx test-portal-integration-cli@X.Y.Z -i test-results.json -t playwright \
=======
    npx test-portal-integration-cli@2.1.1 -i test-results.json -t playwright \
>>>>>>> origin/develop
      --output artifacts/ctrf-report.json

- name: Upload Test Results
  uses: actions/upload-artifact@v4
  with:
    name: test-results
    path: artifacts/ctrf-report.json
```

### GitLab CI

```yaml
test_report_conversion:
  variables:
    TEST_PORTAL_URL: $TEST_PORTAL_URL
    TEST_PORTAL_API_KEY: $TEST_PORTAL_API_KEY
  script:
<<<<<<< HEAD
    - npx test-portal-integration-cli@X.Y.Z -i test-results.json -t playwright
=======
    - npx test-portal-integration-cli@2.1.1 -i test-results.json -t playwright
>>>>>>> origin/develop
```

## 🛠️ Development

```bash
git clone https://github.com/VENTIONINC/TestPortal-cli.git
cd TestPortal-cli
npm install

# Copy .env.example to .env and configure
cp .env.example .env

# Build the project
npm run build

# Run tests
npm test

# Run CLI in development mode (without building)
npm run dev -- -i examples/vitest-report-with-env.json -t vitest -o output.json

# Run CLI after building
node dist/cli.js -i examples/vitest-report-with-env.json -t vitest -o output.json
```

For information on how to release new versions, see [docs/RELEASING.md](docs/RELEASING.md).

## 📋 Requirements

- Node.js >= 18.0.0
- TypeScript for development; the published package includes compiled JavaScript and type declarations

## 🐛 Troubleshooting

### Common Issues

1. **File not found**: Ensure the input file path is correct
2. **Invalid format**: Verify the provider type matches your test framework
3. **Webhook failures**: Check the upload URL, API key, receiver response, and logs. A failed upload is logged as `Webhook failed`; conversion can still return successfully and the CLI can exit with code 0.
4. **SSL errors**: Use a certificate trusted by your Node.js environment; see the self-signed HTTPS limitation above.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

Use `npm run new:file -- <path>` when creating a new supported source file so
the standard Apache 2.0 header is applied automatically.

To backfill the standard Apache 2.0 header across existing supported files in
`src` and `tests`, run `npm run headers:add`.

## 📄 License

This project is licensed under the Apache License 2.0. See [LICENSE](LICENSE)
for the full text and [NOTICE](NOTICE) for the project copyright notice.

## 🔗 Links

- [Create an issue](https://github.com/VENTIONINC/TestPortal-cli/issues)
- [View existing issues](https://github.com/VENTIONINC/TestPortal-cli/issues)
- [Test Portal documentation](https://ventioninc.github.io/TestPortal-documentation/)

## 🙏 Acknowledgments

- TypeScript community for excellent tooling
- Test framework maintainers for consistent reporting formats
