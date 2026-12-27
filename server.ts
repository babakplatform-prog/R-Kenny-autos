import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import http from 'http';
import crypto from 'crypto';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Subscription pricing truth on the server (never trust client amounts)
const SUBSCRIPTION_PLANS: Record<string, { name: string; priceNgn: number; maxListings: number }> = {
  basic: { name: 'Basic Partner', priceNgn: 15000, maxListings: 3 },
  standard: { name: 'Standard Partner', priceNgn: 45000, maxListings: 12 },
  premium: { name: 'Premium Showroom', priceNgn: 120000, maxListings: 100 },
};

const FALLBACK_FX: Record<string, number> = {
  NGN: 1,
  USD: 0.00064,
  SAR: 0.0024,
  GBP: 0.0005,
  EUR: 0.00059,
};

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'R.KENNY AUTOS LTD' });
});

app.get('/api/fx', async (_req, res) => {
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  if (!apiKey) {
    return res.json({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
  }
  try {
    const response = await fetch(`https://v6.exchangerate-api.com/v6/${encodeURIComponent(apiKey)}/latest/NGN`);
    if (!response.ok) {
      return res.json({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
    }
    const data = (await response.json()) as { conversion_rates?: Record<string, number> };
    const r = data.conversion_rates || {};
    return res.json({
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
    return res.json({ base: 'NGN', rates: FALLBACK_FX, source: 'indicative' });
  }
});

// NIN format validation + irreversible SHA-256 hash so raw NIN is never persisted in plaintext
app.post('/api/kyc/validate-nin', (req, res) => {
  const { nin, fullName } = req.body ?? {};
  const cleaned = String(nin || '').replace(/\D/g, '');
  if (!/^\d{11}$/.test(cleaned)) {
    return res.status(400).json({ valid: false, error: 'NIN must be exactly 11 digits.' });
  }
  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({ valid: false, error: 'Please provide your full legal or business name.' });
  }
  const salt = process.env.GEMINI_API_KEY || 'rkenny-kyc-salt';
  const ninHash = crypto.createHmac('sha256', salt).update(cleaned).digest('hex');
  return res.json({
    valid: true,
    ninLast4: cleaned.slice(-4),
    ninHash,
  });
});

// Server-side freight estimator for Nigeria Domestic & Nigeria <-> Saudi Arabia corridors
app.post('/api/quotes/freight', (req, res) => {
  const { corridor, mode, weightKg } = req.body ?? {};
  const validCorridors = ['NG_TO_SA', 'SA_TO_NG', 'DOMESTIC_NG'];
  const validModes = ['air', 'sea_container', 'sea_roro', 'road_dispatch'];
  if (!validCorridors.includes(corridor) || !validModes.includes(mode)) {
    return res.status(400).json({ error: 'Invalid corridor or shipping mode.' });
  }
  const kg = Math.max(1, Math.min(Number(weightKg) || 10, 100000));
  const isInternational = corridor === 'NG_TO_SA' || corridor === 'SA_TO_NG';

  let baseNgn = 0;
  let perKgNgn = 0;
  let etaDays = '';
  let customsNote = '';

  if (!isInternational) {
    baseNgn = mode === 'air' ? 28000 : 8500;
    perKgNgn = mode === 'air' ? 2200 : 480;
    etaDays = mode === 'air' ? '1–2 business days' : '2–5 business days';
    customsNote = 'Waybill & interstate transit insurance included.';
  } else if (mode === 'air') {
    baseNgn = 185000;
    perKgNgn = 11500;
    etaDays = '4–7 business days';
    customsNote = 'Includes export/import documentation & SABER pre-check guidance.';
  } else if (mode === 'sea_roro') {
    baseNgn = corridor === 'SA_TO_NG' ? 2650000 : 2950000;
    perKgNgn = 0;
    etaDays = '28–40 days';
    customsNote = 'Roll-on/Roll-off vehicle vessel berth (Jeddah Islamic Port ↔ Apapa/Tin Can).';
  } else {
    baseNgn = corridor === 'SA_TO_NG' ? 4200000 : 3850000;
    perKgNgn = 0;
    etaDays = '30–45 days';
    customsNote = '20ft / 40ft container freight estimate; final duties calculated at port clearance.';
  }

  const clearanceFeeNgn = isInternational ? Math.round(baseNgn * 0.12) : 0;
  const subtotalNgn = Math.round(baseNgn + kg * perKgNgn);
  const totalNgn = subtotalNgn + clearanceFeeNgn;

  return res.json({
    corridor,
    mode,
    weightKg: kg,
    subtotalNgn,
    clearanceFeeNgn,
    totalNgn,
    etaDays,
    customsNote,
  });
});

// Server-side ride fare estimator
app.post('/api/quotes/ride', (req, res) => {
  const { distanceKm, vehicleClass } = req.body ?? {};
  const km = Math.max(1, Math.min(Number(distanceKm) || 15, 1500));
  const multipliers: Record<string, { base: number; perKm: number }> = {
    executive_sedan: { base: 12000, perKm: 950 },
    luxury_suv: { base: 22000, perKm: 1450 },
    vip_sprinter: { base: 45000, perKm: 2100 },
  };
  const tier = multipliers[String(vehicleClass)] || multipliers.executive_sedan;
  const totalNgn = Math.round(tier.base + km * tier.perKm);
  const estimatedMinutes = Math.round(km * 1.45 + 10);
  return res.json({ distanceKm: km, vehicleClass, totalNgn, estimatedMinutes });
});

// Paystack configuration status (safe non-secret check)
app.get('/api/paystack/config', (_req, res) => {
  const secretSet = Boolean(process.env.PAYSTACK_SECRET_KEY && !process.env.PAYSTACK_SECRET_KEY.includes('MY_'));
  return res.json({
    configured: secretSet,
    mode: process.env.PAYSTACK_MODE || (secretSet ? 'live' : 'preview'),
    publicKeyConfigured: Boolean(process.env.PAYSTACK_PUBLIC_KEY),
    plans: SUBSCRIPTION_PLANS,
  });
});

// Paystack server-side checkout initialization
app.post('/api/paystack/initialize', async (req, res) => {
  const { email, tier, callbackPath, reference } = req.body ?? {};
  const plan = SUBSCRIPTION_PLANS[String(tier)];
  if (!email || !plan) {
    return res.status(400).json({ error: 'Valid email and subscription tier (basic, standard, premium) are required.' });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const ref = String(reference || `RKA-SUB-${String(tier).toUpperCase()}-${Date.now()}`);
  const originUrl = process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;
  const rawPath = String(callbackPath || '/partner');
  const safePath = rawPath.startsWith('/') && !rawPath.startsWith('//') ? rawPath : '/partner';
  const callbackUrl = `${originUrl}${safePath}?paystack_ref=${encodeURIComponent(ref)}&tier=${encodeURIComponent(String(tier))}`;

  if (!secretKey || secretKey.includes('MY_')) {
    return res.status(200).json({
      configured: false,
      previewMode: true,
      reference: ref,
      tier: String(tier),
      amountNgn: plan.priceNgn,
      callbackUrl,
      message: 'PAYSTACK_SECRET_KEY is not set yet. Preview checkout ready — set PAYSTACK_SECRET_KEY in Secrets to launch live Paystack gateway.',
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
        email: String(email),
        amount: plan.priceNgn * 100,
        reference: ref,
        callback_url: callbackUrl,
        metadata: {
          tier: String(tier),
          planName: plan.name,
          maxListings: plan.maxListings,
        },
      }),
    });
    const data = (await response.json()) as { status?: boolean; message?: string; data?: { authorization_url?: string; reference?: string } };
    if (!response.ok || !data.status || !data.data?.authorization_url) {
      return res.status(400).json({ error: data.message || 'Paystack initialization failed.' });
    }
    return res.json({
      configured: true,
      previewMode: false,
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference || ref,
      amountNgn: plan.priceNgn,
    });
  } catch {
    return res.status(500).json({ error: 'Unable to reach Paystack checkout API.' });
  }
});

// Paystack server-side verification
app.get('/api/paystack/verify/:reference', async (req, res) => {
  const ref = String(req.params.reference || '').trim();
  const tier = String(req.query.tier || 'basic');
  const plan = SUBSCRIPTION_PLANS[tier] || SUBSCRIPTION_PLANS.basic;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey || secretKey.includes('MY_')) {
    if (ref.startsWith('RKA-SUB-')) {
      return res.json({
        verified: true,
        mode: 'preview',
        reference: ref,
        tier,
        maxListings: plan.maxListings,
        amountPaidNgn: plan.priceNgn,
      });
    }
    return res.status(503).json({ verified: false, error: 'PAYSTACK_SECRET_KEY is not configured.' });
  }

  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
      headers: { Authorization: `Bearer ${secretKey}` },
    });
    const data = (await response.json()) as {
      status?: boolean;
      data?: { status?: string; amount?: number; reference?: string; metadata?: { tier?: string } };
    };
    if (!response.ok || !data.status || data.data?.status !== 'success') {
      return res.status(400).json({ verified: false, error: 'Paystack transaction has not succeeded.' });
    }
  const verifiedTier = data.data.metadata?.tier && SUBSCRIPTION_PLANS[data.data.metadata.tier]
    ? data.data.metadata.tier
    : tier;
  const verifiedPlan = SUBSCRIPTION_PLANS[verifiedTier] || plan;
  const paidKobo = Number(data.data.amount || 0);
  if (paidKobo < verifiedPlan.priceNgn * 100) {
    return res.status(400).json({ verified: false, error: 'Paid amount is lower than required subscription plan fee.' });
  }
  return res.json({
    verified: true,
    mode: process.env.PAYSTACK_MODE === 'test' ? 'test' : 'live',
    reference: data.data.reference || ref,
    tier: verifiedTier,
    maxListings: verifiedPlan.maxListings,
    amountPaidNgn: Math.round(paidKobo / 100),
  });
} catch {
  return res.status(500).json({ verified: false, error: 'Payment verification failed.' });
}
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist', 'index.html'));
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`R.KENNY AUTOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
