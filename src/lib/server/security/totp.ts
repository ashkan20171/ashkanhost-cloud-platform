import { createHmac, randomBytes } from 'node:crypto';
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32Encode(buf:Buffer){let bits=0,val=0,out='';for(const b of buf){val=(val<<8)|b;bits+=8;while(bits>=5){out+=alphabet[(val>>>(bits-5))&31];bits-=5;}}if(bits)out+=alphabet[(val<<(5-bits))&31];return out;}
function decode(s:string){let bits=0,val=0,out:number[]=[];for(const c of s.replace(/=+$/,'').toUpperCase()){const n=alphabet.indexOf(c);if(n<0)throw new Error('INVALID_BASE32');val=(val<<5)|n;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);}
export function generateSecret(){return base32Encode(randomBytes(20));}
export function totp(secret:string, counter:number){const key=decode(secret),buf=Buffer.alloc(8);buf.writeBigUInt64BE(BigInt(counter));const h=createHmac('sha1',key).update(buf).digest();const o=h[h.length-1]&15;const n=((h[o]&127)<<24)|((h[o+1]&255)<<16)|((h[o+2]&255)<<8)|(h[o+3]&255);return String(n%1000000).padStart(6,'0');}
export function verifyTotp(secret:string,code:string,window=1){const now=Math.floor(Date.now()/1000/30);return Array.from({length:window*2+1},(_,i)=>totp(secret,now+i-window)).includes(code);}
