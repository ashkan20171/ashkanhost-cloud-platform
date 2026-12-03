import { apiError,apiOk,readJson } from '@/lib/server/http';
import { requirePermission } from '@/lib/server/permissions';
import { getAdminSettings,updateFlag,updateSetting } from '@/lib/server/settings-service';
export const dynamic='force-dynamic';
export async function GET(){try{await requirePermission('settings.manage');return apiOk(await getAdminSettings());}catch{return apiError('FORBIDDEN','دسترسی مجاز نیست.',403);}}
export async function PATCH(req:Request){try{const u=await requirePermission('settings.manage');const b=await readJson(req) as any;if(!b)return apiError('INVALID_JSON','بدنه معتبر نیست.');if(typeof b.key==='string')return apiOk(await updateSetting(b.key,b.value,u.id,b.isSecret===true));if(typeof b.flag==='string'&&typeof b.enabled==='boolean')return apiOk(await updateFlag(b.flag,b.enabled,u.id));return apiError('INVALID_INPUT','پارامترهای تنظیمات نامعتبر است.');}catch{return apiError('UPDATE_FAILED','به‌روزرسانی ناموفق بود.',400);}}
