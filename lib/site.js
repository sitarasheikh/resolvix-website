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
  // Social profiles. An entry with an empty href or '#' is never shown (see Footer), so add Instagram / YouTube
  // here later only when the real profile URL exists.
  social: [
    { name: 'LinkedIn', label: 'Resolvix AI on LinkedIn', href: 'https://www.linkedin.com/company/resolvix-ai1/', icon: 'linkedin' },
    { name: 'X', label: 'Resolvix AI on X', href: 'https://x.com/Resolvix_AI', icon: 'x' },
    { name: 'Facebook', label: 'Resolvix AI on Facebook', href: 'https://www.facebook.com/share/1BGcFv5hZ1/', icon: 'facebook' },
    { name: 'TikTok', label: 'Resolvix AI on TikTok', href: 'https://vm.tiktok.com/ZS9jcGWVhDSQ5-Tcj3v/', icon: 'tiktok' },
  ],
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

// Industry pages (footer + internal linking)
export const INDUSTRIES = [
  { label: 'Real Estate', href: '/real-estate-ai-automation' },
  { label: 'Dental Clinics', href: '/dental-clinics' },
  { label: 'Home Services', href: '/home-services' },
  { label: 'Gyms & Fitness', href: '/gyms-and-fitness' },
];

export const SOCIAL_LINKS = SITE.social.filter((s) => s.href && s.href !== '#');

// Organisation / business structured data (rendered once in the root layout)
export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${SITE.url}/#organization`,
  name: SITE.legalName,
  alternateName: ['Resolvix AI', 'Resolvix-AI'],
  url: SITE.url,
  logo: `${SITE.url}/images/resolvix-ai-logo.png`,
  image: `${SITE.url}/images/og-default.png`,
  description: 'Resolvix AI is an AI automation agency that builds AI receptionists, AI lead follow-up, CRM automation and appointment booking systems for service businesses.',
  telephone: '+923009250102',
  email: SITE.email,
  areaServed: 'Worldwide',
  address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressRegion: 'Sindh', postalCode: '775 500', addressCountry: 'PK' },
  sameAs: SOCIAL_LINKS.map((x) => x.href),
  knowsAbout: ['AI receptionist', 'AI automation', 'Lead follow-up automation', 'CRM automation', 'Appointment booking automation', 'GoHighLevel', 'n8n', 'Make', 'Digital marketing and SEO'],
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: '+923009250102', email: SITE.email, availableLanguage: ['English'] }],
};
