import { btn } from '../mail-layout';
import type { BuiltTemplate } from './types';

export function referralSuccessTemplate(
  referrerName: string,
  newUserName: string,
  frontendUrl: string,
): BuiltTemplate {
  return {
    theme: {
      gradient: 'linear-gradient(135deg,#7c3aed 0%,#a855f7 50%,#c084fc 100%)',
      emoji: '\u{1F381}',
      title: 'Referral Bonus!',
      btnColor: '#7c3aed',
      btnHover: '#6d28d9',
      accentColor: '#7c3aed',
    },
    subject: `\u{1F381} You earned 100,000 credits! ${newUserName} joined with your referral`,
    preheader: `${newUserName} signed up using your referral link. You both earned bonus credits!`,
    body: `
        <h2 style="margin:0 0 8px;font-size:20px;color:#18181b;font-weight:700;text-align:center" class="text-main">Hey ${referrerName}! \u{1F389}</h2>
        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:15px;text-align:center" class="text-sub">
          Great news! <strong>${newUserName}</strong> just signed up using your referral link.
        </p>

        <div style="background:#f5f3ff;border-radius:10px;padding:20px;text-align:center;margin:0 0 20px">
          <p style="margin:0;font-size:32px;font-weight:800;color:#7c3aed">+100,000</p>
          <p style="margin:6px 0 0;font-size:13px;color:#5b21b6;font-weight:500">bonus credits added to your account</p>
        </div>

        <p style="margin:0 0 20px;color:#52525b;line-height:1.7;font-size:14px;text-align:center" class="text-sub">
          Keep sharing your referral link to earn more credits with every signup!
        </p>

        ${btn(`${frontendUrl}/referrals`, '\u{1F517} View Referrals', '#7c3aed', '#6d28d9')}
      `,
    text: `${newUserName} signed up with your referral! You earned 100,000 bonus credits.`,
  };
}
