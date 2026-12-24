import crypto from 'node:crypto';
import {sign,cookie,user,access} from './_lib.js';
const C='; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=';
export default async function handler(req,res){
  const E=process.env,{a,code,state}=req.query;
  const redirect=(E.SITE_URL||'https://'+req.headers.host).replace(/\/+$/,'')+'/api/auth';
  const client=E.DISCORD_CLIENT_ID||'1388847248711876782',guild=E.GUILD_ID||'1484249499328319612';
  const go=(to,c)=>{if(c)res.setHeader('Set-Cookie',c);res.redirect(302,to)};
  if(a==='me')return res.json({user:user(req)});
  if(a==='logout')return go('/','s='+C+0);
  const miss=['DISCORD_CLIENT_SECRET','SESSION_SECRET'].filter(k=>!E[k]);
  if((E.SESSION_SECRET||'').length<32&&!miss.includes('SESSION_SECRET'))miss.push('SESSION_SECRET (min. 32 znaki)');
  if(miss.length)return res.status(500).send('Brakuje w Vercel → Environment Variables: '+miss.join(', ')+'. Po dodaniu zrób Redeploy.');
  if(a==='login'){
    const st=crypto.randomBytes(16).toString('hex');
    return go('https://discord.com/oauth2/authorize?'+new URLSearchParams({client_id:client,response_type:'code',scope:'identify guilds.members.read',redirect_uri:redirect,state:st}),'st='+st+C+600);
  }
  if(!code||!state||state!==cookie(req,'st'))return go('/?blad=sesja#panel');
  const t=await(await fetch('https://discord.com/api/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:client,client_secret:E.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code,redirect_uri:redirect})})).json();
  if(!t.access_token)return go('/?blad=discord#panel');
  const get=async p=>(await fetch('https://discord.com/api/users/@me'+p,{headers:{Authorization:'Bearer '+t.access_token}})).json();
  const d=await get(''),m=await get(`/guilds/${guild}/member`),acc=d.id&&access(d.id,m.roles||[]);
  if(!acc)return go('/?brak=1#panel');
  const avatar=d.avatar?`https://cdn.discordapp.com/avatars/${d.id}/${d.avatar}.png`:'https://cdn.discordapp.com/embed/avatars/0.png';
  go('/#panel','s='+sign({id:d.id,name:d.global_name||d.username,avatar,...acc,exp:Date.now()+864e5})+C+86400);
}
