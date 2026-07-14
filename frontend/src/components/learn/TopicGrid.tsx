import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TopicCard } from './TopicCard';
import { LevelBadge } from './LevelBadge';
import type { LearningTopic } from '@/types';

interface TopicGridProps {
  topics: LearningTopic[];
  isStarting: boolean;
  masteries: Record<string, { masteryLevel: string; nextReviewAt: string | null; reviewCount: number }>;
  categoryHex?: string;
  /** Slug of a topic to visually highlight (e.g. arrived from dashboard search). */
  highlightedSlug?: string;
  onStartTopic: (slug: string, language?: string, forceNew?: boolean, difficultyTier?: string, isDeepDive?: boolean) => void;
  onStartGeneratedTopic: (slug: string, language?: string) => void;
  onStartWalkthrough?: (slug: string, language: string) => Promise<void> | void;
}

export function TopicGrid({
  topics,
  isStarting,
  masteries,
  categoryHex,
  highlightedSlug,
  onStartTopic,
  onStartGeneratedTopic,
  onStartWalkthrough,
}: TopicGridProps) {
  return (
    <>
      {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((level, levelIndex) => {
        const levelTopics = topics.filter((t) => t.level === level && !t.isGenerated);
        if (levelTopics.length === 0) return null;

        return (
          <motion.div
            key={level}
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + levelIndex * 0.1, duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <LevelBadge level={level} size="sm" />
              <h2 className="text-lg font-semibold">
                {level === 'BEGINNER' ? 'Beginner' : level === 'INTERMEDIATE' ? 'Intermediate' : 'Advanced'} Topics
              </h2>
            </div>
            <motion.div
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-3"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
              }}
            >
              {levelTopics.map((topic) => (
                <motion.div
                  key={topic.slug}
                  id={`learn-topic-${topic.slug}`}
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                >
                  <TopicCard
                    topic={topic}
                    onStart={(lang, forceNew, tier, deepDive) => onStartTopic(topic.slug, lang, forceNew, tier, deepDive)}
                    onStartWalkthrough={onStartWalkthrough}
                    isStarting={isStarting}
                    isHighlighted={topic.slug === highlightedSlug}
                    mastery={masteries[topic.slug]}
                    categoryHex={categoryHex}
                  />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        );
      })}

      {/* Custom AI-Generated Topics */}
      {topics.some((t) => t.isGenerated) && (
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-violet-500" />
            <h2 className="text-lg font-semibold">Custom Topics</h2>
            <Badge variant="outline" className="text-[10px] text-violet-500 border-violet-500/30 bg-violet-500/5">
              AI Generated
            </Badge>
          </div>
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-3"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
            }}
          >
            {topics.filter((t) => t.isGenerated).map((topic) => (
              <motion.div
                key={topic.slug}
                id={`learn-topic-${topic.slug}`}
                variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              >
                <TopicCard
                  topic={topic}
                  onStart={() => {}}
                  onStartGenerated={onStartGeneratedTopic}
                  isStarting={isStarting}
                  isHighlighted={topic.slug === highlightedSlug}
                  mastery={masteries[topic.slug]}
                  categoryHex={categoryHex}
                />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
