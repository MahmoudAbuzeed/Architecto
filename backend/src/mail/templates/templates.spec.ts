import { otpTemplate } from './otp.template';
import { verificationTemplate } from './verification.template';
import { passwordResetTemplate } from './password-reset.template';
import { welcomeTemplate } from './welcome.template';
import { passwordChangedTemplate } from './password-changed.template';

describe('Email templates', () => {
  describe('otpTemplate', () => {
    it('embeds the otp code and recipient name', () => {
      const t = otpTemplate('Alice', '123456');
      expect(t.body).toContain('123456');
      expect(t.body).toContain('Alice');
      expect(t.text).toContain('123456');
      expect(t.subject).toBeTruthy();
      expect(t.preheader).toContain('Alice');
    });
  });

  describe('verificationTemplate', () => {
    it('embeds the verification link', () => {
      const t = verificationTemplate('Bob', 'https://x/verify?token=abc');
      expect(t.body).toContain('https://x/verify?token=abc');
      expect(t.text).toContain('https://x/verify?token=abc');
      expect(t.body).toContain('Bob');
    });
  });

  describe('passwordResetTemplate', () => {
    it('embeds the reset link and warns about expiry', () => {
      const t = passwordResetTemplate('Carol', 'https://x/reset?token=xyz');
      expect(t.body).toContain('https://x/reset?token=xyz');
      expect(t.body).toContain('1 hour');
      expect(t.text).toContain('Carol');
    });
  });

  describe('welcomeTemplate', () => {
    it('routes the CTA to the dashboard on the configured frontend', () => {
      const t = welcomeTemplate('Dave', 'https://app.example.com');
      expect(t.body).toContain('https://app.example.com/dashboard');
      expect(t.text).toContain('https://app.example.com/dashboard');
      expect(t.body).toContain('100,000');
    });
  });

  describe('passwordChangedTemplate', () => {
    it('points the CTA at /forgot-password for self-rescue', () => {
      const t = passwordChangedTemplate('Eve', 'https://app.example.com');
      expect(t.body).toContain('https://app.example.com/forgot-password');
      expect(t.text).toContain('Eve');
    });
  });

  it('every template defines all required fields', () => {
    const samples = [
      otpTemplate('x', '111111'),
      verificationTemplate('x', 'https://y'),
      passwordResetTemplate('x', 'https://y'),
      welcomeTemplate('x', 'https://y'),
      passwordChangedTemplate('x', 'https://y'),
    ];
    for (const t of samples) {
      expect(t.theme).toBeDefined();
      expect(t.subject.length).toBeGreaterThan(0);
      expect(t.preheader.length).toBeGreaterThan(0);
      expect(t.body.length).toBeGreaterThan(0);
      expect(t.text.length).toBeGreaterThan(0);
    }
  });
});
