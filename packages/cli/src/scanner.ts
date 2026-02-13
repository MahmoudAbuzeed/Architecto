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
  /** Full content for architecturally critical files (schema, infra, config, entry-points) */
  keyFiles: {
    path: string;
    category: string;
    content: string;
    lineCount: number;
  }[];
  /** Signatures only (imports + class/method declarations) for services/controllers/etc. */
  signatures: {
    path: string;
    category: string;
    signature: string;
    lineCount: number;
  }[];
  /** Files detected but not included in detail (just paths + categories) */
  fileIndex: {
    path: string;
    category: string;
  }[];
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
    keyFilesIncluded: number;
    signatureFilesIncluded: number;
    indexedFiles: number;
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

const MAX_KEY_FILES = 30;       // Full content: schema, infra, config, entry-points
const MAX_SIGNATURE_FILES = 60; // Signatures: services, controllers, middleware
const MAX_LINES_PER_FILE = 200; // For key files
const MAX_PAYLOAD_KB = 150;     // ~40K tokens — well within 200K context

// Categories that get FULL content (architecturally critical)
const FULL_CONTENT_CATEGORIES = new Set([
  'entry-point', 'schema', 'infrastructure', 'config', 'infra-client',
]);

// Categories that get SIGNATURES only (imports + class/method headers)
const SIGNATURE_CATEGORIES = new Set([
  'service', 'controller', 'middleware', 'guard', 'module',
]);

// Categories that only appear in the file index (no content)
const INDEX_ONLY_CATEGORIES = new Set([
  'dto', 'util', 'model', 'migration',
]);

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

type FileCategory =
  | 'entry-point' | 'service' | 'controller' | 'model'
  | 'middleware' | 'infra-client' | 'config' | 'schema'
  | 'migration' | 'infrastructure' | 'module' | 'guard'
  | 'dto' | 'util';

function categorizeFile(filePath: string): FileCategory | null {
  const lower = filePath.toLowerCase();
  const base = path.basename(lower);

  // Entry points
  if (/^(main|app|index|server)\.(ts|js|py|go|java|rb)$/.test(base)) return 'entry-point';

  // Infrastructure files
  if (/dockerfile|docker-compose|\.ya?ml$/.test(base) && lower.includes('.github')) return 'infrastructure';
  if (/dockerfile/i.test(base)) return 'infrastructure';
  if (/docker-compose/i.test(base)) return 'infrastructure';
  if (/\.(tf|hcl)$/.test(base)) return 'infrastructure';
  if (/jenkinsfile|\.gitlab-ci|bitbucket-pipelines/i.test(base)) return 'infrastructure';
  if (lower.includes('k8s/') || lower.includes('kubernetes/')) return 'infrastructure';

  // Config files
  if (/nginx.*\.conf$/.test(base)) return 'config';
  if (/\.env\.example$/.test(base)) return 'config';
  if (/tsconfig|jest\.config|webpack\.config|vite\.config|babel\.config/.test(base)) return 'config';
  if (base === 'package.json') return 'config';
  if (/requirements\.txt|go\.mod|pom\.xml|cargo\.toml|gemfile|pyproject\.toml/i.test(base)) return 'config';

  // Schema / migration
  if (base === 'schema.prisma' || lower.includes('prisma/schema')) return 'schema';
  if (lower.includes('migration') || lower.includes('migrations/')) return 'migration';

  // Source code categories by path pattern
  if (/\/(services?|usecases?|domain)\//i.test(lower)) return 'service';
  if (/\/(controllers?|routes?|handlers?|resolvers?|api)\//i.test(lower)) return 'controller';
  if (/\/(models?|entities?|schemas?|repositories?)\//i.test(lower)) return 'model';
  if (/\/(middleware|interceptors?|filters?)\//i.test(lower)) return 'middleware';
  if (/\/(guards?)\//i.test(lower)) return 'guard';
  if (/\/(modules?)\//i.test(lower) && base.includes('module')) return 'module';
  if (/\/(dtos?|dto)\//i.test(lower)) return 'dto';
  if (/\/(utils?|helpers?|lib)\//i.test(lower)) return 'util';

  // Infrastructure client detection by content keywords in filename
  const infraKeywords = ['redis', 'bull', 'rabbitmq', 'kafka', 'sqs', 'elasticsearch', 'grpc', 'queue', 'cache', 'socket'];
  if (infraKeywords.some(k => lower.includes(k))) return 'infra-client';

  return null;
}

// ─── Folder Tree Builder ────────────────────────────────────────────

function buildFolderTree(dir: string, maxDepth = 6, prefix = '', depth = 0): string {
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

// ─── Dependency File Parser ─────────────────────────────────────────

function detectFromDeps(dir: string): {
  frameworks: string[]; databases: string[]; queues: string[]; caching: string[];
  search: string[]; monitoring: string[]; auth: string[]; infra: string[];
} {
  const result = {
    frameworks: [] as string[], databases: [] as string[], queues: [] as string[],
    caching: [] as string[], search: [] as string[], monitoring: [] as string[],
    auth: [] as string[], infra: [] as string[],
  };

  // Try package.json
  const pkgPath = path.join(dir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
      for (const dep of Object.keys(allDeps)) {
        if (FRAMEWORK_PATTERNS[dep]) result.frameworks.push(FRAMEWORK_PATTERNS[dep]);
        if (DB_PATTERNS[dep]) result.databases.push(DB_PATTERNS[dep]);
        if (QUEUE_PATTERNS[dep]) result.queues.push(QUEUE_PATTERNS[dep]);
        if (CACHE_PATTERNS[dep]) result.caching.push(CACHE_PATTERNS[dep]);
        if (SEARCH_PATTERNS[dep]) result.search.push(SEARCH_PATTERNS[dep]);
        if (MONITORING_PATTERNS[dep]) result.monitoring.push(MONITORING_PATTERNS[dep]);
        if (AUTH_PATTERNS[dep]) result.auth.push(AUTH_PATTERNS[dep]);
        if (INFRA_PATTERNS[dep]) result.infra.push(INFRA_PATTERNS[dep]);
      }
    } catch { /* skip */ }
  }

  // Try requirements.txt
  const reqPath = path.join(dir, 'requirements.txt');
  if (fs.existsSync(reqPath)) {
    try {
      const reqs = fs.readFileSync(reqPath, 'utf-8').toLowerCase();
      if (reqs.includes('django')) result.frameworks.push('Django');
      if (reqs.includes('flask')) result.frameworks.push('Flask');
      if (reqs.includes('fastapi')) result.frameworks.push('FastAPI');
      if (reqs.includes('redis')) result.caching.push('Redis');
      if (reqs.includes('celery')) result.queues.push('Celery');
      if (reqs.includes('sqlalchemy')) result.databases.push('SQLAlchemy');
      if (reqs.includes('elasticsearch')) result.search.push('Elasticsearch');
      if (reqs.includes('sentry')) result.monitoring.push('Sentry');
    } catch { /* skip */ }
  }

  return result;
}

// ─── Signal Detection ───────────────────────────────────────────────

function detectSignals(dir: string, files: string[]): ProjectReport['signals'] {
  const fileSet = files.map(f => f.toLowerCase());
  const hasFile = (pattern: RegExp) => fileSet.some(f => pattern.test(f));

  // Folder pattern detection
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

  // API style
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

// ─── Signature Extractor ─────────────────────────────────────────────

/**
 * Extract architectural signatures from a source file:
 * imports, class declarations, method/function signatures, decorators.
 * This captures the "shape" of a file without the implementation details.
 */
function extractSignature(content: string, filePath: string): string {
  const lines = content.split('\n');
  const sig: string[] = [];
  const ext = path.extname(filePath).toLowerCase();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Always include imports
    if (/^import\s/.test(trimmed) || /^from\s/.test(trimmed) || /^const\s.*=\s*require/.test(trimmed)) {
      sig.push(line);
      continue;
    }

    // Decorators (NestJS @Controller, @Injectable, @Module, etc.)
    if (/^@\w+/.test(trimmed)) {
      sig.push(line);
      continue;
    }

    // Class declarations
    if (/^(export\s+)?(abstract\s+)?class\s/.test(trimmed)) {
      sig.push(line);
      continue;
    }

    // Method signatures in classes (TypeScript/JS)
    if (/^\s+(async\s+)?(private|protected|public|static)?\s*(async\s+)?\w+\s*\(/.test(line) &&
        !trimmed.startsWith('//') && !trimmed.startsWith('*')) {
      // Grab just the signature line (up to the opening brace)
      const methodSig = line.replace(/\{.*$/, '{...}');
      sig.push(methodSig);
      continue;
    }

    // Top-level function/const exports
    if (/^export\s+(async\s+)?function\s/.test(trimmed) || /^export\s+const\s/.test(trimmed)) {
      const fnSig = line.replace(/\{.*$/, '{...}').replace(/=>.*$/, '=> ...');
      sig.push(fnSig);
      continue;
    }

    // Interface / type declarations
    if (/^(export\s+)?(interface|type)\s/.test(trimmed)) {
      sig.push(line);
      // Include the next few lines for interface fields
      let j = i + 1;
      let braceCount = trimmed.includes('{') ? 1 : 0;
      while (j < lines.length && j < i + 15 && braceCount > 0) {
        sig.push(lines[j]);
        if (lines[j].includes('{')) braceCount++;
        if (lines[j].includes('}')) braceCount--;
        j++;
      }
      i = j - 1;
      continue;
    }

    // Python: class/def declarations
    if (ext === '.py' && (/^class\s/.test(trimmed) || /^(async\s+)?def\s/.test(trimmed) || /^\s+(async\s+)?def\s/.test(line))) {
      sig.push(line);
      continue;
    }

    // Go: func declarations
    if (ext === '.go' && /^func\s/.test(trimmed)) {
      sig.push(line.replace(/\{.*$/, '{...}'));
      continue;
    }
  }

  return sig.join('\n');
}

// ─── Main Scanner ───────────────────────────────────────────────────

export async function scanProject(dir: string, treeDepth = 6): Promise<ProjectReport> {
  const absDir = path.resolve(dir);
  const projectName = path.basename(absDir);

  // 1. Get all files
  const allFiles = await fg('**/*', {
    cwd: absDir,
    ignore: [...IGNORE_DIRS].map(d => `**/${d}/**`).concat(['**/.*/**', '**/*.lock']),
    onlyFiles: true,
    dot: false,
  });

  // Count directories
  const allDirs = await fg('**/', {
    cwd: absDir,
    ignore: [...IGNORE_DIRS].map(d => `**/${d}/**`),
    onlyDirectories: true,
    dot: false,
  });

  // 2. Build folder tree
  const folderTree = `${projectName}/\n${buildFolderTree(absDir, treeDepth)}`;

  // 3. Detect languages
  const languages = detectLanguages(allFiles);

  // 4. Detect dependencies
  const deps = detectFromDeps(absDir);
  // Also check subdirs for monorepo
  for (const sub of ['backend', 'server', 'api', 'frontend', 'client', 'web']) {
    const subDir = path.join(absDir, sub);
    if (fs.existsSync(subDir)) {
      const subDeps = detectFromDeps(subDir);
      deps.frameworks.push(...subDeps.frameworks);
      deps.databases.push(...subDeps.databases);
      deps.queues.push(...subDeps.queues);
      deps.caching.push(...subDeps.caching);
      deps.search.push(...subDeps.search);
      deps.monitoring.push(...subDeps.monitoring);
      deps.auth.push(...subDeps.auth);
      deps.infra.push(...subDeps.infra);
    }
  }

  // 5. Detect signals
  const signals = detectSignals(absDir, allFiles);

  // 6. Categorize and read source files
  const categorized: { path: string; category: string; priority: number }[] = [];

  for (const file of allFiles) {
    const ext = path.extname(file).toLowerCase();

    // Skip binary/media/test files
    if (IGNORE_EXTENSIONS.has(ext)) continue;
    if (/\.(spec|test|e2e)\.(ts|js|py|go|java)$/i.test(file)) continue;
    if (/\.(d\.ts|js\.map)$/.test(file)) continue;

    const category = categorizeFile(file);
    if (!category) continue;

    // Assign priority (lower = more important)
    const priorityMap: Record<string, number> = {
      'entry-point': 1, 'schema': 2, 'module': 3, 'config': 4,
      'infrastructure': 5, 'service': 6, 'controller': 7, 'infra-client': 8,
      'middleware': 9, 'guard': 10, 'model': 11, 'dto': 12, 'migration': 13, 'util': 14,
    };

    categorized.push({ path: file, category, priority: priorityMap[category] ?? 15 });
  }

  // Sort by priority
  categorized.sort((a, b) => a.priority - b.priority);

  // 7. Split files into three tiers
  const keyFiles: ProjectReport['keyFiles'] = [];
  const signatures: ProjectReport['signatures'] = [];
  const fileIndex: ProjectReport['fileIndex'] = [];
  let totalPayloadBytes = 0;
  let keyCount = 0;
  let sigCount = 0;

  for (const file of categorized) {
    if (totalPayloadBytes > MAX_PAYLOAD_KB * 1024) {
      // Over budget — everything else goes to index only
      fileIndex.push({ path: file.path, category: file.category });
      continue;
    }

    try {
      const fullPath = path.join(absDir, file.path);
      const raw = fs.readFileSync(fullPath, 'utf-8');
      const lines = raw.split('\n');

      if (FULL_CONTENT_CATEGORIES.has(file.category) && keyCount < MAX_KEY_FILES) {
        // Tier 1: Full content (truncated to MAX_LINES_PER_FILE)
        const truncated = lines.slice(0, MAX_LINES_PER_FILE).join('\n');
        const content = truncated.length > 10000
          ? truncated.slice(0, 10000) + '\n// ... truncated'
          : truncated;
        totalPayloadBytes += Buffer.byteLength(content, 'utf-8');
        keyFiles.push({ path: file.path, category: file.category, content, lineCount: lines.length });
        keyCount++;
      } else if (SIGNATURE_CATEGORIES.has(file.category) && sigCount < MAX_SIGNATURE_FILES) {
        // Tier 2: Signatures only
        const sig = extractSignature(raw, file.path);
        if (sig.trim()) {
          totalPayloadBytes += Buffer.byteLength(sig, 'utf-8');
          signatures.push({ path: file.path, category: file.category, signature: sig, lineCount: lines.length });
          sigCount++;
        } else {
          fileIndex.push({ path: file.path, category: file.category });
        }
      } else {
        // Tier 3: Index only
        fileIndex.push({ path: file.path, category: file.category });
      }
    } catch {
      fileIndex.push({ path: file.path, category: file.category });
    }
  }

  // 8. Build report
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
    keyFiles,
    signatures,
    fileIndex,
    signals,
    stats: {
      totalFiles: allFiles.length,
      totalDirectories: allDirs.length,
      keyFilesIncluded: keyFiles.length,
      signatureFilesIncluded: signatures.length,
      indexedFiles: fileIndex.length,
      payloadSizeKB: Math.round(totalPayloadBytes / 1024),
    },
  };
}
