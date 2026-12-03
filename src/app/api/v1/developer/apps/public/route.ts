import {NextResponse} from 'next/server';
import {db} from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(req:Request){const id=new URL(req.url).searchParams.get('client_id')||'';if(!id)return NextResponse.json({error:'client_id_required'},{status:400});const r=await db.query('SELECT id,name,client_id,scopes,redirect_uris,enabled,pkce_required FROM developer_apps WHERE client_id=$1 LIMIT 1',[id]);if(r.rowCount!==1||!r.rows[0].enabled)return NextResponse.json({error:'not_found'},{status:404});return NextResponse.json({data:{id:r.rows[0].id,name:r.rows[0].name,client_id:r.rows[0].client_id,scopes:r.rows[0].scopes,redirect_uris:r.rows[0].redirect_uris,pkce_required:r.rows[0].pkce_required}})}
