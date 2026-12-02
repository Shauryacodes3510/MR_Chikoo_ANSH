// Single source of truth for business details shown on public legal pages
// (About Us, Contact Us, Terms, Refund Policy) and their server-rendered SEO HTML.
// Razorpay's website verification checks these pages, so fill in the empty fields
// below with the exact details that match your KYC / business registration.

export const BUSINESS_INFO = {
  brandName: 'Mr Chikoo',
  siteUrl: 'https://mrchikoo.com',
  // Registered legal entity name exactly as in KYC (e.g. "XYZ Private Limited" / proprietor name)
  legalName: '',
  // Full registered / operating address
  address: '',
  // Support phone number with country code, e.g. "+91 98XXXXXXXX"
  phone: '',
  email: 'shauryatalks25@gmail.com',
  supportEmail: 'support@chikoo.ai',
  supportHours: 'Monday to Saturday, 10:00 AM to 6:00 PM IST',
  lastUpdated: 'December 2, 2026',
} as const;

export const LEGAL_LINKS: Array<{ label: string; href: string }> = [
  { label: 'About Us', href: '/about-us' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Refund Policy', href: '/refund-policy' },
];

export const LEGAL_PATHS = ['/about-us', '/contact', '/terms', '/refund-policy'];
