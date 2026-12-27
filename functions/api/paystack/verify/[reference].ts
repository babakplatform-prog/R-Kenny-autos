import {
  isSecretConfigured,
  jsonResponse,
  PagesFunctionContext,
  SUBSCRIPTION_PLANS,
} from '../../../_shared/config';

const SAFE_REF_RE = /^[a-zA-Z0-9_-]{4,100}$/;

export const onRequestGet = async (
  context: PagesFunctionContext<{ reference: string }>,
): Promise<Response> => {
  const ref = String(context.params.reference || '').trim();
  if (!SAFE_REF_RE.test(ref)) {
    return jsonResponse({ verified: false, error: 'Invalid payment reference.' }, 400);
  }

  const reqUrl = new URL(context.request.url);
  const requestedTier = String(reqUrl.searchParams.get('tier') || 'basic');
  const plan = SUBSCRIPTION_PLANS[requestedTier] || SUBSCRIPTION_PLANS.basic;
  const secretKey = context.env.PAYSTACK_SECRET_KEY;

  if (!isSecretConfigured(secretKey)) {
    if (ref.startsWith('RKA-SUB-')) {
      return jsonResponse({
        verified: true,
        mode: 'preview',
        reference: ref,
        tier: SUBSCRIPTION_PLANS[requestedTier] ? requestedTier : 'basic',
        maxListings: plan.maxListings,
        amountPaidNgn: plan.priceNgn,
      });
    }
    return jsonResponse(
      { verified: false, error: 'PAYSTACK_SECRET_KEY is not configured.' },
      503,
    );
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
      },
    );

    const data = (await response.json()) as {
      status?: boolean;
      data?: { status?: string; amount?: number; reference?: string; metadata?: { tier?: string } };
    };

    if (!response.ok || !data.status || data.data?.status !== 'success') {
      return jsonResponse(
        { verified: false, error: 'Paystack transaction has not succeeded.' },
        400,
      );
    }

    const verifiedTier =
      data.data.metadata?.tier && SUBSCRIPTION_PLANS[data.data.metadata.tier]
        ? data.data.metadata.tier
        : SUBSCRIPTION_PLANS[requestedTier]
          ? requestedTier
          : 'basic';
    const verifiedPlan = SUBSCRIPTION_PLANS[verifiedTier] || plan;
    const paidKobo = Number(data.data.amount || 0);

    if (paidKobo < verifiedPlan.priceNgn * 100) {
      return jsonResponse(
        { verified: false, error: 'Paid amount is lower than required subscription plan fee.' },
        400,
      );
    }

    return jsonResponse({
      verified: true,
      mode: context.env.PAYSTACK_MODE === 'test' ? 'test' : 'live',
      reference: data.data.reference || ref,
      tier: verifiedTier,
      maxListings: verifiedPlan.maxListings,
      amountPaidNgn: Math.round(paidKobo / 100),
    });
  } catch {
    return jsonResponse({ verified: false, error: 'Payment verification failed.' }, 500);
  }
};
