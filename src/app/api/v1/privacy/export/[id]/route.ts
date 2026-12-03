import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireSession } from '@/lib/server/auth';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  try{const user=await requireSession();const {id}=await params;const r=await db.query(`SELECT id,request_type,status,result,expires_at FROM privacy_requests WHERE id=$1 AND user_id=$2`,[id,user.id]);if(r.rowCount!==1)return NextResponse.json({error:'NOT_FOUND'},{status:404});const x=r.rows[0];if(x.status!=='completed'||!x.result)return NextResponse.json({error:'EXPORT_NOT_READY',status:x.status},{status:409});if(x.expires_at&&new Date(x.expires_at)<=new Date())return NextResponse.json({error:'EXPORT_EXPIRED'},{status:410});return new NextResponse(JSON.stringify(x.result,null,2),{headers:{'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="ashkanhost-data-export-${x.id}.json"`}});}catch{return NextResponse.json({error:'UNAUTHENTICATED'},{status:401});}
}
