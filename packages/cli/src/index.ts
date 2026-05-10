import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { scanProject } from './scanner.js';
import { submitReport, whoami, createCliCode, pollCliCode } from './api.js';
import { saveLogin, clearLogin, getToken, getApiUrl, readConfig, writeConfig } from './auth.js';

const program = new Command();

program
  .name('architecto-cli')
  .description('Deep-scan your codebase and get AI-powered architecture analysis')
  .version('0.1.0');

// ─── Helper: open URL in browser ────────────────────────────────────

async function openBrowser(url: string) {
  const { exec } = await import('node:child_process');
  const cmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
        ? 'start'
        : 'xdg-open';
  exec(`${cmd} ${url}`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── analyze ────────────────────────────────────────────────────────

program
  .command('analyze')
  .description('Scan the current project and submit for architecture analysis')
  .option('-d, --dir <path>', 'Directory to scan', '.')
  .option('--depth <number>', 'Folder tree depth', '6')
  .option('--no-open', 'Do not open browser after submission')
  .option('--ci', 'CI mode: output JSON, set exit code based on score threshold')
  .option('--threshold <number>', 'Minimum overall score (1-10) for CI pass (default: 5)', '5')
  .action(async (opts) => {
    const dir = opts.dir as string;
    const depth = parseInt(opts.depth as string, 10) || 6;
    const ciMode = opts.ci === true;
    const threshold = parseFloat(opts.threshold as string) || 5;

    // Check auth
    const token = getToken();
    if (!token) {
      if (ciMode) {
        console.error(JSON.stringify({ error: 'Not authenticated. Set ARCHITECTO_TOKEN environment variable.' }));
      } else {
        console.log(chalk.red('\n✗ Not authenticated. Run `architecto-cli login` first.\n'));
      }
      process.exit(1);
    }

    if (!ciMode) {
      console.log(chalk.bold('\n🔍 Architecto Deep Scanner\n'));
    }

    // Step 1: Scan
    const scanSpinner = ciMode ? null : ora('Scanning codebase...').start();
    let report;
    try {
      report = await scanProject(dir, depth);
      scanSpinner?.succeed(
        `Scanned ${chalk.cyan(report.stats.totalFiles)} files — ` +
        `${chalk.cyan(report.stats.architectureFilesIncluded)} arch files, ` +
        `${chalk.cyan(report.apiRoutes.reduce((s, c) => s + c.routes.length, 0))} API routes, ` +
        `${chalk.cyan(report.dependencyGraph.length)} services ` +
        `(${chalk.cyan(report.stats.payloadSizeKB + 'KB')} payload)`,
      );
    } catch (err: any) {
      if (ciMode) {
        console.error(JSON.stringify({ error: `Scan failed: ${err.message}` }));
      } else {
        scanSpinner?.fail(`Scan failed: ${err.message}`);
      }
      process.exit(1);
    }

    if (!ciMode) {
      // Show summary
      console.log(chalk.dim('\n── Detected Stack ──'));
      if (report.techStack.languages.length) console.log(`  Languages:   ${report.techStack.languages.join(', ')}`);
      if (report.techStack.frameworks.length) console.log(`  Frameworks:  ${report.techStack.frameworks.join(', ')}`);
      if (report.techStack.databases.length) console.log(`  Databases:   ${report.techStack.databases.join(', ')}`);
      if (report.techStack.messageQueues.length) console.log(`  Queues:      ${report.techStack.messageQueues.join(', ')}`);
      if (report.techStack.caching.length) console.log(`  Caching:     ${report.techStack.caching.join(', ')}`);
      if (report.techStack.auth.length) console.log(`  Auth:        ${report.techStack.auth.join(', ')}`);
      console.log(`  Architecture: ${report.signals.folderPattern} / ${report.signals.apiStyle}`);
      console.log('');

      // Confirm
      console.log(
        chalk.yellow(`⚠  Architecture metadata (${report.stats.payloadSizeKB}KB) `) +
        chalk.yellow('will be sent to the Architecto API for AI analysis.'),
      );
      console.log(chalk.dim('   Code is processed by Claude and not stored permanently.\n'));
    }

    // Step 2: Submit
    const submitSpinner = ciMode ? null : ora('Submitting to Architecto API...').start();
    try {
      const result = await submitReport(report);
      submitSpinner?.succeed('Analysis submitted successfully!');

      const config = readConfig();
      const baseUrl = (config.apiUrl ?? 'https://architecto.dev/api').replace('/api', '');
      const resultUrl = `${baseUrl}/analyze/${result.reportId}`;

      if (ciMode) {
        // CI mode: output structured JSON with scores
        const ciOutput = {
          reportId: result.reportId,
          sessionId: result.sessionId,
          url: resultUrl,
          scores: result.scores ?? null,
          overallScore: result.overallScore ?? null,
          threshold,
          pass: result.overallScore != null ? result.overallScore >= threshold : null,
          techStack: report.techStack,
          stats: report.stats,
        };
        console.log(JSON.stringify(ciOutput, null, 2));

        // Exit with non-zero if score is below threshold
        if (result.overallScore != null && result.overallScore < threshold) {
          process.exit(1);
        }
      } else {
        console.log(chalk.green(`\n✓ View your analysis at: ${chalk.bold(resultUrl)}\n`));

        // Open browser
        if (opts.open !== false) {
          await openBrowser(resultUrl);
        }
      }
    } catch (err: any) {
      if (ciMode) {
        console.error(JSON.stringify({ error: `Submission failed: ${err.message}` }));
      } else {
        submitSpinner?.fail(`Submission failed: ${err.message}`);
      }
      process.exit(1);
    }
  });

// ─── login ──────────────────────────────────────────────────────────

program
  .command('login')
  .description('Authenticate with Architecto via your browser')
  .option('-t, --token <jwt>', 'Directly provide a JWT token (skip browser flow)')
  .option('-u, --url <apiUrl>', 'Custom API URL')
  .action(async (opts) => {
    // If a custom URL is provided, save it first
    if (opts.url) {
      const config = readConfig();
      config.apiUrl = opts.url;
      writeConfig(config);
    }

    const apiUrl = getApiUrl();
    const baseUrl = apiUrl.replace('/api', '');

    // Direct token mode (fallback)
    if (opts.token) {
      const spinner = ora('Verifying token...').start();
      try {
        saveLogin(opts.token, opts.url);
        const user = await whoami();
        spinner.succeed(`Logged in as ${chalk.cyan(user.name)} (${user.email})`);
      } catch (err: any) {
        spinner.fail(`Login failed: ${err.message}`);
        clearLogin();
        process.exit(1);
      }
      return;
    }

    // ─── Browser-based device auth flow ─────────────────────────────

    console.log(chalk.bold('\n🔐 Architecto Login\n'));

    // Step 1: Get a code from the backend
    const codeSpinner = ora('Preparing login...').start();
    let code: string;
    let expiresIn: number;
    try {
      const result = await createCliCode(apiUrl);
      code = result.code;
      expiresIn = result.expiresInSeconds;
      codeSpinner.succeed('Ready!');
    } catch (err: any) {
      codeSpinner.fail(`Failed to start login: ${err.message}`);
      process.exit(1);
    }

    // Step 2: Show the code and open the browser
    const authUrl = `${baseUrl}/cli-auth?code=${code}`;

    console.log('');
    console.log(chalk.dim('  Your authorization code:'));
    console.log('');
    console.log(`    ${chalk.bold.cyan(code)}`);
    console.log('');
    console.log(chalk.dim(`  Opening browser to authorize...`));
    console.log(chalk.dim(`  ${authUrl}`));
    console.log('');

    await openBrowser(authUrl);

    // Step 3: Poll until approved or expired
    const pollSpinner = ora('Waiting for browser authorization...').start();
    const pollInterval = 2000; // 2 seconds
    const maxPollTime = expiresIn * 1000;
    const startTime = Date.now();
    // Surface persistent network errors instead of looking like a stuck
    // "still pending" indefinitely. Three consecutive failures is enough
    // signal that the API is unreachable rather than just a transient blip.
    const MAX_CONSECUTIVE_NETWORK_FAILURES = 3;
    let consecutiveFailures = 0;
    let lastErrorMessage = '';

    while (Date.now() - startTime < maxPollTime) {
      await sleep(pollInterval);

      try {
        const result = await pollCliCode(apiUrl, code);
        consecutiveFailures = 0;

        if (result.status === 'approved' && result.accessToken) {
          // Save the token
          saveLogin(result.accessToken, opts.url);
          pollSpinner.succeed(
            `Logged in as ${chalk.cyan(result.userName)} (${result.userEmail})`,
          );
          console.log(chalk.green('\n✓ Authentication saved. You can now use `architecto analyze`.\n'));
          return;
        }

        if (result.status === 'expired') {
          pollSpinner.fail('Authorization expired. Please try again.');
          process.exit(1);
        }

        // Still pending — keep polling
      } catch (err: unknown) {
        consecutiveFailures += 1;
        lastErrorMessage = err instanceof Error ? err.message : String(err);
        if (consecutiveFailures >= MAX_CONSECUTIVE_NETWORK_FAILURES) {
          pollSpinner.fail(
            `Cannot reach Architecto API at ${apiUrl}: ${lastErrorMessage}`,
          );
          process.exit(1);
        }
      }
    }

    pollSpinner.fail('Authorization timed out. Please try again.');
    process.exit(1);
  });

// ─── logout ─────────────────────────────────────────────────────────

program
  .command('logout')
  .description('Remove saved credentials')
  .action(() => {
    clearLogin();
    console.log(chalk.green('✓ Logged out successfully.'));
  });

// ─── whoami ─────────────────────────────────────────────────────────

program
  .command('whoami')
  .description('Show current authenticated user')
  .action(async () => {
    try {
      const user = await whoami();
      console.log(`${chalk.cyan(user.name)} (${user.email})`);
    } catch (err: any) {
      console.log(chalk.red(err.message));
      process.exit(1);
    }
  });

// ─── config ─────────────────────────────────────────────────────────

program
  .command('config')
  .description('Show or set configuration')
  .option('--api-url <url>', 'Set API URL')
  .action((opts) => {
    const config = readConfig();
    if (opts.apiUrl) {
      config.apiUrl = opts.apiUrl;
      writeConfig(config);
      console.log(chalk.green(`✓ API URL set to ${opts.apiUrl}`));
    } else {
      console.log(JSON.stringify(config, null, 2));
    }
  });

program.parse();
