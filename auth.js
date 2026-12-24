import crypto from 'node:crypto';
import {sign,cookie,user,role} from './_lib.js';
const C='; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=';
export default async function handler(req,res){
  const E=process.env,{a,code,state}=req.query,redirect=E.SITE_URL+'/api/auth',client=E.DISCORD_CLIENT_ID||'1388847248711876782';
  const go=(to,c)=>{if(c)res.setHeader('Set-Cookie',c);res.redirect(302,to)};
  if(a==='me')return res.json({user:user(req)});
  if(a==='logout')return go('/','s='+C+0);
  if((E.SESSION_SECRET||'').length<32)return res.status(500).send('Ustaw SESSION_SECRET (min. 32 znaki).');
  if(a==='login'){
    const st=crypto.randomBytes(16).toString('hex');
    return go('https://discord.com/oauth2/authorize?'+new URLSearchParams({client_id:client,response_type:'code',scope:'identify guilds.members.read',redirect_uri:redirect,state:st}),'st='+st+C+600);
  }
  if(!code||!state||state!==cookie(req,'st'))return go('/#panel');
  const t=await(await fetch('https://discord.com/api/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:client,client_secret:E.DISCORD_CLIENT_SECRET,grant_type:'authorization_code',code,redirect_uri:redirect})})).json();
  const d=await(await fetch('https://discord.com/api/users/@me',{headers:{Authorization:'Bearer '+t.access_token}})).json();
  const m=(E.GUILD_ID||='1484249499328319612')?await(await fetch(`https://discord.com/api/users/@me/guilds/${E.GUILD_ID}/member`,{headers:{Authorization:'Bearer '+t.access_token}})).json():{};
  const r=d.id&&role(d.id,m.roles||[]);
  if(!r)return go('/?brak=1#panel');
  const avatar=d.avatar?`https://cdn.discordapp.com/avatars/${d.id}/${d.avatar}.png`:'https://cdn.discordapp.com/embed/avatars/0.png';
  go('/#panel','s='+sign({id:d.id,name:d.global_name||d.username,avatar,role:r,exp:Date.now()+864e5})+C+86400);
}
