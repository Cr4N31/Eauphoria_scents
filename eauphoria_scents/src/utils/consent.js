export const CONSENT_KEY = "eauphoria_consent";

// Returns { essential, preferences, analytics, savedAt } or null if the visitor has not chosen yet.
export function getConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveConsent(choices) {
  const value = { ...choices, essential: true, savedAt: Date.now() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked. The banner will simply show again next visit.
  }
  window.dispatchEvent(new CustomEvent("consent-changed", { detail: value }));
  return value;
}

// Use this to gate analytics, e.g. only load Google Analytics when it returns true.
export function hasAnalyticsConsent() {
  return Boolean(getConsent()?.analytics);
}

export function openConsentSettings() {
  window.dispatchEvent(new Event("open-consent-settings"));
}
