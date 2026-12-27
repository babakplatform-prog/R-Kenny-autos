import { jsonResponse, PagesFunctionContext, readJsonBody } from '../../_shared/config';

const MULTIPLIERS: Record<string, { base: number; perKm: number }> = {
  executive_sedan: { base: 12000, perKm: 950 },
  luxury_suv: { base: 22000, perKm: 1450 },
  vip_sprinter: { base: 45000, perKm: 2100 },
};

export const onRequestPost = async (context: PagesFunctionContext): Promise<Response> => {
  const body = await readJsonBody<{ distanceKm?: unknown; vehicleClass?: unknown }>(context.request);
  if (!body) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const km = Math.max(1, Math.min(Number(body.distanceKm) || 15, 1500));
  const vehicleClass = String(body.vehicleClass || 'executive_sedan');
  const tier = MULTIPLIERS[vehicleClass] || MULTIPLIERS.executive_sedan;
  const totalNgn = Math.round(tier.base + km * tier.perKm);
  const estimatedMinutes = Math.round(km * 1.45 + 10);

  return jsonResponse({
    distanceKm: km,
    vehicleClass,
    totalNgn,
    estimatedMinutes,
  });
};
