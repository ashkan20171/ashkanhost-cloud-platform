import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/server/db';
import { issueSession } from '@/lib/server/auth';
import { apiError, apiOk, readJson } from '@/lib/server/http';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const body = await readJson(request) as Record<string, unknown> | null;
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 10 || password.length > 128) return apiError('VALIDATION_ERROR', 'نام، ایمیل معتبر و رمز عبور حداقل ۱۰ کاراکتری لازم است.', 422);
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await db.query(`INSERT INTO users(email,password_hash,display_name,locale) VALUES($1,$2,$3,$4) RETURNING id,email,display_name`, [email, hash, name, request.headers.get('accept-language')?.startsWith('en') ? 'en' : 'fa']);
    const user = result.rows[0];
    await db.query(`INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code='customer' ON CONFLICT DO NOTHING`, [user.id]);
    await db.query(`INSERT INTO audit_events(actor_user_id,action,entity_type,entity_id) VALUES($1,'auth.register','user',$1)`, [user.id]);
    await issueSession({ id: user.id, email: user.email, name: user.display_name, role: 'customer' });
    return apiOk({ user: { id: user.id, email: user.email, name: user.display_name, role: 'customer' } }, 201);
  } catch (error) {
    if ((error as { code?: string }).code === '23505') return apiError('EMAIL_EXISTS', 'این ایمیل قبلاً ثبت شده است.', 409);
    console.error('register failed', error); return apiError('INTERNAL_ERROR', 'ثبت‌نام انجام نشد. تنظیمات سرور را بررسی کنید.', 500);
  }
}
