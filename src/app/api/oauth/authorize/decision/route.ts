import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { createAuthorizationCode, validRedirect, validScopes } from '@/lib/server/oauth';
export const dynamic='force-dynamic';

export async function POST(req:Request){
  const url=new URL(req.url); const body=await req.json().catch(()=>({}));
  const clientId=String(body.client_id||''); const redirectUri=String(body.redirect_uri||''); const responseType=String(body.response_type||'code');
  const requestedScope=String(body.scope||'read'); const state=body.state?String(body.state):''; const challenge=body.code_challenge?String(body.code_challenge):''; const method=body.code_challenge_method?String(body.code_challenge_method):'';
  const decision=body.decision==='approve'?'approve':'deny';
  if(responseType!=='code') return NextResponse.json({error:'unsupported_response_type'},{status:400});
  const app=await db.query('SELECT id,redirect_uris,scopes,enabled,pkce_required FROM developer_apps WHERE client_id=$1 LIMIT 1',[clientId]);
  if(app.rowCount!==1||!app.rows[0].enabled||!validRedirect(app.rows[0].redirect_uris,redirectUri)) return NextResponse.json({error:'invalid_client_or_redirect'},{status:400});
  const scopes=validScopes(requestedScope,app.rows[0].scopes); if(!scopes.length) return NextResponse.json({error:'invalid_scope'},{status:400});
  if(app.rows[0].pkce_required && (!challenge||method!=='S256')) return NextResponse.json({error:'invalid_request',error_description:'S256 PKCE is required.'},{status:400});
  if(challenge&&method!=='S256') return NextResponse.json({error:'invalid_request',error_description:'Only S256 PKCE is supported.'},{status:400});
  let user; try{user=await requireSession()}catch{return NextResponse.json({error:'login_required'},{status:401});}
  const out=new URL(redirectUri); if(state)out.searchParams.set('state',state);
  if(decision==='deny'){
    out.searchParams.set('error','access_denied');
    await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type,ip_address,user_agent) VALUES($1,$2,'authorization_code','consent_denied',$3,$4)`,[app.rows[0].id,user.id,req.headers.get('x-forwarded-for')||null,req.headers.get('user-agent')]);
    return NextResponse.json({redirect:out.toString()});
  }
  await db.query(`INSERT INTO oauth_consents(app_id,user_id,scope,granted_at,revoked_at,last_reviewed_at,last_reviewed_ip) VALUES($1,$2,$3,NOW(),NULL,NOW(),$4) ON CONFLICT(app_id,user_id) DO UPDATE SET scope=EXCLUDED.scope,revoked_at=NULL,last_reviewed_at=NOW(),last_reviewed_ip=EXCLUDED.last_reviewed_ip`,[app.rows[0].id,user.id,scopes.join(' '),req.headers.get('x-forwarded-for')||null]);
  const {code,codeHash}=createAuthorizationCode();
  await db.query(`INSERT INTO oauth_authorization_codes(app_id,user_id,code_hash,redirect_uri,scope,code_challenge,code_challenge_method,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,NOW()+INTERVAL '5 minutes')`,[app.rows[0].id,user.id,codeHash,redirectUri,scopes.join(' '),challenge,method]);
  await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type,ip_address,user_agent) VALUES($1,$2,'authorization_code','consent_approved',$3,$4)`,[app.rows[0].id,user.id,req.headers.get('x-forwarded-for')||null,req.headers.get('user-agent')]);
  out.searchParams.set('code',code);
  return NextResponse.json({redirect:out.toString()});
}
