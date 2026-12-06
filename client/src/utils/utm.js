const STORAGE_KEY = 'kolab_utm_attribution';

export function captureUtmParams(search = '') {
  try {
    const params = new URLSearchParams(search);
    const utmSource = params.get('utm_source')?.trim() || '';
    const utmMedium = params.get('utm_medium')?.trim() || '';
    const utmCampaign = params.get('utm_campaign')?.trim() || '';

    if (utmSource || utmMedium || utmCampaign) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ utmSource, utmMedium, utmCampaign })
      );
      return;
    }

    // Record external referrer domain once if no UTM params were saved yet
    if (!sessionStorage.getItem(STORAGE_KEY) && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ utmSource: refUrl.hostname.replace(/^www\./, ''), utmMedium: 'referral', utmCampaign: '' })
          );
        }
      } catch {
        // ignore invalid referrer
      }
    }
  } catch {
    // ignore storage restrictions
  }
}

export function getUtmPayload() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { utmSource: '', utmMedium: '', utmCampaign: '' };
    const parsed = JSON.parse(raw);
    return {
      utmSource: parsed?.utmSource || '',
      utmMedium: parsed?.utmMedium || '',
      utmCampaign: parsed?.utmCampaign || '',
    };
  } catch {
    return { utmSource: '', utmMedium: '', utmCampaign: '' };
  }
}
