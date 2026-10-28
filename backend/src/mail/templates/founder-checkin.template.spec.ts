import {
  activationCheckinTemplate,
  winbackCheckinTemplate,
  firstName,
} from './founder-checkin.template';

const base = { founderName: 'Mahmoud', frontendUrl: 'https://www.archeticto.com' };

describe('founder check-in templates', () => {
  it('firstName picks the first token and falls back to "there"', () => {
    expect(firstName('Mahmoud Abuzeed')).toBe('Mahmoud');
    expect(firstName('  sara  ')).toBe('sara');
    expect(firstName('')).toBe('there');
    expect(firstName(null)).toBe('there');
    expect(firstName('x'.repeat(40))).toBe('there');
  });

  it('activation: founder voice, four numbered reasons, learn link, no branding', () => {
    const t = activationCheckinTemplate({ ...base, name: 'Omar Ali', daysSinceSignup: 3 });
    expect(t.subject).toBe('quick question about Architecto');
    expect(t.text).toContain('Hey Omar, Mahmoud here, founder of Architecto.');
    expect(t.text).toContain('3 days ago');
    expect(t.text).toMatch(/1\. .*\n2\. .*\n3\. .*\n4\. /);
    expect(t.text).toContain('Reply with a number');
    expect(t.text).toContain('https://www.archeticto.com/learn');
    expect(t.text).toContain('Mahmoud\nFounder of Architecto');
    // html mirrors text: paragraphs, line breaks for the list, linkified url
    expect(t.bodyHtml).toContain('<br>2. The app felt confusing');
    expect(t.bodyHtml).toContain('href="https://www.archeticto.com/learn"');
    expect(t.bodyHtml).not.toMatch(/gradient|<h1|<button/);
  });

  it('activation: "yesterday" for day 1 and never below 1 day', () => {
    expect(activationCheckinTemplate({ ...base, name: 'A', daysSinceSignup: 1 }).text).toContain('yesterday');
    expect(activationCheckinTemplate({ ...base, name: 'A', daysSinceSignup: 0 }).text).toContain('yesterday');
  });

  it('winback: pluralizes sessions and states the quiet period', () => {
    const one = winbackCheckinTemplate({ ...base, name: 'Lina', daysQuiet: 14, sessionCount: 1 });
    expect(one.subject).toBe('did Architecto stop being useful?');
    expect(one.text).toContain('You tried Architecto once, then went quiet about 14 days ago.');
    const many = winbackCheckinTemplate({ ...base, name: 'Lina', daysQuiet: 20, sessionCount: 5 });
    expect(many.text).toContain('You used Architecto 5 times, then went quiet about 20 days ago.');
    expect(many.text).toContain('Your progress is exactly where you left it: https://www.archeticto.com/learn');
  });

  it('keeps trailing punctuation outside the link', () => {
    const t = winbackCheckinTemplate({ ...base, name: 'A', daysQuiet: 15, sessionCount: 2 });
    // winback ends the sentence with the url; activation follows it with " and"
    expect(t.bodyHtml).toContain('href="https://www.archeticto.com/learn"');
    expect(t.bodyHtml).not.toContain('href="https://www.archeticto.com/learn.');
  });

  it('escapes html in user-controlled names', () => {
    const t = activationCheckinTemplate({ ...base, name: '<img onerror=x>', daysSinceSignup: 5 });
    expect(t.bodyHtml).not.toContain('<img');
    expect(t.bodyHtml).toContain('&lt;img');
  });
});
