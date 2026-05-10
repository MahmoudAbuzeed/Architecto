import type { EmailTheme } from '../mail-layout';

/**
 * A pre-built email template, ready to be rendered through baseLayout()
 * and dispatched via MailService.send().
 *
 * Each template returns its own theme, subject, preheader, body HTML, and
 * plain-text fallback. Themes intentionally stay co-located with the body
 * so designers can adjust one template without grepping a separate file.
 */
export interface BuiltTemplate {
  theme: EmailTheme;
  subject: string;
  preheader: string;
  body: string;
  text: string;
}
