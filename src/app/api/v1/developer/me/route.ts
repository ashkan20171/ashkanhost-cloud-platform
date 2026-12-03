import { apiError, apiOk } from '@/lib/server/http';
import { authenticateApiKey } from '@/lib/server/api-keys';
import { consumeApiRateLimit, rateLimitHeaders, recordApiUsage } from '@/lib/server/api-rate-limit';
export const dynamic='force-dynamic';
export async function GET(req:Request){
  const started=Date.now();
  const key=await authenticateApiKey(req);
  if(!key)return apiError('INVALID_API_KEY','API Key معتبر نیست.',401);
  if(!key.scopes.includes('read')){
    await recordApiUsage(key.id,key.userId,req,403,Date.now()-started);
    return apiError('INSUFFICIENT_SCOPE','Scope مورد نیاز موجود نیست.',403);
  }
  const rate=await consumeApiRateLimit(key.id);
  if(!rate.allowed){
    await recordApiUsage(key.id,key.userId,req,429,Date.now()-started);
    return apiError('RATE_LIMIT_EXCEEDED','تعداد درخواست‌های API در این بازه به سقف مجاز رسیده است.',429,{rateLimit:rate});
  }
  const response=apiOk({user:{id:key.userId,name:key.userName,email:key.email},apiKey:{id:key.id,name:key.name,scopes:key.scopes}},200,undefined,rateLimitHeaders(rate));
  await recordApiUsage(key.id,key.userId,req,200,Date.now()-started);
  return response;
}
