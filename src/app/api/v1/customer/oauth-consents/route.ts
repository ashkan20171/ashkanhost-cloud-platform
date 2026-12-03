import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export const dynamic='force-dynamic';

export async function GET(){
  const user=await requireSession();
  const r=await db.query(`SELECT c.id,c.app_id,c.scope,c.granted_at,c.revoked_at,a.name,a.client_id,a.redirect_uris,a.enabled
    FROM oauth_consents c JOIN developer_apps a ON a.id=c.app_id
    WHERE c.user_id=$1 ORDER BY c.granted_at DESC`,[user.id]);
  return NextResponse.json({data:r.rows});
}
