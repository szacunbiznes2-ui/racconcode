import crypto from 'node:crypto';
import {user} from './_lib.js';
const E=process.env;
async function gh(path,method='GET',body){
  const branch=E.GITHUB_BRANCH||'main';
  const r=await fetch(`https://api.github.com/repos/${E.GITHUB_REPO}/contents/${path}${method==='GET'?'?ref='+branch:''}`,{method,headers:{Authorization:'Bearer '+E.GITHUB_TOKEN,'User-Agent':'raccoon'},body:body&&JSON.stringify({...body,branch})});
  if(!r.ok)throw new Error('GitHub '+r.status);
  return r.json();
}
const str=(v,n)=>String(v??'').trim().slice(0,n);
const url=v=>/^https:\/\/\S+$/.test(v||'')?str(v,300):'';
const hits=new Map();
const tooMany=id=>{const t=Date.now(),l=(hits.get(id)||[]).filter(x=>t-x<6e5);l.push(t);hits.set(id,l);return l.length>20};
export default async function handler(req,res){
  const u=user(req);
  if(req.method!=='POST'||!u)return res.status(401).json({error:'Zaloguj się kontem z ekipy.'});
  if(req.headers.origin!=='https://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).json({error:'Zablokowane.'});
  if(tooMany(u.id))return res.status(429).json({error:'Za dużo zmian, odczekaj 10 minut.'});
  try{
    const b=req.body,file=await gh('data.json');
    const data=JSON.parse(Buffer.from(file.content,'base64'));
    if(u.owner&&data.profiles.me){data.profiles[u.id]??={...data.profiles.me,avatar:u.avatar};delete data.profiles.me;data.projects.forEach(p=>{if(p.by==='me')p.by=u.id})}
    const old=data.projects.find(p=>p.id===b.id);
    if(old&&old.by!==u.id&&u.role!=='admin')return res.status(403).json({error:'To nie Twój projekt.'});
    if(b.action==='project'&&!u.cats.includes(b.cat))return res.status(403).json({error:'Nie masz rangi do tej kategorii.'});
    let drop;
    if(b.action==='project'){
      const p={id:old?.id||crypto.randomUUID(),by:old?.by||u.id,title:str(b.title,80),cat:str(b.cat,30),desc:str(b.desc,600),link:url(b.link),img:old?.img||''};
      if(!p.title)return res.status(400).json({error:'Podaj tytuł.'});
      if(b.image){
        if(typeof b.image!=='string'||b.image.length>3e6||!/^\/9j\/[A-Za-z0-9+/]+=*$/.test(b.image))return res.status(400).json({error:'Zły plik obrazu.'});
        drop=p.img;p.img=`uploads/${crypto.randomUUID()}.jpg`;
        await gh(p.img,'PUT',{message:'portfolio: obraz',content:b.image});
      }
      if(old)Object.assign(old,p);else data.projects.unshift(p);
      data.profiles[u.id]={name:u.name,bio:'',spec:'',...data.profiles[u.id],avatar:u.avatar};
    }else if(b.action==='delete'&&old){
      drop=old.img;data.projects=data.projects.filter(p=>p!==old);
    }else if(b.action==='profile'){
      data.profiles[u.id]={name:str(b.name,40)||u.name,bio:str(b.bio,300),spec:str(b.spec,100),avatar:u.avatar};
    }else if(b.action==='site'&&u.role==='admin'){
      data.site={title:str(b.title,80),sub:str(b.sub,200),discord:url(b.discord),faq:str(b.faq,4000).split('\n').filter(l=>l.includes('|')).map(l=>{const [q,...a]=l.split('|');return[q.trim(),a.join('|').trim()]})};
    }else return res.status(400).json({error:'Nieznana akcja.'});
    await gh('data.json','PUT',{message:'portfolio: aktualizacja',sha:file.sha,content:Buffer.from(JSON.stringify(data,null,1)).toString('base64')});
    if(drop?.startsWith('uploads/'))await gh(drop,'GET').then(f=>gh(drop,'DELETE',{message:'portfolio: usuń obraz',sha:f.sha})).catch(()=>{});
    res.json({data});
  }catch(e){console.error(e);res.status(500).json({error:e.message.startsWith('GitHub ')?e.message+': sprawdź GITHUB_TOKEN i GITHUB_REPO.':'Nie udało się zapisać, spróbuj ponownie.'})}
}
