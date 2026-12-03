import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { createAuthorizationCode, validRedirect, validScopes } from '@/lib/server/oauth';
export const dynamic='force-dynamic';

function consentUrl(locale:string, params:URLSearchParams){
  const out=new URL(`/${locale}/oauth/authorize`, 'http://ashkanhost.local');
  params.forEach((value,key)=>out.searchParams.set(key,value));
  return out.pathname+out.search;
}

export async function GET(req:Request){
  const url=new URL(req.url); const p=url.searchParams;
  const clientId=p.get('client_id')||''; const redirectUri=p.get('redirect_uri')||''; const responseType=p.get('response_type')||'';
  const requestedScope=p.get('scope')||'read'; const state=p.get('state'); const challenge=p.get('code_challenge'); const method=p.get('code_challenge_method');
  const locale=p.get('locale')==='en'?'en':'fa';
  if(responseType!=='code') return NextResponse.json({error:'unsupported_response_type'}, {status:400});
  const app=await db.query('SELECT id,name,user_id,redirect_uris,scopes,enabled,pkce_required FROM developer_apps WHERE client_id=$1 LIMIT 1',[clientId]);
  if(app.rowCount!==1||!app.rows[0].enabled||!validRedirect(app.rows[0].redirect_uris,redirectUri)) return NextResponse.json({error:'invalid_client_or_redirect'}, {status:400});
  const scopes=validScopes(requestedScope,app.rows[0].scopes); if(!scopes.length) return NextResponse.json({error:'invalid_scope'}, {status:400});
  if(app.rows[0].pkce_required && (!challenge || method!=='S256')) return NextResponse.json({error:'invalid_request',error_description:'S256 PKCE is required.'},{status:400});
  if(challenge && method!=='S256') return NextResponse.json({error:'invalid_request',error_description:'Only S256 PKCE is supported.'},{status:400});
  try {
    const user=await requireSession();
    const consent=await db.query('SELECT scope,revoked_at FROM oauth_consents WHERE app_id=$1 AND user_id=$2 LIMIT 1',[app.rows[0].id,user.id]);
    const granted=new Set(String(consent.rows[0]?.scope||'').split(/\s+/).filter(Boolean));
    const sufficient=consent.rowCount===1 && !consent.rows[0].revoked_at && scopes.every((s:string)=>granted.has(s));
    if(!sufficient){
      const consentParams=new URLSearchParams(p); consentParams.set('locale',locale);
      return NextResponse.redirect(new URL(consentUrl(locale,consentParams),url.origin));
    }
    const {code,codeHash}=createAuthorizationCode();
    await db.query(`INSERT INTO oauth_authorization_codes(app_id,user_id,code_hash,redirect_uri,scope,code_challenge,code_challenge_method,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,NOW()+INTERVAL '5 minutes')`,[app.rows[0].id,user.id,codeHash,redirectUri,scopes.join(' '),challenge,method]);
    await db.query(`INSERT INTO oauth_token_events(app_id,user_id,token_type,event_type,ip_address,user_agent) VALUES($1,$2,'authorization_code','auto_approved',$3,$4)`,[app.rows[0].id,user.id,url.hostname==='localhost'?null:(req.headers.get('x-forwarded-for')||null),req.headers.get('user-agent')]);
    const out=new URL(redirectUri);out.searchParams.set('code',code);if(state)out.searchParams.set('state',state);return NextResponse.redirect(out);
  } catch { return NextResponse.json({error:'login_required'}, {status:401}); }
}
