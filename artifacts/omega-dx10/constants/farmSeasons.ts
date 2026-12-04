export const FARM_SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type FarmSeason = typeof FARM_SEASONS[number];

const SOUTHERN = new Set('AO AQ AR AU BI BO BR BW CC CD CK CL CX FJ FK GS HM ID IO KE KM LS MG MU MW MZ NA NC NF NR NU NZ PE PG PN PY RE RW SB SC SH SZ TF TK TL TO TV TZ UY VU WF WS ZA ZM ZW'.split(' '));
const METEOROLOGICAL = new Set(['AU', 'NZ']);

export function getFarmSeason(country: string | null | undefined, date: Date): FarmSeason {
  const region = country?.toUpperCase() || 'BR';
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const [march, june, september, december] = METEOROLOGICAL.has(region)
    ? [301, 601, 901, 1201] : [320, 621, 922, 1221];
  const index = day < march || day >= december ? 3 : day < june ? 0 : day < september ? 1 : 2;
  return FARM_SEASONS[(index + (SOUTHERN.has(region) ? 2 : 0)) % FARM_SEASONS.length];
}
