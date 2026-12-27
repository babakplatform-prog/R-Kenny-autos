import { jsonResponse } from '../_shared/config';

export const onRequestGet = (): Response => {
  return jsonResponse({
    status: 'ok',
    brand: 'R.KENNY AUTOS LTD',
    runtime: 'cloudflare-pages',
  });
};
