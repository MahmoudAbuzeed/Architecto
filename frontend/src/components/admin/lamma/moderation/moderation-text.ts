/** Who a moderation action is about; `warningCount` is what the admin last saw. */
export interface ModerationTarget {
  id: string;
  name: string;
  warningCount?: number;
}

export const WARN_MAX = 500;
export const BLOCK_MAX = 300;

/**
 * Ready reasons, in Arabic: the player reads the warning as it is written, and
 * most players read Arabic.
 */
export const WARN_PHRASES: Array<{ label: string; text: string }> = [
  { label: 'Abusive language', text: 'استخدام ألفاظ مسيئة أو شتائم في الغرفة.' },
  { label: 'Harassing players', text: 'مضايقة اللاعبين أو التنمر عليهم.' },
  { label: 'Camera content', text: 'عرض محتوى غير لائق على الكاميرا.' },
  { label: 'Spam or ads', text: 'إرسال رسائل مزعجة أو إعلانات.' },
  { label: 'Cheating', text: 'الغش أو إفساد اللعب على الآخرين.' },
];

export const BLOCK_EFFECTS =
  'They are signed out on every phone at once, leave every room and call, and cannot sign in, or make a new account with the same email, phone, Google or Apple account, until someone unblocks them. The reason is shown to them.';
