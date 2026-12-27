import { jsonResponse, PagesFunctionContext, readJsonBody } from '../../_shared/config';

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const onRequestPost = async (context: PagesFunctionContext): Promise<Response> => {
  const body = await readJsonBody<{ nin?: unknown; fullName?: unknown }>(context.request);
  if (!body) {
    return jsonResponse({ valid: false, error: 'Invalid JSON request body.' }, 400);
  }

  const cleaned = String(body.nin || '').replace(/\D/g, '');
  if (!/^\d{11}$/.test(cleaned)) {
    return jsonResponse({ valid: false, error: 'NIN must be exactly 11 digits.' }, 400);
  }

  if (!body.fullName || String(body.fullName).trim().length < 2) {
    return jsonResponse(
      { valid: false, error: 'Please provide your full legal or business name.' },
      400,
    );
  }

  const salt = context.env.KYC_HASH_SECRET || context.env.GEMINI_API_KEY || 'rkenny-kyc-salt';
  const ninHash = await hmacSha256Hex(salt, cleaned);

  return jsonResponse({
    valid: true,
    ninLast4: cleaned.slice(-4),
    ninHash,
  });
};
