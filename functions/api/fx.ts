import { FALLBACK_FX, isSecretConfigured, jsonResponse, PagesFunctionContext } from '../_shared/config';

export const onRequestGet = async (context: PagesFunctionContext): Promise<Response> => {
  const apiKey = context.env.EXCHANGE_RATE_API_KEY;
  if (!isSecretConfigured(apiKey)) {
    return jsonResponse({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
  }

  try {
    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${encodeURIComponent(apiKey)}/latest/NGN`,
    );
    if (!response.ok) {
      return jsonResponse({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
    }
    const data = (await response.json()) as { conversion_rates?: Record<string, number> };
    const r = data.conversion_rates || {};
    return jsonResponse({
      base: 'NGN',
      rates: {
        NGN: 1,
        USD: r.USD ?? FALLBACK_FX.USD,
        SAR: r.SAR ?? FALLBACK_FX.SAR,
        GBP: r.GBP ?? FALLBACK_FX.GBP,
        EUR: r.EUR ?? FALLBACK_FX.EUR,
      },
      source: 'live',
    });
  } catch {
    return jsonResponse({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
  }
};
