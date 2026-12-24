import crypto from 'node:crypto';
const E=process.env;
const mac=s=>crypto.createHmac('sha256',E.SESSION_SECRET).update(s).digest('base64url');
export const sign=o=>{const b=Buffer.from(JSON.stringify(o)).toString('base64url');return b+'.'+mac(b)};
export const cookie=(req,n)=>(req.headers.cookie||'').split('; ').find(c=>c.startsWith(n+'='))?.slice(n.length+1);
const ids=v=>(v||'').split(',').map(s=>s.trim()).filter(Boolean);
const has=(env,list)=>ids(env).some(x=>list.includes(x));
export const role=(id,r=[])=>ids(E.ADMIN_IDS).includes(id)||has(E.ADMIN_ROLE_ID,r)?'admin':ids(E.TEAM_IDS).includes(id)||has(E.TEAM_ROLE_ID||'1535307967715348490',r)?'team':null;
export function user(req){
  const [b,s]=(cookie(req,'s')||'').split('.');
  if((E.SESSION_SECRET||'').length<32||!s||s.length!==43||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(mac(b))))return null;
  const u=JSON.parse(Buffer.from(b,'base64url'));
  return u.exp>Date.now()&&u.role?u:null;
}
