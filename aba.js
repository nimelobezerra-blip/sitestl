// Aba Personalizar: formulário, imagem 3D e downloads. A geometria é feita em trabalho.js.
let startPz=()=>{};
{const $=i=>document.getElementById(i),KEY='stlpz';let on=false,w,n=0,wait=new Map,F=null,V=null,tm,run=0,busy=false,again=false,ok=false;
const CO=[['Verde','#00ae42'],['Preto','#2a2a2e'],['Branco','#f1f1ee'],['Rosa','#f06ba8'],['Roxo','#7b4fe0'],['Azul','#2f6bff'],['Laranja','#ff7a1a'],['Vermelho','#d92b2b']];
const st={font:0,fit:'175',cor:0,mod:'s'};
const call=(type,x={},tr=[])=>w==='pagina'?new Promise(r=>setTimeout(r,30)).then(()=>pzFaz({type,...x})):new Promise((r,j)=>{const id=++n;wait.set(id,[r,j]);w.postMessage({id,type,...x},tr)});
const opt=()=>({rows:[$('p1').value,$('p2').value,$('p3').value],font:st.font,h:+$('ph').value,size:$('ps').value/100,fill:$('pe').checked,both:$('pd').checked,fit:st.fit,mod:st.mod});
const keep=()=>{try{localStorage[KEY]=JSON.stringify({...st,v:['p1','p2','p3','ph','ps'].map(i=>$(i).value),c:[$('pe').checked,$('pd').checked]})}catch(e){}};
const load=()=>{try{const k=JSON.parse(localStorage[KEY]);['p1','p2','p3','ph','ps'].forEach((i,j)=>$(i).value=k.v[j]);[$('pe').checked,$('pd').checked]=k.c;st.font=k.font;st.fit=k.fit;st.cor=k.cor;if(k.mod)st.mod=k.mod}catch(e){}};
const say=t=>{$('pwt').hidden=!t;if(t)$('pwt').firstChild.textContent=t};
const glyph=(f,s)=>{let x=0,d='';for(const c of s){if(c===' '){x+=f.sp;continue}const g=f.g[c];if(!g)continue;for(const k of g[1]){for(let i=0;i<k.length;i+=2)d+=(i?'L':'M')+(k[i]+x)+' '+-k[i+1];d+='Z'}x+=g[0]}return`<svg viewBox="-20 -860 ${Math.max(x+40,400)} 1120" aria-hidden="true"><path d="${d}"/></svg>`};
const labels=()=>{const s=st.mod==='s';if(!s&&st.fit==='177')st.fit='176';for(const b of $('pmo').children)b.setAttribute('aria-pressed',b.dataset.m===st.mod);for(const e of document.querySelectorAll('[data-so]'))e.hidden=e.dataset.so!==st.mod;V&&V.lid(!s);$('oh').textContent=(+$('ph').value).toLocaleString('pt-BR',{minimumFractionDigits:1})+' mm';$('os').textContent=$('ps').value+'%';
 for(const b of $('pft').children)b.setAttribute('aria-pressed',b.dataset.t===st.fit);for(const b of $('pco').children)b.setAttribute('aria-pressed',+b.dataset.k===st.cor);for(const b of $('pfo').children)b.setAttribute('aria-pressed',+b.dataset.l===st.font)};
const fonts=()=>{const t=($('p1').value.trim()||'Nome').slice(0,7);$('pfo').innerHTML=F.map((f,i)=>`<button type="button" data-l="${i}" aria-label="${f.n}" title="${f.n}">${glyph(f,t)}</button>`).join('');labels()};
const geo=m=>{const p=new Float32Array(m.t.length*3);for(let i=0;i<m.t.length;i++)p.set(m.v.subarray(3*m.t[i],3*m.t[i]+3),3*i);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.computeVertexNormals();return g};
function view(cap){
 const cv=$('pcv'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),S=new THREE.Scene,C=new THREE.PerspectiveCamera(28,1,1,900),root=new THREE.Group,mat=new THREE.MeshStandardMaterial({roughness:.62,metalness:0,flatShading:true});
 R.outputEncoding=THREE.sRGBEncoding;S.add(new THREE.HemisphereLight(0xffffff,0x5a6075,.55));const l=new THREE.DirectionalLight(0xffffff,.95);l.position.set(-90,150,70);S.add(l);const l2=new THREE.DirectionalLight(0xffffff,.28);l2.position.set(110,-30,120);S.add(l2);
 // peça deitada, como se lê o nome: z da peça vai para a direita, +y da peça para quem vê
 const inn=new THREE.Group;inn.matrixAutoUpdate=false;inn.matrix.set(0,0,1,-30, 1,0,0,-3.05, 0,1,0,0, 0,0,0,1);root.add(inn);S.add(root);
 const body=new THREE.Mesh(new THREE.BufferGeometry,mat),lid=new THREE.Mesh(geo(cap),mat);lid.rotation.x=Math.PI;inn.add(body,lid);
 let ry=-.42,rx=.3,gap=0,goal=0,tr=null,raf=0;const draw=()=>{raf=0;let more=false;if(Math.abs(goal-gap)>.05){gap+=(goal-gap)*.2;more=true}else gap=goal;if(tr!==null){if(Math.abs(tr-ry)>.01){ry+=(tr-ry)*.16;more=true}else{ry=tr;tr=null}}
  lid.position.z=-gap;root.rotation.set(rx,ry,0);const a=cv.clientWidth,b=cv.clientHeight;if(!a)return;const q=R.getPixelRatio();if(cv.width!==Math.floor(a*q)||cv.height!==Math.floor(b*q))R.setSize(a,b,false);C.aspect=a/b;const half=Math.max(24,(45+gap*.55)/C.aspect);C.position.set(-gap*.35,0,half/Math.tan(14*Math.PI/180)+14);C.updateProjectionMatrix();R.render(S,C);if(more)ask()};
 const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)};R.setPixelRatio(Math.min(2,devicePixelRatio||1));new ResizeObserver(ask).observe(cv);
 let d=null;cv.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];tr=null;try{cv.setPointerCapture(e.pointerId)}catch(x){}});cv.addEventListener('pointermove',e=>{if(!d)return;ry+=(e.clientX-d[0])*.01;rx=Math.max(-1.4,Math.min(1.4,rx+(e.clientY-d[1])*.01));d=[e.clientX,e.clientY];ask()});for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>d=null);
 return{lid(x){lid.visible=x;if(!x)goal=0;ask()},set(m){body.geometry.dispose();body.geometry=geo(m);ask()},cor(c){mat.color.set(c).convertSRGBToLinear();ask()},open(x){goal=x?30:0;ask()},flip(){tr=ry+Math.PI;ask()},
  async pic(px){const q=document.createElement('canvas');q.width=q.height=px;const c=q.getContext('2d'),k=Math.min(px/cv.width,px/cv.height);draw();c.drawImage(cv,(px-cv.width*k)/2,(px-cv.height*k)/2,cv.width*k,cv.height*k);return new Promise(r=>q.toBlob(async b=>r(await b.arrayBuffer()),'image/png'))}}}
async function make(){
 if(busy){again=true;return}busy=true;const o=opt();say('Criando a peça');btn(false);
 try{const r=await call('build',{o});if(!again){if(V)V.set(r.mesh);const t=o.rows.some(x=>x.trim());const a=!t?'Escreva um nome para ver as letras.':r.small?'Nome comprido para uma linha. Divida em 2 linhas para as letras ficarem maiores.':r.thin?'Algumas letras têm traços finos. Escolha uma letra mais grossa.':'';$('pav').hidden=!a;$('pav').textContent=a;ok=true;say(V?'':'Este aparelho não mostra a imagem 3D, mas pode baixar.')}}
 catch(e){ok=false;say('Não consegui criar a peça. Mude o nome ou a letra.')}
 busy=false;if(again){again=false;make()}else btn(ok)}
const btn=x=>{for(const b of document.querySelectorAll('[data-x]'))b.disabled=!x};
const soon=()=>{keep();labels();clearTimeout(tm);tm=setTimeout(make,350)};
const nome=()=>[$('p1').value,$('p2').value,$('p3').value].map(x=>x.trim()).filter(Boolean).join(' ')||'sem nome';
const arq=t=>t.normalize('NFD').replace(/[^\w \-]/g,'').replace(/\s+/g,'_').slice(0,40)||'nome';
startPz=async()=>{if(on)return;on=true;load();$('pco').innerHTML=CO.map(([a,c],i)=>`<button type="button" data-k="${i}" aria-label="${a}" title="${a}" style="background:${c}"></button>`).join('');labels();
 try{
  try{w=new Worker('trabalho.js',{type:'module'})}catch(e){w={postMessage(){setTimeout(()=>w.onerror())}}}
  w.onmessage=({data:{id,out,erro}})=>{const p=wait.get(id);wait.delete(id);p&&(erro?p[1](new Error(erro)):p[0](out))};w.onerror=()=>{for(const[,j]of wait.values())j(new Error('trabalho'));wait.clear()};
  const js=new Promise((r,j)=>{const s=document.createElement('script');s.src='p/three.js';s.onload=r;s.onerror=j;document.head.append(s)});
  const[l,s]=await Promise.all([fetch('p/letras.json').then(r=>r.json()),call('start').catch(async()=>{w='pagina';await import(new URL('trabalho.js',document.baseURI).href);return call('start')}),js.catch(()=>0)]);F=l;if(!F[st.font])st.font=0;if(!CO[st.cor])st.cor=0;fonts();
  try{V=view(s.cap);V.cor(CO[st.cor][1]);labels()}catch(e){V=null}
  make();
 }catch(e){on=false;say('O personalizador não carregou. Recarregue a página.')}};
const f=$('pf');f.addEventListener('submit',e=>e.preventDefault());
f.addEventListener('input',e=>{if(!F)return;if(e.target.id==='p1')fonts();soon()});
$('pz').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=b.dataset;
 if(d.m){st.mod=d.m;for(const x of document.querySelectorAll('[data-v]'))x.setAttribute('aria-pressed',x.dataset.v==='lado');V&&V.open(false);soon()}else if(d.l){st.font=+d.l;soon()}else if(d.t){st.fit=d.t;soon()}else if(d.k){st.cor=+d.k;keep();labels();V&&V.cor(CO[st.cor][1])}
 else if(d.v){for(const x of document.querySelectorAll('[data-v]'))x.setAttribute('aria-pressed',x===b);V&&V.open(d.v==='aberta')}else if(d.g)V&&V.flip();
 else if(d.x){btn(false);const t=b.textContent;b.textContent='Preparando';try{const a=arq(nome());
   if(d.x==='3mf'&&st.mod==='s')await siteSave(`clipper_${a}.3mf`,await call('simples3mf',{name:nome()}));
   else if(d.x==='3mf'){let pics;if(V)pics=[await V.pic(512),await V.pic(128)];else{const u=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),c=>c.charCodeAt(0)).buffer;pics=[u,u]}
    await siteSave(`case_${a}.3mf`,await call('3mf',{name:nome(),pics}))}
   else await siteSave(d.x==='tampa'?'tampa_magnetica.stl':`${st.mod==='s'?'clipper':'case'}_${a}.stl`,await call(d.x))}catch(x){say('Não consegui preparar o arquivo. Tente de novo.')}b.textContent=t;btn(ok)}});
}
