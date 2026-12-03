import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';

export async function GET() {
  try {
    const user = await requireSession();
    const [latest, history] = await Promise.all([
      db.query(`SELECT * FROM customer_health_snapshots WHERE user_id=$1 ORDER BY calculated_at DESC LIMIT 1`, [user.id]),
      db.query(`SELECT id,score,status,calculated_at FROM customer_health_snapshots WHERE user_id=$1 ORDER BY calculated_at DESC LIMIT 24`, [user.id])
    ]);
    return NextResponse.json({ snapshot: latest.rows[0] ?? null, history: history.rows });
  } catch (error: any) {
    const unauth = error?.message === 'UNAUTHENTICATED';
    return NextResponse.json({ error: unauth ? 'UNAUTHENTICATED' : 'CUSTOMER_HEALTH_FAILED' }, { status: unauth ? 401 : 500 });
  }
}
