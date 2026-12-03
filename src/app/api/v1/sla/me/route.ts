import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';

export async function GET() {
  try {
    const user = await requireSession();
    const [assignment, measurements, credits, events] = await Promise.all([
      db.query(`SELECT a.*, p.name policy_name, p.slug policy_slug, p.target_uptime, p.measurement_window, p.service_credit_tiers, p.exclusions
        FROM customer_sla_assignments a JOIN sla_policies p ON p.id=a.policy_id
        WHERE a.user_id=$1 AND a.status='active' ORDER BY a.effective_from DESC LIMIT 1`, [user.id]),
      db.query(`SELECT m.*, p.name policy_name FROM sla_measurements m
        JOIN customer_sla_assignments a ON a.policy_id=m.policy_id AND a.user_id=$1
        JOIN sla_policies p ON p.id=m.policy_id
        ORDER BY m.period_start DESC LIMIT 24`, [user.id]),
      db.query(`SELECT r.*, p.name policy_name FROM service_credit_requests r
        JOIN sla_policies p ON p.id=r.policy_id WHERE r.user_id=$1 ORDER BY r.created_at DESC LIMIT 30`, [user.id]),
      db.query(`SELECT id,event_type,payload,created_at FROM sla_customer_events WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`, [user.id])
    ]);
    return NextResponse.json({ assignment: assignment.rows[0] ?? null, measurements: measurements.rows, credits: credits.rows, events: events.rows });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'SLA_PORTAL_FAILED' }, { status: error?.message === 'UNAUTHENTICATED' ? 401 : 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await request.json();
    const action = String(body.action || '');
    if (action !== 'request_credit' && action !== 'cancel_credit') return NextResponse.json({ error: 'INVALID_ACTION' }, { status: 400 });

    if (action === 'cancel_credit') {
      const result = await db.query(`UPDATE service_credit_requests SET status='cancelled'
        WHERE id=$1 AND user_id=$2 AND status='pending' RETURNING *`, [String(body.id || ''), user.id]);
      if (!result.rowCount) return NextResponse.json({ error: 'CREDIT_NOT_FOUND_OR_LOCKED' }, { status: 404 });
      await db.query(`INSERT INTO sla_customer_events(user_id,event_type,payload) VALUES($1,'credit_cancelled',$2::jsonb)`, [user.id, JSON.stringify({ requestId: result.rows[0].id })]);
      return NextResponse.json({ data: result.rows[0] });
    }

    const assignment = await db.query(`SELECT a.id,a.policy_id,p.target_uptime,p.service_credit_tiers
      FROM customer_sla_assignments a JOIN sla_policies p ON p.id=a.policy_id
      WHERE a.user_id=$1 AND a.status='active' LIMIT 1`, [user.id]);
    if (!assignment.rowCount) return NextResponse.json({ error: 'NO_ACTIVE_SLA' }, { status: 409 });
    const a = assignment.rows[0];
    const measurementId = body.measurementId ? String(body.measurementId) : null;
    if (measurementId) {
      const check = await db.query(`SELECT id FROM sla_measurements WHERE id=$1 AND policy_id=$2`, [measurementId, a.policy_id]);
      if (!check.rowCount) return NextResponse.json({ error: 'MEASUREMENT_NOT_FOUND' }, { status: 404 });
    }
    const requested = Math.max(0, Number(body.requestedCreditPercent || 0));
    if (!Number.isFinite(requested) || requested > 100) return NextResponse.json({ error: 'INVALID_CREDIT' }, { status: 400 });
    const reason = String(body.reason || '').trim().slice(0, 2000);
    if (!reason) return NextResponse.json({ error: 'REASON_REQUIRED' }, { status: 400 });
    const duplicate = await db.query(`SELECT id FROM service_credit_requests WHERE user_id=$1 AND status='pending' AND COALESCE(measurement_id,'00000000-0000-0000-0000-000000000000')=COALESCE($2::uuid,'00000000-0000-0000-0000-000000000000') LIMIT 1`, [user.id, measurementId]);
    if (duplicate.rowCount) return NextResponse.json({ error: 'PENDING_REQUEST_EXISTS' }, { status: 409 });
    const result = await db.query(`INSERT INTO service_credit_requests(user_id,policy_id,measurement_id,requested_credit_percent,reason)
      VALUES($1,$2,$3,$4,$5) RETURNING *`, [user.id, a.policy_id, measurementId, requested, reason]);
    await db.query(`INSERT INTO sla_customer_events(user_id,assignment_id,event_type,payload) VALUES($1,$2,'credit_requested',$3::jsonb)`, [user.id, a.id, JSON.stringify({ requestId: result.rows[0].id, requestedCreditPercent: requested })]);
    return NextResponse.json({ data: result.rows[0] }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message === 'UNAUTHENTICATED' ? 'UNAUTHENTICATED' : 'SLA_ACTION_FAILED' }, { status: error?.message === 'UNAUTHENTICATED' ? 401 : 400 });
  }
}
