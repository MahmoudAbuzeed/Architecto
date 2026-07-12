import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useThemeStore } from '@/store/theme.store';

/**
 * App toast surface. shadcn's stock Sonner wrapper pulls the theme from
 * `next-themes`, which this app doesn't use — we read `useThemeStore` instead
 * (same 'light' | 'dark' | 'system' contract sonner understands natively).
 *
 * Styled purely with the existing shadcn design tokens via CSS variables — no
 * new fonts, no new CSS file, no feature-scoped classes (see frontend/CLAUDE.md).
 * Error/success toasts are differentiated by sonner's built-in icons, keeping
 * the surface restrained and consistent with the rest of the app.
 */
export function Toaster(props: ToasterProps) {
  const theme = useThemeStore((s) => s.theme);

  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      closeButton
      toastOptions={{ duration: 5000 }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
