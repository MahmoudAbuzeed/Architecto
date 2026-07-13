import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, Loader2, Play, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LanguagePicker } from './LanguagePicker';
import { isArabic } from '@/lib/languages';
import { useJuice } from '@/hooks/useJuice';
import { staggerMenu, menuItem } from '@/lib/motion';
import type { TopicSearchResult, GeneratedTopic, LearnerProgress, LearnCategory } from '@/types';

interface TopicSearchBarProps {
  canGenerateTopics: boolean;
  isStarting: boolean;
  progress: LearnerProgress | null;
  category: LearnCategory | null;
  onSearch: (query: string) => Promise<TopicSearchResult | null>;
  onGenerate: (query: string) => Promise<GeneratedTopic | null>;
  onStartTopic: (slug: string) => void;
  onStartGeneratedTopic: (slug: string, language?: string) => void;
  /** Called when a free user tries to generate — parent shows the upgrade modal. */
  onUpgradeNeeded: () => void;
  generateError: string;
}

const DEFAULT_EXAMPLES = 'GraphQL federation, WebAssembly, RAFT consensus';

const CATEGORY_EXAMPLES: Partial<Record<LearnCategory, string>> = {
  SYSTEM_DESIGN: 'Rate limiter, Consistent hashing, URL shortener',
  DISTRIBUTED_SYSTEMS: 'RAFT consensus, Vector clocks, CRDTs',
  MICROSERVICES: 'Saga pattern, Service mesh, API gateway',
  EVENT_DRIVEN: 'Event sourcing, CQRS, Kafka streams',
  CLOUD_ARCHITECTURE: 'Multi-region failover, Blue-green deploys, VPC peering',
  API_DESIGN: 'GraphQL federation, REST pagination, gRPC streaming',
  DATABASE_DESIGN: 'Sharding strategies, Read replicas, Indexing tradeoffs',
  CACHING_STRATEGIES: 'Cache-aside, Write-through, TTL invalidation',
  MESSAGING_SYSTEMS: 'Kafka partitioning, RabbitMQ, Dead-letter queues',
  SERVERLESS: 'Cold starts, Lambda layers, Step Functions',

  FRONTEND: 'React Server Components, Web Vitals, Signals',
  REACT_ECOSYSTEM: 'Suspense, TanStack Query, Zustand patterns',
  WEB_PERFORMANCE: 'LCP optimization, Code splitting, Edge rendering',
  TYPESCRIPT: 'Conditional types, Template literals, Branded types',
  CSS_ARCHITECTURE: 'Container queries, Cascade layers, CSS-in-JS',
  GRAPHQL: 'Federation, DataLoader, Persisted queries',
  ACCESSIBILITY: 'ARIA patterns, Focus management, WCAG 2.2',
  REALTIME_WEB: 'WebSockets, SSE, WebRTC data channels',
  PWA: 'Service workers, App shell, Background sync',

  BACKEND: 'Idempotency keys, Bulk APIs, Webhook retries',
  DEVOPS: 'GitOps, Canary deploys, Drift detection',
  KUBERNETES: 'Operators, HPA, Pod disruption budgets',
  DOCKER: 'Multi-stage builds, BuildKit, Image scanning',
  TERRAFORM: 'Modules, Remote state, Drift management',
  SRE: 'SLOs, Error budgets, Postmortems',
  OBSERVABILITY: 'OpenTelemetry, Tracing, RED metrics',
  CI_CD: 'Pipeline caching, Blue-green, Trunk-based dev',

  MOBILE: 'Offline-first sync, Push notifications, Deep linking',
  IOS: 'SwiftUI, Combine, Async/await',
  ANDROID: 'Jetpack Compose, WorkManager, Coroutines',
  FLUTTER: 'Riverpod, Slivers, Platform channels',
  REACT_NATIVE: 'New architecture, Hermes, Reanimated',
  MOBILE_PERFORMANCE: 'Startup time, Jank detection, Memory leaks',

  AI_ML: 'RAG pipelines, Embeddings, Vector search',
  GENERATIVE_AI: 'Prompt engineering, RAG, Fine-tuning',
  NLP: 'Tokenization, Transformers, Named entity recognition',
  COMPUTER_VISION: 'CNNs, Object detection, Image segmentation',
  MLOPS: 'Model registry, Feature stores, A/B testing models',
  DEEP_LEARNING: 'Attention, Backprop, Regularization',
  DATA_SCIENCE: 'Feature engineering, Cross-validation, SHAP',
  BIG_DATA: 'Spark tuning, Data lakes, Parquet',
  DATA_ENGINEERING: 'Airflow DAGs, dbt models, CDC pipelines',

  SECURITY: 'Zero trust, OAuth PKCE, CSRF defense',
  SECURITY_TESTING: 'Fuzzing, OWASP top 10, SAST vs DAST',

  ALGORITHMS: 'Sliding window, Union-find, Topological sort',
  DATA_STRUCTURES: 'Tries, Skip lists, LRU cache',
  PROBLEM_SOLVING: 'Two pointers, Dynamic programming, Backtracking',
  DESIGN_PATTERNS: 'Strategy, Observer, Factory method',
  CONCURRENCY: 'Locks, Actors, Lock-free queues',
  DATABASES_FUNDAMENTALS: 'Isolation levels, Query plans, B-trees',
  COMPUTER_NETWORKS: 'TCP congestion, TLS handshake, HTTP/3',

  TESTING: 'Test pyramid, Mocking, Contract tests',
  TDD: 'Red-green-refactor, Test doubles, Outside-in TDD',
  AUTOMATION: 'Page object model, Flaky test triage, CI parallelism',

  UX_DESIGN: 'User flows, Heuristic evaluation, Journey maps',
  UI_DESIGN: 'Visual hierarchy, Color systems, Typography',
  DESIGN_SYSTEMS: 'Tokens, Component APIs, Theming',

  PRODUCT_STRATEGY: 'North star metrics, JTBD, Opportunity sizing',
  ROADMAPPING: 'Now-next-later, OKRs, RICE scoring',
  AB_TESTING: 'Sample size, Guardrails, Sequential testing',
  GROWTH: 'Activation loops, Funnel analysis, Retention curves',

  SCRUM_MASTER: 'Sprint ceremonies, Impediment removal, Velocity',
  AGILE_COACHING: 'Team health, Psychological safety, Coaching stances',
  KANBAN: 'WIP limits, Cycle time, Flow efficiency',
};

function getExamplesForCategory(category: LearnCategory | null): string {
  if (!category) return DEFAULT_EXAMPLES;
  return CATEGORY_EXAMPLES[category] ?? DEFAULT_EXAMPLES;
}

export function TopicSearchBar({
  canGenerateTopics,
  isStarting,
  progress,
  category,
  onSearch,
  onGenerate,
  onStartTopic,
  onStartGeneratedTopic,
  onUpgradeNeeded,
  generateError,
}: TopicSearchBarProps) {
  const { reduced } = useJuice();
  const examples = getExamplesForCategory(category);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TopicSearchResult | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTopic, setGeneratedTopic] = useState<GeneratedTopic | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [genLang, setGenLang] = useState(() => localStorage.getItem('preferred-learn-language') || 'en');
  const [genDialect, setGenDialect] = useState(() => localStorage.getItem('preferred-learn-dialect') || 'ar');

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setGeneratedTopic(null);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!value.trim()) {
      setSearchResults(null);
      return;
    }
    searchTimeout.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        const results = await onSearch(value.trim());
        setSearchResults(results);
      } catch {
        setSearchResults(null);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const handleGenerate = async () => {
    if (!query.trim()) return;
    // Free users see the generate affordance, but the action routes to upgrade.
    if (!canGenerateTopics) {
      onUpgradeNeeded();
      return;
    }
    try {
      setIsGenerating(true);
      const topic = await onGenerate(query.trim());
      setGeneratedTopic(topic);
    } catch {
      /* handled by parent */
    } finally {
      setIsGenerating(false);
    }
  };

  const effectiveLang = isArabic(genLang) ? genDialect : genLang;
  const hasResults = searchResults && query && !isSearching;
  const showDropdown = isFocused && (isSearching || hasResults || generatedTopic || generateError);

  const levelOrder: Record<string, number> = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
  const userLevel = progress?.profile.level || 'BEGINNER';

  return (
    <motion.div
      className="relative mb-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
    >
      <div
        className={`group relative overflow-hidden rounded-2xl p-px transition-shadow duration-200 ${
          canGenerateTopics
            ? isFocused
              ? 'shadow-lg shadow-violet-500/20'
              : 'shadow-md shadow-violet-500/10 hover:shadow-violet-500/15'
            : isFocused
              ? 'shadow-lg shadow-primary/5'
              : 'shadow-sm'
        }`}
      >
        {/* Moving light gradient that travels around the border */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,#c4b5fd_50deg,#7dd3fc_110deg,#f0abfc_170deg,transparent_220deg,transparent_360deg)] opacity-80"
          style={{ animation: 'border-spin 4s linear infinite' }}
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-2 rounded-[15px] bg-card/95 backdrop-blur-xl px-4 py-2.5 transition-all duration-200">
        {canGenerateTopics && (
          <div className="pointer-events-none absolute inset-0 rounded-[15px] bg-gradient-to-r from-violet-500/5 via-blue-500/5 to-transparent" />
        )}
        {canGenerateTopics ? (
          <Sparkles
            className={`relative h-4 w-4 shrink-0 transition-colors ${
              isFocused ? 'text-violet-500' : 'text-violet-500/70'
            }`}
          />
        ) : (
          <Search className={`h-4 w-4 shrink-0 transition-colors ${isFocused ? 'text-primary' : 'text-muted-foreground/50'}`} />
        )}
        <input
          type="text"
          placeholder={
            canGenerateTopics
              ? `Search or generate with AI... ${examples}`
              : `Search topics... ${examples}`
          }
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          className="relative flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/40"
        />
        {query.trim() && (
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="relative h-7 px-3 text-xs bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white border-0 rounded-xl shadow-sm gap-1"
          >
            {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {!isGenerating && 'Generate'}
            {!isGenerating && !canGenerateTopics && (
              <span className="rounded bg-white/20 px-1 text-[9px] font-semibold leading-tight">Pro+</span>
            )}
          </Button>
        )}
        </div>
      </div>

      {/* Results dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 z-50 rounded-xl border border-border/50 bg-card shadow-xl backdrop-blur-xl overflow-hidden"
          >
            {isSearching && (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Searching...
              </div>
            )}

            {hasResults && (
              <div className="max-h-[280px] overflow-y-auto">
                {searchResults.topics.length === 0 && searchResults.generatedTopics.length === 0 ? (
                  <div className="px-4 py-4">
                    <p className="text-sm text-muted-foreground mb-3">
                      No topic found for "{query}". Let AI build a lesson on it for you.
                    </p>
                    <Button
                      size="sm"
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      className="w-full h-8 text-xs bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white border-0 rounded-xl shadow-sm gap-1.5"
                    >
                      {isGenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {isGenerating ? 'Generating…' : `Generate "${query}" with AI`}
                      {!isGenerating && !canGenerateTopics && (
                        <span className="rounded bg-white/20 px-1 text-[9px] font-semibold leading-tight">Pro+</span>
                      )}
                    </Button>
                  </div>
                ) : (
                  <motion.div
                    variants={staggerMenu}
                    initial={reduced ? false : 'hidden'}
                    animate="visible"
                  >
                    {searchResults.topics.slice(0, 4).map((t) => (
                      <motion.button
                        variants={menuItem}
                        key={t.slug}
                        onClick={() => onStartTopic(t.slug)}
                        disabled={isStarting}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50 transition-colors text-left"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{t.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-[10px] py-0">{t.level}</Badge>
                            <span className="text-[11px] text-muted-foreground">{t.category.replace('_', ' ')}</span>
                          </div>
                        </div>
                        <Play className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </motion.button>
                    ))}
                    {searchResults.generatedTopics.slice(0, 3).map((t) => (
                      <motion.button
                        variants={menuItem}
                        key={t.slug}
                        onClick={() => onStartGeneratedTopic(t.slug)}
                        disabled={isStarting}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-violet-500/5 transition-colors text-left"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{t.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="secondary" className="text-[10px] py-0">AI Generated</Badge>
                            <Badge variant="outline" className="text-[10px] py-0">{t.level}</Badge>
                          </div>
                        </div>
                        <Play className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </div>
            )}

            {generateError && (
              <div className="px-4 py-3 text-sm text-destructive">{generateError}</div>
            )}

            {generatedTopic && !generatedTopic.existsInCurriculum && (
              <div className="p-4 border-t border-border/30">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-violet-500" />
                  <p className="font-semibold text-sm">Topic Generated!</p>
                  <Badge variant="secondary" className="text-[10px]">AI</Badge>
                </div>
                <p className="font-medium text-sm">{generatedTopic.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 mb-3">{generatedTopic.description}</p>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="text-xs">{generatedTopic.level}</Badge>
                  <span className="text-xs text-muted-foreground">{generatedTopic.estimatedMinutes}m</span>
                  {(levelOrder[generatedTopic.level] ?? 0) > (levelOrder[userLevel] ?? 0) && (
                    <div className="flex items-center gap-1 text-[11px] text-amber-500">
                      <Flame className="h-3 w-3" />
                      Above your level
                    </div>
                  )}
                </div>
                {generatedTopic.categoryNote && (
                  <p className="text-[11px] text-amber-500 mb-3">{generatedTopic.categoryNote}</p>
                )}
                <div className="flex items-center gap-3">
                  <LanguagePicker
                    selectedLang={genLang}
                    selectedDialect={genDialect}
                    onLangChange={(code) => {
                      setGenLang(code);
                      localStorage.setItem('preferred-learn-language', code);
                      if (!isArabic(code)) {
                        setGenDialect('ar');
                        localStorage.setItem('preferred-learn-dialect', 'ar');
                      }
                    }}
                    onDialectChange={(code) => {
                      setGenDialect(code);
                      localStorage.setItem('preferred-learn-dialect', code);
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={() => onStartGeneratedTopic(generatedTopic.slug, effectiveLang)}
                    disabled={isStarting}
                    className="h-7 text-xs"
                  >
                    <Play className="h-3 w-3 mr-1" /> Start Learning
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
