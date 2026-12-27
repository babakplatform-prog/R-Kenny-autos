export interface CloudflareEnv {
  APP_URL?: string;
  PAYSTACK_SECRET_KEY?: string;
  PAYSTACK_PUBLIC_KEY?: string;
  PAYSTACK_MODE?: string;
  EXCHANGE_RATE_API_KEY?: string;
  GEMINI_API_KEY?: string;
  KYC_HASH_SECRET?: string;
}

export interface PagesFunctionContext<Params extends Record<string, string> = Record<string, string>> {
  request: Request;
  env: CloudflareEnv;
  params: Params;
  waitUntil: (promise: Promise<unknown>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
}

export const SUBSCRIPTION_PLANS: Record<string, { name: string; priceNgn: number; maxListings: number }> = {
  basic: { name: 'Basic Partner', priceNgn: 15000, maxListings: 3 },
  standard: { name: 'Standard Partner', priceNgn: 45000, maxListings: 12 },
  premium: { name: 'Premium Showroom', priceNgn: 120000, maxListings: 100 },
};

export const FALLBACK_FX: Record<string, number> = {
  NGN: 1,
  USD: 0.00064,
  SAR: 0.0024,
  GBP: 0.0005,
  EUR: 0.00059,
};

export function jsonResponse(
  payload: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function readJsonBody<T = Record<string, unknown>>(request: Request): Promise<T | null> {
  try {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 2 * 1024 * 1024) {
      return null;
    }
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export function isSecretConfigured(value?: string): value is string {
  return Boolean(value && value.trim().length > 0 && !value.includes('MY_'));
}
