import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, BookOpen, Brain, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CATEGORY_ICON_COLORS, CATEGORY_HEX_COLORS } from '@/lib/learn-categories';
import type { CategoryMeta, LearnCategory } from '@/types';
import React from 'react';
import { LanguagePicker } from './LanguagePicker';

// Icon map — same as parent (passed or imported)
const STEP_ITEMS = [
  {
    icon: Brain,
    title: 'Quick Assessment',
    desc: '6 scenario-based questions to gauge your level',
  },
  {
    icon: BookOpen,
    title: 'Personalized Curriculum',
    desc: '36 topics across beginner, intermediate, and advanced',
  },
  {
    icon: Trophy,
    title: 'Learn & Practice',
    desc: 'AI explanations, diagrams, examples, and challenges',
  },
];

interface AssessmentHeroProps {
  category: LearnCategory;
  meta?: CategoryMeta;
  CategoryIcon: React.ElementType;
  onStart: () => void;
  onSkip: () => void;
  onBack: () => void;
  isStarting: boolean;
  error?: string | null;
  language: string;
  dialect: string;
  onLanguageChange: (code: string) => void;
  onDialectChange: (code: string) => void;
}

export function AssessmentHero({
  category,
  meta,
  CategoryIcon,
  onStart,
  onSkip,
  onBack,
  isStarting,
  error,
  language,
  dialect,
  onLanguageChange,
  onDialectChange,
}: AssessmentHeroProps) {
  const hex = CATEGORY_HEX_COLORS[category] ?? '#6366f1';
  const iconColor = CATEGORY_ICON_COLORS[category] ?? 'text-primary';

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient base */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background" />
        {/* Category color glow */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] opacity-[0.07]"
          style={{ background: hex }}
        />
        {/* Watermark icon */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03]">
          <CategoryIcon className="h-[320px] w-[320px]" />
        </div>
      </div>

      {/* Back button */}
      <motion.div
        className="absolute top-6 left-6"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 mr-1" />
          All Categories
        </Button>
      </motion.div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-2xl px-6 py-16">
        {/* Pulsing icon ring */}
        <motion.div
          className="relative mx-auto mb-8 w-[72px] h-[72px] sm:w-[88px] sm:h-[88px]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
        >
          {/* Pulse ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              border: `2px solid ${hex}`,
              animation: 'pulse-ring 2.5s ease-out infinite',
            }}
          />
          {/* Icon circle */}
          <div
            className="absolute inset-0 rounded-full flex items-center justify-center"
            style={{ background: `${hex}15` }}
          >
            <CategoryIcon className={`h-8 w-8 sm:h-10 sm:w-10 ${iconColor}`} />
          </div>
        </motion.div>

        <motion.h1
          className="text-4xl sm:text-5xl font-bold tracking-tight mb-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          {meta?.name ?? 'Learn'}
        </motion.h1>

        <motion.p
          className="text-base sm:text-lg text-muted-foreground max-w-md mx-auto mb-10"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          {meta?.description ?? 'Start your learning journey with an AI-guided assessment.'}
          {meta?.tutorName && (
            <>
              <br />
              <span className="text-sm">
                Guided by{' '}
                <span className="font-semibold" style={{ color: hex }}>
                  {meta.tutorName}
                </span>
                , {meta.tutorTitle}
              </span>
            </>
          )}
        </motion.p>

        {/* Step cards — horizontal */}
        <motion.div
          className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-0 mb-10 max-w-lg mx-auto"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } },
          }}
        >
          {STEP_ITEMS.map((step, i) => (
            <motion.div
              key={step.title}
              className="flex-1 flex flex-col items-center text-center relative"
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
            >
              {/* Connector line */}
              {i < STEP_ITEMS.length - 1 && (
                <div className="hidden sm:block absolute top-5 left-[calc(50%+24px)] w-[calc(100%-48px)] border-t border-dashed border-border/40" />
              )}
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold mb-2"
                style={{ background: `${hex}15`, color: hex }}
              >
                {i + 1}
              </div>
              <h2 className="text-sm font-semibold mb-0.5">{step.title}</h2>
              <p className="text-[11px] text-muted-foreground leading-snug">{step.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
        >
          <Button
            size="lg"
            onClick={onStart}
            disabled={isStarting}
            className="relative overflow-hidden group px-8 text-base"
          >
            {/* Shimmer overlay */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            {isStarting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                Start Assessment
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onSkip}
            disabled={isStarting}
            className="text-muted-foreground hover:text-foreground text-xs"
          >
            Skip & Start as Beginner
          </Button>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] text-muted-foreground/60">Language:</span>
            <LanguagePicker
              selectedLang={language}
              selectedDialect={dialect}
              onLangChange={onLanguageChange}
              onDialectChange={onDialectChange}
            />
          </div>
          {error && (
            <p className="text-sm text-destructive text-center max-w-md">{error}</p>
          )}
          <p className="text-[11px] text-muted-foreground/60 mt-1">
            Takes about 5-10 minutes. No wrong answers — it's a conversation.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
