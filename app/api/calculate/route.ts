import { NextResponse, type NextRequest } from 'next/server';

export async function POST(_req: NextRequest) {
  return NextResponse.json({ error: 'not implemented', ticket: 'BUILD-001' }, { status: 501 });
}
