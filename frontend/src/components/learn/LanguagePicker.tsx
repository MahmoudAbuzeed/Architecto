import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES, ARABIC_DIALECTS, isArabic } from '@/lib/languages';

interface LanguagePickerProps {
  selectedLang: string;
  selectedDialect: string;
  onLangChange: (code: string) => void;
  onDialectChange: (code: string) => void;
}

export function LanguagePicker({
  selectedLang,
  selectedDialect,
  onLangChange,
  onDialectChange,
}: LanguagePickerProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (ref.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!open || !buttonRef.current) return;
    const updatePos = () => {
      const rect = buttonRef.current!.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.left });
    };
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [open]);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang) ?? SUPPORTED_LANGUAGES[0];
  const showDialect = isArabic(selectedLang);
  const currentDialect = showDialect ? ARABIC_DIALECTS.find((d) => d.code === selectedDialect) : null;

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-border/60 bg-background/80 hover:border-primary/40 hover:bg-accent/40 transition-all text-[11px] font-medium text-muted-foreground"
      >
        <Globe className="h-3 w-3" />
        <span>{currentLang.nativeName}</span>
        {currentDialect && currentDialect.code !== 'ar' && (
          <span className="text-muted-foreground/60">· {currentDialect.nativeName}</span>
        )}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && pos && createPortal(
        <div
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', top: pos.top, left: pos.left }}
          className="z-[1000] min-w-[180px] rounded-xl border border-border/60 bg-card shadow-xl backdrop-blur-xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
        >
          <div className="max-h-[200px] overflow-y-auto py-1">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onLangChange(lang.code);
                  if (!isArabic(lang.code)) setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-accent/60 transition-colors ${
                  selectedLang === lang.code ? 'text-primary font-medium bg-accent/40' : 'text-foreground'
                }`}
              >
                {lang.nativeName}
                <span className="text-muted-foreground/50 ml-auto">{lang.name}</span>
              </button>
            ))}
          </div>

          {showDialect && (
            <>
              <div className="border-t border-border/40 px-3 py-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                  Dialect
                </span>
              </div>
              <div className="max-h-[150px] overflow-y-auto py-1">
                {ARABIC_DIALECTS.map((d) => (
                  <button
                    key={d.code}
                    onClick={() => {
                      onDialectChange(d.code);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-accent/60 transition-colors ${
                      selectedDialect === d.code ? 'text-primary font-medium bg-accent/40' : 'text-foreground'
                    }`}
                  >
                    {d.nativeName}
                    <span className="text-muted-foreground/50 ml-auto">{d.name}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
