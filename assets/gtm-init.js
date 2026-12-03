(() => {
  const storageKey = 'textilimpex-measurement-v1';
  const dataLayer = window.dataLayer = window.dataLayer || [];
  let choice = null;
  let containerLoaded = false;

  window.gtag = function gtag() {
    dataLayer.push(arguments);
  };

  const readChoice = () => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved === 'granted' || saved === 'denied' ? saved : null;
    } catch {
      return null;
    }
  };

  const consentState = (value) => ({
    analytics_storage: value,
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  });

  const startMeasurement = () => {
    if (containerLoaded) return;
    containerLoaded = true;
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    dataLayer.push({ event: 'textilimpex_page_view' });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-P9WNPRF7';
    document.head.appendChild(script);
  };

  const stopMeasurement = () => {
    if (!containerLoaded) return;
    if (typeof window.fbq === 'function') window.fbq('consent', 'revoke');
    window.location.reload();
  };

  const setChoice = (next) => {
    if (next !== 'granted' && next !== 'denied') return;
    if (next === choice) return;
    choice = next;
    try {
      window.localStorage.setItem(storageKey, choice);
    } catch {
      // The choice still applies on this page when browser storage is restricted.
    }
    window.gtag('consent', 'update', consentState(choice));
    if (choice === 'granted') startMeasurement();
    else stopMeasurement();
  };

  choice = readChoice();
  window.gtag('consent', 'default', consentState(choice === 'granted' ? 'granted' : 'denied'));
  window.textilimpexConsent = { getChoice: () => choice, setChoice };
  if (choice === 'granted') startMeasurement();

  const checkWithdrawal = () => {
    if (containerLoaded && readChoice() === 'denied') {
      window.gtag('consent', 'update', consentState('denied'));
      stopMeasurement();
    }
  };
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey) checkWithdrawal();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) checkWithdrawal();
  });
})();
