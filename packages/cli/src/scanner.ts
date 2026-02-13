import fs from 'node:fs';
import path from 'node:path';
import fg from 'fast-glob';

// ─── Types ──────────────────────────────────────────────────────────

export interface ProjectReport {
  name: string;
  scannedAt: string;
  folderTree: string;
  techStack: {
    languages: string[];
    frameworks: string[];
    databases: string[];
    messageQueues: string[];
    caching: string[];
    search: string[];
    infrastructure: string[];
    monitoring: string[];
    auth: string[];
  };
  /** Parsed dependency names + versions from package.json / requirements.txt */
  dependencies: Record<string, Record<string, string>>;
  /** Full content of critical architecture files (schema, Docker, entry-points) */
  architectureFiles: {
    path: string;
    role: string;
    content: string;
  }[];
  /** Extracted API routes: method, path, guards */
  apiRoutes: {
    controller: string;
    prefix: string;
    routes: { method: string; path: string; guards: string[] }[];
  }[];
  /** Service dependency graph: what each service injects */
  dependencyGraph: {
    service: string;
    file: string;
    injects: string[];
  }[];
  /** File count per category */
  fileCounts: Record<string, number>;
  signals: {
    hasDocker: boolean;
    hasCICD: boolean;
    hasIaC: boolean;
    hasTests: boolean;
    hasMonitoring: boolean;
    hasAuth: boolean;
    hasMessageQueue: boolean;
    hasCaching: boolean;
    hasSearch: boolean;
    hasWebSockets: boolean;
    hasRateLimiting: boolean;
    hasErrorHandling: boolean;
    folderPattern: string;
    apiStyle: string;
  };
  stats: {
    totalFiles: number;
    totalDirectories: number;
    architectureFilesIncluded: number;
    payloadSizeKB: number;
  };
}

// ─── Constants ──────────────────────────────────────────────────────

const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '__pycache__',
  '.venv', 'venv', 'env', '.tox', 'target', 'vendor', '.gradle',
  'coverage', '.nyc_output', '.cache', '.parcel-cache', '.turbo',
]);

const IGNORE_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.bmp',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.mp3', '.mp4', '.wav', '.avi', '.mov',
  '.zip', '.tar', '.gz', '.rar', '.7z',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.lock', '.map', '.min.js', '.min.css',
]);

// Files we want FULL content for (critical for system design analysis)
const ARCHITECTURE_FILE_PATTERNS: { pattern: RegExp; role: string; maxLines: number }[] = [
  // Database schema
  { pattern: /schema\.prisma$/i, role: 'database-schema', maxLines: 500 },
  { pattern: /models?\.(py|rb)$/i, role: 'database-models', maxLines: 300 },
  { pattern: /schema\.(sql|graphql|gql)$/i, role: 'schema', maxLines: 300 },

  // Infrastructure
  { pattern: /^dockerfile$/i, role: 'docker', maxLines: 100 },
  { pattern: /docker-compose\.ya?ml$/i, role: 'docker-compose', maxLines: 150 },
  { pattern: /nginx.*\.conf$/i, role: 'nginx-config', maxLines: 100 },
  { pattern: /\.github\/workflows\/.*\.ya?ml$/i, role: 'ci-cd', maxLines: 150 },
  { pattern: /\.gitlab-ci\.ya?ml$/i, role: 'ci-cd', maxLines: 150 },
  { pattern: /\.(tf|hcl)$/i, role: 'infrastructure-as-code', maxLines: 200 },
  { pattern: /serverless\.ya?ml$/i, role: 'serverless-config', maxLines: 150 },
  { pattern: /k8s\/.*\.ya?ml$/i, role: 'kubernetes', maxLines: 150 },
  { pattern: /kubernetes\/.*\.ya?ml$/i, role: 'kubernetes', maxLines: 150 },

  // Entry points / module registration
  { pattern: /^(main|app|server|index)\.(ts|js)$/i, role: 'entry-point', maxLines: 80 },
  { pattern: /app\.module\.(ts|js)$/i, role: 'module-registration', maxLines: 80 },
  { pattern: /settings\.py$/i, role: 'app-config', maxLines: 100 },

  // Environment config (example only, not actual .env)
  { pattern: /\.env\.example$/i, role: 'env-template', maxLines: 50 },
];

// ─── Dependency Detection ───────────────────────────────────────────

const FRAMEWORK_PATTERNS: Record<string, string> = {
  '@nestjs/core': 'NestJS', 'express': 'Express', 'fastify': 'Fastify', 'koa': 'Koa',
  'next': 'Next.js', 'nuxt': 'Nuxt', 'react': 'React', 'vue': 'Vue', 'angular': 'Angular',
  'svelte': 'Svelte', 'django': 'Django', 'flask': 'Flask', 'fastapi': 'FastAPI',
  'spring-boot': 'Spring Boot', 'rails': 'Rails', 'laravel': 'Laravel',
  'gin': 'Gin', 'echo': 'Echo', 'fiber': 'Fiber',
};

const DB_PATTERNS: Record<string, string> = {
  'prisma': 'PostgreSQL (Prisma)', 'typeorm': 'TypeORM', 'sequelize': 'Sequelize',
  'mongoose': 'MongoDB (Mongoose)', 'mongodb': 'MongoDB', 'pg': 'PostgreSQL',
  'mysql2': 'MySQL', 'sqlite3': 'SQLite', 'knex': 'Knex',
  'drizzle-orm': 'Drizzle', 'sqlalchemy': 'SQLAlchemy',
};

const QUEUE_PATTERNS: Record<string, string> = {
  'bull': 'Bull (Redis Queue)', '@nestjs/bull': 'Bull (NestJS)', 'bullmq': 'BullMQ',
  'amqplib': 'RabbitMQ', 'kafkajs': 'Kafka', '@aws-sdk/client-sqs': 'AWS SQS',
  'celery': 'Celery', 'rq': 'Redis Queue (Python)',
};

const CACHE_PATTERNS: Record<string, string> = {
  'redis': 'Redis', 'ioredis': 'Redis (ioredis)', '@nestjs/cache-manager': 'Cache Manager',
  'memcached': 'Memcached', 'node-cache': 'In-Memory Cache',
};

const SEARCH_PATTERNS: Record<string, string> = {
  '@elastic/elasticsearch': 'Elasticsearch', 'elasticsearch': 'Elasticsearch',
  'algolia': 'Algolia', 'meilisearch': 'MeiliSearch', 'typesense': 'Typesense',
};

const MONITORING_PATTERNS: Record<string, string> = {
  'prom-client': 'Prometheus', '@sentry/node': 'Sentry', 'winston': 'Winston',
  'pino': 'Pino', 'datadog-metrics': 'Datadog', 'newrelic': 'New Relic',
  '@opentelemetry/api': 'OpenTelemetry',
};

const AUTH_PATTERNS: Record<string, string> = {
  'passport': 'Passport.js', '@nestjs/passport': 'Passport (NestJS)',
  'jsonwebtoken': 'JWT', '@nestjs/jwt': 'JWT (NestJS)',
  'bcrypt': 'bcrypt', 'oauth2-server': 'OAuth2',
  'next-auth': 'NextAuth', '@auth0/auth0-react': 'Auth0',
};

const INFRA_PATTERNS: Record<string, string> = {
  'docker': 'Docker', 'kubernetes': 'Kubernetes', 'terraform': 'Terraform',
  'aws-cdk': 'AWS CDK', 'serverless': 'Serverless Framework', 'pulumi': 'Pulumi',
};

// ─── File Category Detection ────────────────────────────────────────

function categorizeFile(filePath: string): string | null {
  const lower = filePath.toLowerCase();
  const base = path.basename(lower);

  if (/^(main|app|index|server)\.(ts|js|py|go|java|rb)$/.test(base)) return 'entry-point';
  if (/dockerfile/i.test(base) || /docker-compose/i.test(base)) return 'infrastructure';
  if (/\.(tf|hcl)$/.test(base) || /jenkinsfile|\.gitlab-ci|bitbucket-pipelines/i.test(base)) return 'infrastructure';
  if (lower.includes('k8s/') || lower.includes('kubernetes/')) return 'infrastructure';
  if (/nginx.*\.conf$/.test(base)) return 'config';
  if (/tsconfig|jest\.config|webpack\.config|vite\.config|babel\.config/.test(base)) return 'config';
  if (base === 'package.json') return 'config';
  if (/requirements\.txt|go\.mod|pom\.xml|cargo\.toml|gemfile|pyproject\.toml/i.test(base)) return 'config';
  if (base === 'schema.prisma' || lower.includes('prisma/schema')) return 'schema';
  if (lower.includes('migration') || lower.includes('migrations/')) return 'migration';
  if (/\/(services?|usecases?|domain)\//i.test(lower)) return 'service';
  if (/\/(controllers?|routes?|handlers?|resolvers?|api)\//i.test(lower)) return 'controller';
  if (/\/(models?|entities?|schemas?|repositories?)\//i.test(lower)) return 'model';
  if (/\/(middleware|interceptors?|filters?)\//i.test(lower)) return 'middleware';
  if (/\/(guards?)\//i.test(lower)) return 'guard';
  if (/\/(modules?)\//i.test(lower) && base.includes('module')) return 'module';
  if (/\/(dtos?|dto)\//i.test(lower)) return 'dto';
  if (/\/(utils?|helpers?|lib)\//i.test(lower)) return 'util';
  if (/\.(spec|test|e2e)\.(ts|js|py|go|java)$/i.test(base)) return 'test';
  if (lower.includes('.github/workflows/')) return 'ci-cd';

  const infraKeywords = ['redis', 'bull', 'rabbitmq', 'kafka', 'sqs', 'elasticsearch', 'grpc', 'queue', 'cache', 'socket'];
  if (infraKeywords.some(k => lower.includes(k))) return 'infra-client';

  return null;
}

// ─── Folder Tree Builder ────────────────────────────────────────────

function buildFolderTree(dir: string, maxDepth = 4, prefix = '', depth = 0): string {
  if (depth >= maxDepth) return '';

  let result = '';
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return '';
  }

  const filtered = entries
    .filter(e => !IGNORE_DIRS.has(e.name) && !e.name.startsWith('.'))
    .sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1;
      if (!a.isDirectory() && b.isDirectory()) return 1;
      return a.name.localeCompare(b.name);
    });

  for (let i = 0; i < filtered.length; i++) {
    const entry = filtered[i];
    const isLast = i === filtered.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const childPrefix = isLast ? '    ' : '│   ';

    result += `${prefix}${connector}${entry.name}\n`;

    if (entry.isDirectory()) {
      result += buildFolderTree(
        path.join(dir, entry.name), maxDepth, prefix + childPrefix, depth + 1,
      );
    }
  }

  return result;
}

// ─── Language Detection ─────────────────────────────────────────────

function detectLanguages(files: string[]): string[] {
  const extMap: Record<string, string> = {
    '.ts': 'TypeScript', '.tsx': 'TypeScript', '.js': 'JavaScript', '.jsx': 'JavaScript',
    '.py': 'Python', '.go': 'Go', '.java': 'Java', '.kt': 'Kotlin',
    '.rb': 'Ruby', '.rs': 'Rust', '.cs': 'C#', '.php': 'PHP',
    '.swift': 'Swift', '.scala': 'Scala', '.dart': 'Dart',
  };
  const langs = new Set<string>();
  for (const f of files) {
    const ext = path.extname(f).toLowerCase();
    if (extMap[ext]) langs.add(extMap[ext]);
  }
  return [...langs];
}

// ─── Dependency File Parser (with versions) ─────────────────────────

function parseDependencies(dir: string): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = {};

  // Find all package.json files (root + subdirs)
  const pkgPaths = [
    { label: path.basename(dir), file: path.join(dir, 'package.json') },
    ...['backend', 'server', 'api', 'frontend', 'client', 'web', 'packages'].flatMap(sub => {
      const subDir = path.join(dir, sub);
      if (!fs.existsSync(subDir)) return [];
      // Check direct subdir
      const direct = path.join(subDir, 'package.json');
      if (fs.existsSync(direct)) return [{ label: sub, file: direct }];
      // Check one level deeper for monorepo packages/*/
      try {
        return fs.readdirSync(subDir, { withFileTypes: true })
          .filter(e => e.isDirectory())
          .map(e => ({ label: `${sub}/${e.name}`, file: path.join(subDir, e.name, 'package.json') }))
          .filter(({ file }) => fs.existsSync(file));
      } catch { return []; }
    }),
  ];

  for (const { label, file } of pkgPaths) {
    try {
      const pkg = JSON.parse(fs.readFileSync(file, 'utf-8'));
      const deps: Record<string, string> = {};
      for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies } as Record<string, string>)) {
        deps[name] = version;
      }
      if (Object.keys(deps).length > 0) {
        result[label] = deps;
      }
    } catch { /* skip */ }
  }

  // Try requirements.txt
  const reqPath = path.join(dir, 'requirements.txt');
  if (fs.existsSync(reqPath)) {
    try {
      const lines = fs.readFileSync(reqPath, 'utf-8').split('\n').filter(l => l.trim() && !l.startsWith('#'));
      const deps: Record<string, string> = {};
      for (const line of lines) {
        const [name, version] = line.split(/[>=<~!]+/);
        deps[name.trim()] = version?.trim() || '*';
      }
      result['python'] = deps;
    } catch { /* skip */ }
  }

  return result;
}

function detectFromDeps(allDeps: Record<string, Record<string, string>>) {
  const result = {
    frameworks: [] as string[], databases: [] as string[], queues: [] as string[],
    caching: [] as string[], search: [] as string[], monitoring: [] as string[],
    auth: [] as string[], infra: [] as string[],
  };

  for (const deps of Object.values(allDeps)) {
    for (const dep of Object.keys(deps)) {
      if (FRAMEWORK_PATTERNS[dep]) result.frameworks.push(FRAMEWORK_PATTERNS[dep]);
      if (DB_PATTERNS[dep]) result.databases.push(DB_PATTERNS[dep]);
      if (QUEUE_PATTERNS[dep]) result.queues.push(QUEUE_PATTERNS[dep]);
      if (CACHE_PATTERNS[dep]) result.caching.push(CACHE_PATTERNS[dep]);
      if (SEARCH_PATTERNS[dep]) result.search.push(SEARCH_PATTERNS[dep]);
      if (MONITORING_PATTERNS[dep]) result.monitoring.push(MONITORING_PATTERNS[dep]);
      if (AUTH_PATTERNS[dep]) result.auth.push(AUTH_PATTERNS[dep]);
      if (INFRA_PATTERNS[dep]) result.infra.push(INFRA_PATTERNS[dep]);
    }
  }

  return result;
}

// ─── API Route Extraction ───────────────────────────────────────────

function extractApiRoutes(absDir: string, files: string[]): ProjectReport['apiRoutes'] {
  const controllers: ProjectReport['apiRoutes'] = [];

  const controllerFiles = files.filter(f => {
    const lower = f.toLowerCase();
    return lower.includes('controller') && (lower.endsWith('.ts') || lower.endsWith('.js'));
  });

  for (const file of controllerFiles) {
    try {
      const content = fs.readFileSync(path.join(absDir, file), 'utf-8');
      const lines = content.split('\n');

      // Extract @Controller prefix
      let prefix = '';
      const controllerMatch = content.match(/@Controller\(\s*['"`]([^'"`]*)['"`]\s*\)/);
      if (controllerMatch) prefix = controllerMatch[1];

      const routes: { method: string; path: string; guards: string[] }[] = [];
      let currentGuards: string[] = [];

      for (const line of lines) {
        const trimmed = line.trim();

        // Collect @UseGuards
        const guardMatch = trimmed.match(/@UseGuards\(([^)]+)\)/);
        if (guardMatch) {
          currentGuards = guardMatch[1].split(',').map(g => g.trim());
        }

        // Extract route decorators
        const routeMatch = trimmed.match(/@(Get|Post|Put|Patch|Delete|Head|Options|All)\(\s*['"`]?([^'"`)]*)['"`]?\s*\)/i);
        if (routeMatch) {
          routes.push({
            method: routeMatch[1].toUpperCase(),
            path: routeMatch[2] || '/',
            guards: [...currentGuards],
          });
          // Reset per-method guards (class-level guards persist)
          if (!trimmed.startsWith('@UseGuards')) currentGuards = [];
        }
      }

      if (routes.length > 0) {
        controllers.push({
          controller: path.basename(file, path.extname(file)),
          prefix,
          routes,
        });
      }
    } catch { /* skip */ }
  }

  // Also try Express-style routes
  if (controllers.length === 0) {
    const routeFiles = files.filter(f => {
      const lower = f.toLowerCase();
      return (lower.includes('route') || lower.includes('router')) && (lower.endsWith('.ts') || lower.endsWith('.js'));
    });

    for (const file of routeFiles) {
      try {
        const content = fs.readFileSync(path.join(absDir, file), 'utf-8');
        const routes: { method: string; path: string; guards: string[] }[] = [];
        const routeMatches = content.matchAll(/\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/gi);
        for (const m of routeMatches) {
          routes.push({ method: m[1].toUpperCase(), path: m[2], guards: [] });
        }
        if (routes.length > 0) {
          controllers.push({ controller: path.basename(file), prefix: '', routes });
        }
      } catch { /* skip */ }
    }
  }

  return controllers;
}

// ─── Service Dependency Graph ───────────────────────────────────────

function extractDependencyGraph(absDir: string, files: string[]): ProjectReport['dependencyGraph'] {
  const graph: ProjectReport['dependencyGraph'] = [];

  const serviceFiles = files.filter(f => {
    const lower = f.toLowerCase();
    return (lower.includes('service') || lower.includes('controller') || lower.includes('module'))
      && (lower.endsWith('.ts') || lower.endsWith('.js'))
      && !lower.includes('.spec.') && !lower.includes('.test.');
  });

  for (const file of serviceFiles) {
    try {
      const content = fs.readFileSync(path.join(absDir, file), 'utf-8');

      // Match constructor DI pattern: constructor(private someService: SomeService, ...)
      const constructorMatch = content.match(/constructor\s*\(([\s\S]*?)\)/);
      if (!constructorMatch) continue;

      const params = constructorMatch[1];
      const injects: string[] = [];

      // Match each injected dependency
      const paramMatches = params.matchAll(/(?:private|protected|public|readonly)\s+\w+\s*:\s*(\w+)/g);
      for (const m of paramMatches) {
        injects.push(m[1]);
      }

      // Also check @Inject() patterns
      const injectMatches = params.matchAll(/@Inject\(\s*['"`]?(\w+)['"`]?\s*\)/g);
      for (const m of injectMatches) {
        injects.push(m[1]);
      }

      if (injects.length > 0) {
        // Extract class name
        const classMatch = content.match(/class\s+(\w+)/);
        const serviceName = classMatch ? classMatch[1] : path.basename(file, path.extname(file));

        graph.push({ service: serviceName, file, injects });
      }
    } catch { /* skip */ }
  }

  return graph;
}

// ─── Signal Detection ───────────────────────────────────────────────

function detectSignals(files: string[]): ProjectReport['signals'] {
  const fileSet = files.map(f => f.toLowerCase());
  const hasFile = (pattern: RegExp) => fileSet.some(f => pattern.test(f));

  let folderPattern = 'flat';
  const hasControllers = fileSet.some(f => f.includes('/controllers/') || f.includes('/controller/'));
  const hasServices = fileSet.some(f => f.includes('/services/') || f.includes('/service/'));
  const hasModules = fileSet.some(f => f.includes('/modules/') || f.includes('.module.'));
  const hasDomain = fileSet.some(f => f.includes('/domain/'));
  const hasPorts = fileSet.some(f => f.includes('/ports/') || f.includes('/adapters/'));

  if (hasPorts) folderPattern = 'hexagonal';
  else if (hasModules && hasServices && hasControllers) folderPattern = 'feature-based';
  else if (hasControllers && hasServices) folderPattern = 'layered';
  else if (hasDomain) folderPattern = 'domain-driven';

  let apiStyle = 'REST';
  if (fileSet.some(f => f.includes('resolver') || f.includes('graphql'))) apiStyle = 'GraphQL';
  if (fileSet.some(f => f.includes('.proto') || f.includes('grpc'))) apiStyle = apiStyle === 'GraphQL' ? 'mixed' : 'gRPC';

  return {
    hasDocker: hasFile(/dockerfile/i) || hasFile(/docker-compose/i),
    hasCICD: hasFile(/\.github\/workflows/) || hasFile(/jenkinsfile/i) || hasFile(/\.gitlab-ci/i),
    hasIaC: hasFile(/\.tf$/) || hasFile(/serverless\.ya?ml/) || hasFile(/cdk\.json/),
    hasTests: hasFile(/\.(spec|test)\.(ts|js|py|go|java)$/i) || fileSet.some(f => f.includes('/test/') || f.includes('/tests/')),
    hasMonitoring: hasFile(/prometheus|grafana|datadog|sentry/i),
    hasAuth: hasFile(/auth|passport|guard|jwt/i),
    hasMessageQueue: hasFile(/queue|bull|rabbit|kafka|sqs/i),
    hasCaching: hasFile(/cache|redis/i),
    hasSearch: hasFile(/elasticsearch|algolia|search\.service/i),
    hasWebSockets: hasFile(/socket|websocket|gateway\.(ts|js)/i),
    hasRateLimiting: hasFile(/throttl|rate.?limit/i),
    hasErrorHandling: hasFile(/filter|exception|error.?handler/i),
    folderPattern,
    apiStyle,
  };
}

// ─── Architecture File Reader ───────────────────────────────────────

function readArchitectureFiles(absDir: string, files: string[]): ProjectReport['architectureFiles'] {
  const archFiles: ProjectReport['architectureFiles'] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const base = path.basename(file);

    for (const { pattern, role, maxLines } of ARCHITECTURE_FILE_PATTERNS) {
      // Match against basename or full path
      if (pattern.test(base) || pattern.test(file)) {
        if (seen.has(file)) continue;
        seen.add(file);

        try {
          const fullPath = path.join(absDir, file);
          const raw = fs.readFileSync(fullPath, 'utf-8');
          const lines = raw.split('\n');
          const truncated = lines.slice(0, maxLines).join('\n');
          archFiles.push({ path: file, role, content: truncated });
        } catch { /* skip */ }
        break;
      }
    }
  }

  return archFiles;
}

// ─── Main Scanner ───────────────────────────────────────────────────

export async function scanProject(dir: string, treeDepth = 4): Promise<ProjectReport> {
  const absDir = path.resolve(dir);
  const projectName = path.basename(absDir);

  // 1. Get all files
  const allFiles = await fg('**/*', {
    cwd: absDir,
    ignore: [...IGNORE_DIRS].map(d => `**/${d}/**`).concat(['**/.*/**', '**/*.lock']),
    onlyFiles: true,
    dot: false,
  });

  const allDirs = await fg('**/', {
    cwd: absDir,
    ignore: [...IGNORE_DIRS].map(d => `**/${d}/**`),
    onlyDirectories: true,
    dot: false,
  });

  // 2. Folder tree (reduced depth for compactness)
  const folderTree = `${projectName}/\n${buildFolderTree(absDir, treeDepth)}`;

  // 3. Languages
  const languages = detectLanguages(allFiles);

  // 4. Dependencies with versions
  const dependencies = parseDependencies(absDir);
  const deps = detectFromDeps(dependencies);

  // 5. Signals
  const signals = detectSignals(allFiles);

  // 6. Architecture files (full content for critical files only)
  const architectureFiles = readArchitectureFiles(absDir, allFiles);

  // 7. API routes (extracted from controllers/routes — no implementation code)
  const apiRoutes = extractApiRoutes(absDir, allFiles);

  // 8. Service dependency graph (just constructor injections)
  const dependencyGraph = extractDependencyGraph(absDir, allFiles);

  // 9. File counts per category
  const fileCounts: Record<string, number> = {};
  for (const file of allFiles) {
    const ext = path.extname(file).toLowerCase();
    if (IGNORE_EXTENSIONS.has(ext)) continue;

    const category = categorizeFile(file) || 'other';
    fileCounts[category] = (fileCounts[category] || 0) + 1;
  }

  // Calculate payload size
  let payloadBytes = 0;
  for (const f of architectureFiles) {
    payloadBytes += Buffer.byteLength(f.content, 'utf-8');
  }

  return {
    name: projectName,
    scannedAt: new Date().toISOString(),
    folderTree,
    techStack: {
      languages,
      frameworks: [...new Set(deps.frameworks)],
      databases: [...new Set(deps.databases)],
      messageQueues: [...new Set(deps.queues)],
      caching: [...new Set(deps.caching)],
      search: [...new Set(deps.search)],
      infrastructure: [...new Set(deps.infra)].concat(signals.hasDocker ? ['Docker'] : []),
      monitoring: [...new Set(deps.monitoring)],
      auth: [...new Set(deps.auth)],
    },
    dependencies,
    architectureFiles,
    apiRoutes,
    dependencyGraph,
    fileCounts,
    signals,
    stats: {
      totalFiles: allFiles.length,
      totalDirectories: allDirs.length,
      architectureFilesIncluded: architectureFiles.length,
      payloadSizeKB: Math.round(payloadBytes / 1024),
    },
  };
}
