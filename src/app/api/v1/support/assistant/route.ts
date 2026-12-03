import { apiError, apiOk, readJson } from '@/lib/server/http';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { answerSupportQuestion } from '@/lib/server/ai/support-assistant';
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const body = await readJson(request) as Record<string, unknown> | null;
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 2000) return apiError('INVALID_INPUT', 'متن پرسش معتبر نیست.');
    const result = await answerSupportQuestion(message);
    await db.query(`INSERT INTO support_ai_interactions(user_id,interaction_type,provider,topic) VALUES($1,'answer',$2,$3)`, [user.id, result.provider, result.topic]);
    return apiOk({ ...result, disclaimer: 'این پاسخ راهنمای خودکار اولیه است و جایگزین بررسی کارشناس یا اطلاعات زنده حساب شما نیست.' });
  } catch { return apiError('UNAUTHENTICATED', 'ابتدا وارد حساب شوید.', 401); }
}
