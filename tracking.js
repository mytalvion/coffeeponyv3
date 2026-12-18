/* Coffee Pony: GTM-WPHGLQHW, Basic Consent (nothing loaded before opt-in).
   No marketing tags or Google services are loaded by this file unless analysis is allowed.
   Do not publish additional tags in GTM without separately reviewing their purpose and consent. */
(function () {
  'use strict';
  const KEY = 'coffeepony-consent-v1';
  const CONTAINER = 'GTM-WPHGLQHW';
  let tagLoaded = false;
  let consent = null;
  const byId = (id) => document.getElementById(id);

  // Initializes Google's queue without connecting to any external service.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.version === 1 && typeof saved.analytics === 'boolean') return saved;
    } catch (_) { /* private browsing / blocked storage: request consent again */ }
    return null;
  }
  function injectGtm() {
    if (tagLoaded) return;
    tagLoaded = true;
    window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    // Standard Google Tag Manager container initialization, not a GA4 G- measurement ID.
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CONTAINER);
    tag.onerror = () => { console.warn('GTM konnte nicht geladen werden.'); };
    document.head.appendChild(tag);
  }
  function showSettings() {
    const panel = byId('consent-panel');
    if (!panel) return;
    byId('consent-analytics').checked = Boolean(consent && consent.analytics);
    panel.hidden = false;
  }
  function hideSettings() {
    const panel = byId('consent-panel');
    if (panel) panel.hidden = true;
  }
  function removeAnalyticsCookies() {
    const possibleDomains = [location.hostname, '.' + location.hostname, ''];
    const parts = location.hostname.split('.');
    if (parts.length > 2) possibleDomains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(n => /^(_ga|_gid|_gat)(_|$)/.test(n)).forEach(n => {
      possibleDomains.forEach(domain => {
        document.cookie = n + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '');
      });
    });
  }
  function saveChoice(analytics) {
    const wasAllowed = Boolean(consent && consent.analytics);
    consent = { version: 1, analytics: Boolean(analytics), savedAt: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(consent)); } catch (_) { /* session-only choice */ }
    hideSettings();
    // Reload on withdrawal: already loaded third-party scripts cannot reliably be unloaded.
    if (wasAllowed && !consent.analytics && tagLoaded) { removeAnalyticsCookies(); window.location.reload(); return; }
    if (consent.analytics) injectGtm();
    const status = byId('consent-status');
    if (status) status.textContent = consent.analytics ? 'Analyse-Einwilligung gespeichert.' : 'Analyse abgelehnt.';
  }
  window.coffeePonyTrack = function (name, fields) {
    if (!consent || !consent.analytics || !tagLoaded || !/^[a-z][a-z0-9_]{0,39}$/.test(name)) return;
    // Pass only preselected non-personal fields; never include form/contact data.
    window.dataLayer.push(Object.assign({ event: name }, fields || {}));
  };
  function init() {
    consent = readChoice();
    byId('consent-reject').addEventListener('click', () => saveChoice(false));
    byId('consent-accept').addEventListener('click', () => saveChoice(true));
    byId('consent-save').addEventListener('click', () => saveChoice(byId('consent-analytics').checked));
    byId('consent-open').addEventListener('click', showSettings);
    if (consent) {
      hideSettings();
      if (consent.analytics) injectGtm();
    } else { showSettings(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
