// What the app needs to know about being installed on a phone. Browser only: call these after the page loads.

export const isIPhone = (): boolean => /iPhone|iPod/.test(navigator.userAgent);

/** iPhones and iPads. A newer iPad says it is a Mac, but no Mac has a touch screen. */
export const isIPhoneOrIPad = (): boolean =>
  /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Opened from the Home Screen rather than in a browser tab. `standalone` is Safari's own older way of saying so. */
export const isInstalled = (): boolean =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

// Like the theme, this belongs to the phone and not the account, so signing out does not bring the guide back.
const DISMISSED_KEY = "smp_install_guide_closed";
export const guideClosed = (): boolean => { try { return localStorage.getItem(DISMISSED_KEY) === "1"; } catch { return false; } };
// The question about cook alerts that opens by itself. Asked once per phone; the card on Today stays for later.
const ALERTS_ASKED_KEY = "smp_alerts_asked";
export const alertsAsked = (): boolean => { try { return localStorage.getItem(ALERTS_ASKED_KEY) === "1"; } catch { return true; } };
export const setAlertsAsked = (): void => { try { localStorage.setItem(ALERTS_ASKED_KEY, "1"); } catch { /* private mode: never asked by itself */ } };
export const closeGuide = (): void => { try { localStorage.setItem(DISMISSED_KEY, "1"); } catch { /* private mode: closed until the page reloads */ } };
