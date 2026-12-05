// Single source of truth for brand + NAP (from the NAP file and your decisions)
export const SITE = {
  url: 'https://www.resolvix-ai.com',
  name: 'Resolvix AI',
  legalName: 'Resolvix Ai',
  email: 'sitarasheikh@resolvix-ai.com',
  phone: '+92 300 9250102',
  phoneHref: '+923009250102',
  whatsapp: 'https://wa.me/923009250102',
  address: 'Karachi, Sindh, 775 500',
  // [MISSING] social profile URLs: replace "#" before launch
  social: [
    { name: 'LinkedIn', href: '#', icon: 'linkedin' },
    { name: 'X', href: '#', icon: 'x' },
    { name: 'Facebook', href: '#', icon: 'facebook' },
    { name: 'Instagram', href: '#', icon: 'instagram' },
    { name: 'YouTube', href: '#', icon: 'youtube' },
  ],
  // Booking calendar (Calendly, GoHighLevel or any embeddable booking page)
  calendarUrl: process.env.NEXT_PUBLIC_CALENDAR_URL || process.env.NEXT_PUBLIC_GHL_CALENDAR_URL || '',
};

// Services menu (header dropdown + footer). `children` renders as a nested sub-menu.
export const SERVICES = [
  { label: 'Lead Generation', href: '/lead-generation' },
  {
    label: 'AI Receptionist', href: '/ai-receptionist',
    children: [
      { label: 'Voice AI', href: '/ai-receptionist/voice-ai' },
      { label: 'Conversational AI', href: '/ai-receptionist/conversational-ai' },
    ],
  },
  { label: 'CRM & Automation', href: '/crm-automation' },
  { label: 'Lead-to-Appointment System', href: '/lead-to-appointment-system' },
];
export const SERVICE_PATHS = SERVICES.flatMap((s) => [s.href, ...(s.children || []).map((c) => c.href)]);

export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: SITE.legalName,
  url: SITE.url,
  logo: `${SITE.url}/images/resolvix-ai-logo.png`,
  image: `${SITE.url}/images/og-default.png`,
  telephone: '+923009250102',
  email: SITE.email,
  address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressRegion: 'Sindh', postalCode: '775 500', addressCountry: 'PK' },
};
