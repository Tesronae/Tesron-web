/** Business facts used by metadata, structured data and the contact form. */
export const site = {
  name: 'TESRON',
  legalName: 'Tesron FZC',
  description:
    'TESRON builds websites, custom software, AI agents and the CRATEN ERP and POS system for businesses in Sharjah and across the UAE.',
  city: 'Sharjah',
  country: 'AE',
  /** Set PUBLIC_CONTACT_EMAIL in .env to show the "Email it to TESRON" button. */
  email: import.meta.env.PUBLIC_CONTACT_EMAIL ?? '',
  /** Set PUBLIC_CONTACT_PHONE in international format, for example +971... */
  phone: import.meta.env.PUBLIC_CONTACT_PHONE ?? '',
  /** Full URLs of official profiles: LinkedIn, Instagram, Google Business Profile. */
  profiles: [] as string[],
};
