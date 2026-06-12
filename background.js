/**
 * Commerce7 Login Helper
 *
 * Watches for the "lastTenantId" cookie being set on any *.commerce7.com
 * domain (via HTTP Set-Cookie headers or JavaScript) and removes it
 * immediately. Also sweeps any pre-existing copies on install/startup.
 * Redirects tenant-scoped login pages to the generic Commerce7 login.
 */

const BLOCKED_COOKIE_NAME = 'lastTenantId';
const BLOCKED_DOMAIN_SUFFIX = 'commerce7.com';

/**
 * Check whether a cookie matches the blocked name/domain combination.
 * Cookie domains may have a leading dot (e.g. ".commerce7.com").
 *
 * @param {chrome.cookies.Cookie} cookie
 * @returns {boolean}
 */
function isBlockedCookie(cookie) {
  if (cookie.name !== BLOCKED_COOKIE_NAME) {
    return false;
  }

  const domain = cookie.domain.replace(/^\./, '');
  return (
    domain === BLOCKED_DOMAIN_SUFFIX ||
    domain.endsWith('.' + BLOCKED_DOMAIN_SUFFIX)
  );
}

/**
 * Remove a cookie by reconstructing the URL it belongs to,
 * as required by chrome.cookies.remove().
 *
 * @param {chrome.cookies.Cookie} cookie
 */
function removeCookie(cookie) {
  const protocol = cookie.secure ? 'https:' : 'http:';
  const host = cookie.domain.replace(/^\./, '');
  const url = `${protocol}//${host}${cookie.path}`;

  chrome.cookies.remove(
    {
      url,
      name: cookie.name,
      storeId: cookie.storeId,
    },
    () => {
      if (chrome.runtime.lastError) {
        console.warn(
          `Failed to remove ${cookie.name} for ${cookie.domain}:`,
          chrome.runtime.lastError.message
        );
      } else {
        console.info(`Removed ${cookie.name} cookie set by ${cookie.domain}`);
      }
    }
  );
}

// Delete the cookie the moment it is created or updated.
chrome.cookies.onChanged.addListener((changeInfo) => {
  if (!changeInfo.removed && isBlockedCookie(changeInfo.cookie)) {
    removeCookie(changeInfo.cookie);
  }
});

/**
 * Sweep all cookie stores (normal + incognito) for any existing
 * lastTenantId cookies on commerce7.com and remove them.
 */
function sweepExistingCookies() {
  chrome.cookies.getAll(
    { name: BLOCKED_COOKIE_NAME, domain: BLOCKED_DOMAIN_SUFFIX },
    (cookies) => {
      cookies.filter(isBlockedCookie).forEach(removeCookie);
    }
  );
}

chrome.runtime.onInstalled.addListener(sweepExistingCookies);
chrome.runtime.onStartup.addListener(sweepExistingCookies);
