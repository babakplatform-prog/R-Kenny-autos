import {
  isSecretConfigured,
  jsonResponse,
  PagesFunctionContext,
  SUBSCRIPTION_PLANS,
} from '../../_shared/config';

export const onRequestGet = (context: PagesFunctionContext): Response => {
  const secretSet = isSecretConfigured(context.env.PAYSTACK_SECRET_KEY);
  return jsonResponse({
    configured: secretSet,
    mode: context.env.PAYSTACK_MODE || (secretSet ? 'live' : 'preview'),
    publicKeyConfigured: isSecretConfigured(context.env.PAYSTACK_PUBLIC_KEY),
    plans: SUBSCRIPTION_PLANS,
  });
};
