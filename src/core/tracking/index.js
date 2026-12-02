export const CONSENT = {
  granted: 'GRANTED',
  denied: 'DENIED',
};

export const GTM_ID = 'GTM-TLMPLWN9';

export const loadGTM = gtmId => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js',
  });
  const f = document.getElementsByTagName('script')[0];
  const j = document.createElement('script');
  const dl = '&l=dataLayer';
  j.async = true;
  j.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}${dl}`;
  f.parentNode.insertBefore(j, f);
};

export const saveConsent = consentType => {
  localStorage.setItem('SCPoker_Consent', consentType);
};

export const getConsent = () => localStorage.getItem('SCPoker_Consent');

export const isConsentGranted = () => getConsent() === CONSENT.granted;

export const checkConsent = (container = document.body) => {
  const savedConsent = getConsent();
  if (savedConsent === CONSENT.denied) {
    return;
  }
  if (savedConsent === CONSENT.granted) {
    loadGTM(GTM_ID);
    return;
  }
  const consent = document.createElement('scp-consent');
  consent.addEventListener(
    'saveconsent',
    ev => {
      saveConsent(ev.detail.type);
      checkConsent(container);
      consent.remove();
    },
    { once: true },
  );
  document.body.append(consent);
};
