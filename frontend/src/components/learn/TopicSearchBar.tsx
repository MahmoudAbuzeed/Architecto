import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, Loader2, Play, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LanguagePicker } from './LanguagePicker';
import { isArabic } from '@/lib/languages';
import type { TopicSearchResult, GeneratedTopic, LearnerProgress } from '@/types';

interface TopicSearchBarProps {
  canGenerateTopics: boolean;
  isStarting: boolean;
  progress: LearnerProgress | null;
  onSearch: (query: string) => Promise<TopicSearchResult | null>;
  onGenerate: (query: string) => Promise<GeneratedTopic | null>;
  onStartTopic: (slug: string) => void;
  onStartGeneratedTopic: (slug: string, language?: string) => void;
  generateError: string;
}

export function TopicSearchBar({
  canGenerateTopics,
  isStarting,
  progress,
  onSearch,
  onGenerate,
  onStartTopic,
  onStartGeneratedTopic,
  generateError,
}: TopicSearchBarProps) {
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
        className={`flex items-center gap-2 rounded-2xl border bg-card/80 backdrop-blur-xl px-4 py-2.5 transition-all duration-200 ${
          isFocused
            ? 'border-primary/30 shadow-lg shadow-primary/5 py-3 px-5'
            : 'border-border/40 shadow-sm hover:border-border/60'
        }`}
      >
        <Search className={`h-4 w-4 shrink-0 transition-colors ${isFocused ? 'text-primary' : 'text-muted-foreground/50'}`} />
        <input
          type="text"
          placeholder="Search topics... GraphQL federation, WebAssembly, RAFT consensus"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/40"
        />
        {canGenerateTopics && query.trim() && (
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="h-7 px-3 text-xs bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white border-0 rounded-xl shadow-sm"
          >
            {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
            {!isGenerating && 'Generate'}
          </Button>
        )}
        {!canGenerateTopics && query.trim() && (
          <Badge variant="outline" className="text-[10px] text-violet-500 border-violet-500/30 shrink-0">
            Pro+ to generate
          </Badge>
        )}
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
                  <div className="px-4 py-3 text-sm text-muted-foreground">
                    No topics found for "{query}".
                    {canGenerateTopics && <span className="text-violet-500 ml-1">Click Generate to create it!</span>}
                  </div>
                ) : (
                  <>
                    {searchResults.topics.slice(0, 4).map((t) => (
                      <button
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
                      </button>
                    ))}
                    {searchResults.generatedTopics.slice(0, 3).map((t) => (
                      <button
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
                      </button>
                    ))}
                  </>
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
