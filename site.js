const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CATS=['Bot','Strona','Grafika','Montaż','Server design','Java','Inne'];
const SKILLS=['Montaż','Grafika','Logo','Banery','Animacje','Miniatury','Strony','Server design','Boty','Java'];
const switches=v=>'<p>Czym się zajmujesz?</p>'+SKILLS.map(k=>`<label class="sw">${k}<input type="checkbox" name="spec" value="${k}" ${String(v||'').split(', ').includes(k)?'checked':''}></label>`).join('')+'<br>';
let D,me,filter='Wszystkie',edit=null;
const root=document.documentElement;
try{root.dataset.t=localStorage.t||'dark'}catch{root.dataset.t='dark'}
$('#theme').onclick=()=>{root.dataset.t=root.dataset.t==='dark'?'light':'dark';try{localStorage.t=root.dataset.t}catch{}};
const mine=p=>me&&(me.role==='admin'||p.by===me.id);
function render(){
  const s=D.site;$('#title').textContent=s.title;$('#sub').textContent=s.sub;
  document.querySelectorAll('.dc').forEach(a=>{a.href=s.discord;a.target='_blank';a.rel='noopener'});
  $('#tabs').innerHTML=['Wszystkie',...CATS].map(c=>`<button class="btn ${c===filter?'':'ghost'}" data-f="${c}">${c}</button>`).join('');
  $('#projects').innerHTML=D.projects.filter(p=>(filter==='Wszystkie'||p.cat===filter)&&[p.title,p.desc,D.profiles[p.by]?.name].join(' ').toLowerCase().includes($('#q').value.toLowerCase())).sort((a,b)=>$('#sort').value==='az'?a.title.localeCompare(b.title,'pl'):0).map(p=>`<article class="card">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy">`:''}<h3>${esc(p.title)}</h3><div class="who">${D.profiles[p.by]?.avatar?`<img class="av" src="${esc(D.profiles[p.by].avatar)}" alt="">`:''}<span><b>${esc(D.profiles[p.by]?.name)}</b><br><small>${esc(p.cat)}</small></span></div><p>${esc(p.desc)}</p>${p.link?`<a href="${esc(p.link)}" target="_blank" rel="noopener"><b>Zobacz projekt</b></a> `:''}${mine(p)?`<br><button class="btn ghost" data-e="${p.id}">Edytuj</button> <button class="btn ghost" data-d="${p.id}">Usuń</button>`:''}</article>`).join('')||'<p>Nic tu nie ma. Zmień filtr albo dodaj projekt w panelu.</p>';
  $('#people').innerHTML=Object.entries(D.profiles).map(([id,p])=>{const sp=String(p.spec||'').split(', ').filter(Boolean),av=String(p.avatar||'');return `<article class="card cr"><div class="top">${av?`<img class="pf" src="${esc(av.startsWith('https://cdn.discordapp.com/avatars/')?av+'?size=256':av)}" alt="${esc(p.name)}">`:''}<span class="badge">${esc(sp[0]||'Ekipa')}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.bio)}</p><div class="tags">${sp.map(t=>`<span>${esc(t)}</span>`).join('')}</div><a class="go" href="#realizacje" data-who="${esc(p.name)}"><b>Zobacz portfolio →</b><small>Projekty: ${D.projects.filter(x=>x.by===id).length}</small></a></article>`}).join('')||'<p>Ekipa wkrótce się przedstawi.</p>';
  $('#faqs').innerHTML=s.faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
}
const inp=(n,l,v='')=>`<input name="${n}" placeholder="${l}" value="${esc(v)}">`;
const area=(n,l,v='')=>`<textarea name="${n}" rows="4" placeholder="${l}">${esc(v)}</textarea>`;
const form=(a,h,body,btn)=>`<form class="card" data-a="${a}"><h3>${h}</h3><br>${body}<button class="btn">${btn}</button></form>`;
function dash(){
  if(!me){$('#dash').innerHTML=`<p>${location.search.includes('brak')?'Nie masz rangi ekipy na serwerze.':location.search.includes('blad=discord')?'Discord odrzucił logowanie. Sprawdź DISCORD_CLIENT_SECRET i Redirect.':location.search.includes('blad')?'Sesja wygasła, spróbuj jeszcze raz.':'Tylko dla ekipy.'}</p><br><a class="btn" href="/api/auth?a=login">Zaloguj przez Discord</a>`;return}
  const p=D.projects.find(x=>x.id===edit)||{},pr=D.profiles[me.id]||{name:me.name},s=D.site;
  $('#dash').innerHTML=`<div class="card me">${me.avatar?`<img class="av" src="${esc(me.avatar)}" alt="">`:''}<div><b>${esc(me.name)}</b><br><small>${me.role==='admin'?'Admin':'Ekipa'}, twoje prace: ${D.projects.filter(x=>x.by===me.id).length}</small></div><a class="btn ghost" style="margin-left:auto" href="/api/auth?a=logout">Wyloguj</a></div><div class="grid">`+
  form('project',edit?'Edytuj projekt':'Nowy projekt',inp('title','Tytuł',p.title)+`<select name="cat">${CATS.filter(c=>me.cats.includes(c)).map(c=>`<option ${c===p.cat?'selected':''}>${c}</option>`).join('')}</select>`+area('desc','Opis',p.desc)+inp('link','Link https://… (opcjonalnie)',p.link)+'<input type="file" name="file" accept="image/*">','Zapisz projekt')+
  form('profile','Mój profil',inp('name','Nazwa',pr.name)+switches(pr.spec)+area('bio','O mnie',pr.bio),'Zapisz profil')+
  (me.role==='admin'?form('site','Edycja strony',inp('title','Nagłówek',s.title)+inp('sub','Podtytuł',s.sub)+inp('discord','Link do Discorda',s.discord)+area('faq','FAQ: pytanie | odpowiedź (każde w nowej linii)',s.faq.map(f=>f.join(' | ')).join('\n')),'Zapisz stronę'):'')+'</div>';
}
async function shrink(f){
  const i=await createImageBitmap(f),k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');
  c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.82).split(',')[1];
}
async function send(body){
  const r=await fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json();
  if(!r.ok)throw new Error(j.error);
  D=j.data;edit=null;render();dash();alert('Zapisane. Zdjęcia i zmiany dla innych pojawią się za około minutę.');
}
document.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,btn=f.querySelector('button');btn.disabled=true;
  try{
    const b={...Object.fromEntries(new FormData(f)),action:f.dataset.a};
    if(b.action==='profile')b.spec=new FormData(f).getAll('spec').join(', ');
    if(b.action==='project'){b.id=edit;if(b.file.size)b.image=await shrink(b.file);delete b.file}
    await send(b);
  }catch(x){alert(x.message)}
  btn.disabled=false;
});
document.addEventListener('click',e=>{
  const {f,e:ed,d}=e.target.dataset;
  if(f){filter=f;render()}
  if(ed){edit=ed;dash();location.hash='panel'}
  if(d&&confirm('Usunąć projekt?'))send({action:'delete',id:d}).catch(x=>alert(x.message));
});
for(let i=0;i<14;i++){const d=document.createElement('i');d.className='dot';d.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*6}s`;$('header').append(d)}
$('#q').oninput=$('#sort').onchange=()=>render();
document.addEventListener('click',e=>{if(e.target.matches('#projects .card>img')){$('#zoom img').src=e.target.src;$('#zoom').showModal()}else if(e.target.closest('#zoom'))$('#zoom').close()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-who]');if(a){filter='Wszystkie';$('#q').value=a.dataset.who;render()}});
$('#burger').onclick=()=>$('nav').classList.toggle('open');
$('#links').onclick=e=>{if(e.target.closest('a'))$('nav').classList.remove('open')};
let H=26,S=.84,V=.93;
const rgb=()=>[5,3,1].map(n=>{const k=(n+H/60)%6;return Math.round((V-V*S*Math.max(0,Math.min(k,4-k,1)))*255)});
const lum=a=>a.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(1);
function paint(){
  const c=rgb(),hex='#'+c.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase(),dec=parseInt(hex.slice(1),16),l=lum(c);
  $('#big').style.cssText=`background:${hex};color:${l>.3?'#000':'#fff'}`;$('#big').innerHTML=`${hex}<small>${c.join(', ')}</small>`;
  $('#sv').style.background=`linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${H},100%,50%))`;
  $('#sv i').style.left=S*100+'%';$('#sv i').style.top=(1-V)*100+'%';$('#hue').value=H;
  if(document.activeElement!==$('#hex'))$('#hex').value=hex;
  $('#emb').style.borderColor=$('#role').style.color=$('#ment').style.color=hex;$('#ment').style.background=hex+'33';
  $('#codes').innerHTML=[hex,`rgb(${c.join(', ')})`,String(dec),JSON.stringify({embeds:[{title:'Raccoon Code',color:dec}]})].map(t=>`<button class="btn ghost" data-copy="${esc(t)}">${esc(t)}</button>`).join('');
  $('#contr').textContent=`Kontrast nicku: ciemny motyw ${ratio(l,lum([49,51,56]))}:1, jasny ${ratio(l,1)}:1 (czytelnie od ok. 4.5:1).`;
}
function setHex(h){
  const m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return;
  const [r,g,b]=[0,2,4].map(i=>parseInt(m[1].substr(i,2),16)/255),x=Math.max(r,g,b),d=x-Math.min(r,g,b);
  V=x;S=x?d/x:0;if(d)H=Math.round(60*(x===r?(g-b)/d+6:x===g?(b-r)/d+2:(r-g)/d+4))%360;paint();
}
const pick=e=>{if(!e.buttons)return;const r=$('#sv').getBoundingClientRect(),f=v=>Math.min(1,Math.max(0,v));S=f((e.clientX-r.left)/r.width);V=1-f((e.clientY-r.top)/r.height);paint()};
$('#sv').onpointerdown=e=>{$('#sv').setPointerCapture(e.pointerId);pick(e)};$('#sv').onpointermove=pick;
$('#hue').oninput=e=>{H=+e.target.value;paint()};
$('#hex').oninput=e=>setHex(e.target.value);
$('#rnd').onclick=()=>{H=Math.random()*360|0;S=.5+Math.random()/2;V=.6+Math.random()*.4;paint()};
$('#pre').innerHTML='E06A26 FBC02D 5051E8 57F287 FEE75C EB459E ED4245 3BA55C 00B0F4 8E44AD 23272A F2EFE8'.split(' ').map(h=>`<button data-c="${h}" aria-label="#${h}"></button>`).join('');
document.querySelectorAll('[data-c]').forEach(b=>{b.style.background='#'+b.dataset.c;b.onclick=()=>setHex(b.dataset.c)});
$('#codes').onclick=async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Skopiowano ✓'}catch{b.textContent='Zaznacz i skopiuj: '+b.dataset.copy}};
paint();
const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}));
document.querySelectorAll('main>section').forEach(x=>{x.classList.add('rv');io.observe(x)});
addEventListener('scroll',()=>{const d=document.documentElement;$('#bar').style.width=d.scrollTop/(d.scrollHeight-d.clientHeight||1)*100+'%'},{passive:true});
function view(){
  const h=location.hash;document.body.classList.toggle('p',h==='#panel'||(!h&&location.pathname==='/panel'));
  document.body.classList.toggle('k',h==='#kolory'||(!h&&location.pathname==='/kolory'));
  if(h)document.querySelector(h)?.scrollIntoView();
}
addEventListener('hashchange',view);view();
(async()=>{
  D=await(await fetch('data.json',{cache:'no-store'})).json();
  me=await fetch('/api/auth?a=me').then(r=>r.json()).then(j=>j.user).catch(()=>null);
  render();dash();view();
})();
