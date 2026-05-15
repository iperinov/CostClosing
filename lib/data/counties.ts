/**
 * County data access stub. Full impl in BUILD-009.
 */
export interface CountyRecord {
  fipsCode: string;
  stateCode: string;
  name: string;
  slug: string;
}

export async function getCountyBySlug(
  _stateCode: string,
  _slug: string,
): Promise<CountyRecord | undefined> {
  return undefined;
}
