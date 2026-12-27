import { jsonResponse, PagesFunctionContext, readJsonBody } from '../../_shared/config';

const VALID_CORRIDORS = new Set(['NG_TO_SA', 'SA_TO_NG', 'DOMESTIC_NG']);
const VALID_MODES = new Set(['air', 'sea_container', 'sea_roro', 'road_dispatch']);

export const onRequestPost = async (context: PagesFunctionContext): Promise<Response> => {
  const body = await readJsonBody<{ corridor?: unknown; mode?: unknown; weightKg?: unknown }>(
    context.request,
  );
  if (!body) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const corridor = String(body.corridor || '');
  const mode = String(body.mode || '');
  if (!VALID_CORRIDORS.has(corridor) || !VALID_MODES.has(mode)) {
    return jsonResponse({ error: 'Invalid corridor or shipping mode.' }, 400);
  }

  const kg = Math.max(1, Math.min(Number(body.weightKg) || 10, 100000));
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

  return jsonResponse({
    corridor,
    mode,
    weightKg: kg,
    subtotalNgn,
    clearanceFeeNgn,
    totalNgn,
    etaDays,
    customsNote,
  });
};
