import {
  isSecretConfigured,
  jsonResponse,
  PagesFunctionContext,
  readJsonBody,
  SUBSCRIPTION_PLANS,
} from '../../_shared/config';

const SAFE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_REF_RE = /^[a-zA-Z0-9_-]{4,80}$/;

export const onRequestPost = async (context: PagesFunctionContext): Promise<Response> => {
  const body = await readJsonBody<{
    email?: unknown;
    tier?: unknown;
    callbackPath?: unknown;
    reference?: unknown;
  }>(context.request);

  if (!body) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const email = String(body.email || '').trim();
  const tierKey = String(body.tier || '');
  const plan = SUBSCRIPTION_PLANS[tierKey];

  if (!SAFE_EMAIL_RE.test(email) || !plan) {
    return jsonResponse(
      { error: 'Valid email and subscription tier (basic, standard, premium) are required.' },
      400,
    );
  }

  const requestedRef = String(body.reference || '').trim();
  const ref = SAFE_REF_RE.test(requestedRef)
    ? requestedRef
    : `RKA-SUB-${tierKey.toUpperCase()}-${Date.now()}`;

  const reqOrigin = new URL(context.request.url).origin;
  const originUrl = isSecretConfigured(context.env.APP_URL) && !context.env.APP_URL.includes('MY_APP_URL')
    ? context.env.APP_URL.replace(/\/$/, '')
    : reqOrigin;

  const rawPath = String(body.callbackPath || '/partner');
  const safePath = rawPath.startsWith('/') && !rawPath.startsWith('//') ? rawPath : '/partner';
  const callbackUrl = `${originUrl}${safePath}?paystack_ref=${encodeURIComponent(ref)}&tier=${encodeURIComponent(tierKey)}`;

  const secretKey = context.env.PAYSTACK_SECRET_KEY;
  if (!isSecretConfigured(secretKey)) {
    return jsonResponse({
      configured: false,
      previewMode: true,
      reference: ref,
      tier: tierKey,
      amountNgn: plan.priceNgn,
      callbackUrl,
      message:
        'PAYSTACK_SECRET_KEY is not set yet. Set PAYSTACK_SECRET_KEY in Cloudflare Pages environment variables to launch live Paystack gateway.',
    });
  }

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: plan.priceNgn * 100,
        reference: ref,
        callback_url: callbackUrl,
        metadata: {
          tier: tierKey,
          planName: plan.name,
          maxListings: plan.maxListings,
        },
      }),
    });

    const data = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    };

    if (!response.ok || !data.status || !data.data?.authorization_url) {
      return jsonResponse({ error: data.message || 'Paystack initialization failed.' }, 400);
    }

    return jsonResponse({
      configured: true,
      previewMode: false,
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference || ref,
      amountNgn: plan.priceNgn,
    });
  } catch {
    return jsonResponse({ error: 'Unable to reach Paystack checkout API.' }, 500);
  }
};
