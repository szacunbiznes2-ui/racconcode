import crypto from 'node:crypto';
const E=process.env;
const CATS=['Bot','Strona','Grafika','Montaż','Server design','Java','Inne'];
const ADMIN=['1484249499852476564','1484249499852476562']; // właściciel, zarząd
const SPEC={'1535308682311639142':'Bot','1551212513859866665':'Montaż','1535308450081415169':'Grafika','1535308083985911990':'Server design','1535308062561280042':'Java'};
const TEAM='1535307967715348490';
const ids=v=>(v||'').split(',').map(s=>s.trim()).filter(Boolean);
export function access(id,roles=[]){
  const owner=ids(E.ADMIN_IDS).includes(id)||roles.includes(ADMIN[0]);
  if(owner||roles.includes(ADMIN[1]))return{role:'admin',owner,cats:CATS};
  const spec=roles.map(r=>SPEC[r]).filter(Boolean);
  if(spec.length||roles.includes(TEAM)||ids(E.TEAM_IDS).includes(id))return{role:'team',cats:[...spec,'Strona','Inne']};
  return null;
}
const mac=s=>crypto.createHmac('sha256',E.SESSION_SECRET).update(s).digest('base64url');
export const sign=o=>{const b=Buffer.from(JSON.stringify(o)).toString('base64url');return b+'.'+mac(b)};
export const cookie=(req,n)=>(req.headers.cookie||'').split('; ').find(c=>c.startsWith(n+'='))?.slice(n.length+1);
export function user(req){
  const [b,s]=(cookie(req,'s')||'').split('.');
  if((E.SESSION_SECRET||'').length<32||!s||s.length!==43||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(mac(b))))return null;
  const u=JSON.parse(Buffer.from(b,'base64url'));
  return u.exp>Date.now()&&u.cats?u:null;
}
