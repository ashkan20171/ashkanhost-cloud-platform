import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'AshkanHost',
    timestamp: new Date().toISOString(),
    version: 'phase-15',
  });
}
