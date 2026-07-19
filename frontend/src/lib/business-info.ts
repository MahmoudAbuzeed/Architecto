/**
 * Single source of truth for the company's public business details.
 *
 * These are surfaced on the Contact page, the site footer, the About page and
 * the legal pages so everything stays consistent — and so a payment processor
 * (Paymob) reviewing the site sees the same email / phone / address everywhere.
 *
 * TODO(replace-with-registered-address): the street/settlement lines below are a
 * placeholder New Cairo address. Swap them for the exact registered business
 * address before submitting the site link to Paymob for approval.
 */
export const BUSINESS = {
  name: 'Architecto',
  email: 'mahmoudabuzeed@archeticto.com',
  phone: '+20 103 082 3382',
  phoneHref: 'tel:+201030823382',
  addressLines: ['Fifth Settlement', 'New Cairo, Cairo Governorate', 'Egypt'],
  /** Compact one-line form for the footer. */
  addressShort: 'New Cairo, Cairo, Egypt',
} as const;

/** `mailto:` href for the business email. */
export const BUSINESS_EMAIL_HREF = `mailto:${BUSINESS.email}`;
