// Single source of truth for every business fact used on the policy pages and FAQ.
// Anything marked CONFIRM is a draft value. Get the client to confirm or change it
// before launch, then update it here and all pages follow.

export const SITE = {
  name: "Eauphoria Scents",
  email: "eauphoriascents@gmail.com",
  phone: "08075443106",
  phoneIntl: "+2348075443106",
  whatsappUrl: "https://wa.me/2348075443106",

  address: "[CONFIRM: business address]",
  supportHours: "[CONFIRM: e.g. Monday to Saturday, 9am to 6pm WAT]",
  lastUpdated: "18 December 2026",

  // Shipping (client confirmed: local only, no international)
  delivery: {
    coverage: "within Nigeria",
    lagosTime: "[CONFIRM: e.g. 1 to 3 working days]",
    otherStatesTime: "[CONFIRM: e.g. 3 to 7 working days]",
    processingTime: "[CONFIRM: e.g. 1 to 2 working days]",
    freeShippingThreshold: null, // e.g. "₦100,000" or null if none
  },

  // Returns and refunds (client has NOT confirmed these. Draft defaults below.)
  returns: {
    windowDays: 7, // CONFIRM
    reportDamageHours: 48, // CONFIRM
    refundDays: "[CONFIRM: e.g. 5 to 10 working days]",
    customerPaysReturnShipping: true, // CONFIRM
  },

  // Routes
  routes: {
    privacy: "/privacy",
    consent: "/consent",
    customerService: "/customer-service",
    faq: "/faq",
    trackOrder: "/track-order", // CONFIRM this matches your existing route
    contact: "/contact",
  },
};

export const POLICY_LINKS = [
  { to: SITE.routes.privacy, label: "Privacy Policy" },
  { to: SITE.routes.consent, label: "Consent Policy" },
  { to: SITE.routes.customerService, label: "Customer Service Policy" },
  { to: SITE.routes.faq, label: "FAQ" },
];
