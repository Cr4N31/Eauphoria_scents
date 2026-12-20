// Single source of truth for every business fact used on the policy pages and FAQ.
// Values marked CONFIRM are drafts. Get the client to confirm or change them
// before launch, then update them here and all pages follow.

export const SITE = {
  name: "Eauphoria Scents",
  email: "eauphoriascents@gmail.com",
  phone: "08134770392", // support line, calls and WhatsApp
  phoneIntl: "+2348134770392",
  whatsappUrl: "https://wa.me/2348134770392",

  address: "We are an online store and do not have a physical shop.",
  supportHours: "24 hours a day, 7 days a week",
  lastUpdated: "20 December 2026",

  // Shipping (client confirmed: Nigeria only, same day processing, 48 hours max)
  delivery: {
    coverage: "within Nigeria",
    processingTime: "the same day",
    deliveryTime: "within 48 hours at most",
    freeShippingThreshold: null, // e.g. "₦100,000" or null if none
  },

  // Client confirmed: no refunds, no cancellations, exchange for goods of the same value only.
  // The exchange conditions below are NOT confirmed yet. CONFIRM them.
  exchange: {
    windowDays: 7, // CONFIRM: how long after delivery a customer can ask for an exchange
    reportDamageHours: 48, // CONFIRM: how long to report a damaged or wrong item
  },

  // Routes
  routes: {
    privacy: "/privacy",
    consent: "/consent",
    customerService: "/customer-service",
    faq: "/faq",
    trackOrder: "/track-order",
    contact: "/contact",
  },
};

export const POLICY_LINKS = [
  { to: SITE.routes.privacy, label: "Privacy Policy" },
  { to: SITE.routes.consent, label: "Consent Policy" },
  { to: SITE.routes.customerService, label: "Customer Service Policy" },
  { to: SITE.routes.faq, label: "FAQ" },
];
