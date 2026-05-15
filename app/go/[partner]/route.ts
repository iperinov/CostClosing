import { NextResponse, type NextRequest } from 'next/server';

/**
 * Affiliate redirector. Logs a click to the `clicks` table and 302s to the
 * partner URL. Full impl in BUILD-005 (DB logging) and ADR-0004 for design.
 *
 * URL: /go/[partner]?src=[location]&v=[variant]
 */

const PARTNER_URLS: Record<string, string | undefined> = {
  credible: process.env.AFFILIATE_CREDIBLE_URL,
  lendingtree: process.env.AFFILIATE_LENDINGTREE_URL,
  better: process.env.AFFILIATE_BETTER_URL,
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ partner: string }> }) {
  const { partner } = await ctx.params;
  const target = PARTNER_URLS[partner.toLowerCase()];

  if (!target) {
    return NextResponse.json({ error: 'unknown partner' }, { status: 404 });
  }

  // TODO(BUILD-005): write click record to `clicks` table.

  return NextResponse.redirect(target, { status: 302 });
}
