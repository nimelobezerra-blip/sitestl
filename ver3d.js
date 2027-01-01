// Visualizador 3D: o do topo, a girar, e o da página de cada peça. A leitura dos arquivos é feita em malha.js.
const script=u=>script[u]||(script[u]=new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=()=>{delete script[u];j(new Error(u))};document.head.append(s)}));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// devolve {fim: promessa com as partes, parar()}
function lerPeca(i,prog){
 let w,dead=false,stop;const src=i.src.map(s=>new URL(s,document.baseURI).href),mf=i.f.endsWith('.3mf');
 const here=async()=>{await script('malha.js');let n=0;return MALHA.ler(src,mf,c=>{if(dead)throw new Error('parado');prog(n+=c)})};
 const fim=new Promise((r,j)=>{stop=()=>j(new Error('parado'));let some=false;
  try{w=new Worker('malha.js')}catch(e){return here().then(r,j)}
  w.onmessage=({data:d})=>{some=true;if(d.n)return prog(d.n);w.terminate();d.erro?j(new Error(d.erro)):r(d.p)};
  w.onerror=e=>{e.preventDefault&&e.preventDefault();w.terminate();if(!dead)some?j(new Error('leitura')):here().then(r,j)};
  w.postMessage({src,mf})});
 return{fim,parar(){if(dead)return;dead=true;w&&w.terminate();stop()}}}
class Vista{
 gestos(livre){const cv=this.cv;
  const P=new Map;let gap=0;const two=()=>{const[x,y]=[...P.values()];return Math.hypot(x[0]-y[0],x[1]-y[1])};
  cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);this.mao=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}if(P.size===2)gap=two()});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size>1){const g=two();if(gap&&g)this.zoom(gap/g);gap=g;if(livre)this.pan(dx/2,dy/2);return}
   if(livre&&(e.shiftKey||e.buttons===2))return this.pan(dx,dy);this.az-=dx*.009;this.el=Math.max(-1.55,Math.min(1.55,this.el+dy*.009));this.ask()});
  for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{P.delete(e.pointerId);gap=0;if(!P.size){this.mao=false;this.ask()}});
  if(livre){cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!document.fullscreenElement)return;e.preventDefault();this.zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004))},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault())}}
 vista(az,el){this.az=az;this.el=el;this.z=1;this.centra();this.ask()}
 home(){this.vista(this.raso?-.35:-.85,this.raso?1.05:.42)}
 zoom(f){this.z=Math.max(.08,Math.min(4,this.z*f));this.ask()}
 pausa(x){this.vivo=!x;if(x){cancelAnimationFrame(this.raf);this.raf=0}else this.ask()}
 ask(){if(!this.raf&&this.vivo)this.raf=requestAnimationFrame(t=>this.draw(t))}
}
class Ver3D extends Vista{
 constructor(cv,{livre=false}={}){
  super();const T=THREE;this.cv=cv;this.R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});this.R.outputEncoding=T.sRGBEncoding;this.R.setPixelRatio(Math.min(2,devicePixelRatio||1));
  this.S=new T.Scene;this.C=new T.PerspectiveCamera(30,1,.1,1e4);this.C.up.set(0,0,1);this.S.add(this.C);this.S.add(new T.HemisphereLight(0xffffff,0x6a7088,.5));
  const a=new T.DirectionalLight(0xffffff,.8);a.position.set(-.7,.9,1);this.C.add(a);const b=new T.DirectionalLight(0xffffff,.25);b.position.set(1,-.4,.6);this.C.add(b);
  this.G=new T.Group;this.S.add(this.G);this.r=1;this.q=new T.Vector3;this.cor='';this.base='#ff8a2b';this.gira=!calm;this.vivo=true;this.home();
  this.ro=new ResizeObserver(()=>this.ask());this.ro.observe(cv);
  this.gestos(livre);
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>this.ask())}
 centra(){this.q.set(0,0,0)}
 pan(dx,dy){const k=2*this.dist()*Math.tan(Math.PI/12)/(this.cv.clientHeight||1),x=new THREE.Vector3,y=new THREE.Vector3;this.C.updateMatrixWorld();x.setFromMatrixColumn(this.C.matrixWorld,0);y.setFromMatrixColumn(this.C.matrixWorld,1);this.q.addScaledVector(x,-dx*k).addScaledVector(y,dy*k);this.ask()}
 dist(){const t=Math.tan(Math.PI/12),h=Math.atan(t*Math.min(1,this.C.aspect));return this.r/Math.sin(h)*this.z}
 limpa(){for(const m of this.G.children){m.geometry.dispose();m.material.dispose()}this.G.clear();this.ask()}
 poe(ps){
  const T=THREE,a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];this.limpa();
  for(const{V,I}of ps)for(let k=0,L=I?I.length:V.length/3;k<L;k++){const v=3*(I?I[k]:k);for(let j=0;j<3;j++){const x=V[v+j];if(x<a[j])a[j]=x;if(x>b[j])b[j]=x}}
  const m=a.map((x,j)=>(x+b[j])/2);this.r=Math.max(.01,Math.hypot(...a.map((x,j)=>b[j]-x))/2);this.C.near=this.r/50;this.C.far=this.r*40;
  ps.forEach(({V,I,c},n)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(V,3));if(I)g.setIndex(new T.BufferAttribute(I,1));
   const s=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.6,metalness:0,flatShading:true,side:T.DoubleSide}));s.frustumCulled=false;s.position.set(-m[0],-m[1],-m[2]);s.userData={c,n};this.G.add(s)});
  this.raso=b[2]-a[2]<.3*Math.min(b[0]-a[0],b[1]-a[1]);this.cores=ps.some(p=>p.c);this.pinta();this.home()}
 pinta(){for(const s of this.G.children){s.material.color.set(this.cor||s.userData.c||(s.userData.n?'#c9ced9':this.base)).convertSRGBToLinear()}this.ask()}
 draw(t){this.raf=0;const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h)return;
  const k=this.R.getPixelRatio();if(this.cv.width!==Math.floor(w*k)||this.cv.height!==Math.floor(h*k))this.R.setSize(w,h,false);
  const vai=this.gira&&!this.mao&&this.G.children.length>0;if(vai)this.az+=Math.min(50,t-(this.t||t))*.00045;this.t=vai?t:0;
  this.C.aspect=w/h;const d=this.dist(),e=this.el;this.C.position.set(this.q.x+d*Math.cos(e)*Math.sin(this.az),this.q.y-d*Math.cos(e)*Math.cos(this.az),this.q.z+d*Math.sin(e));
  this.C.up.set(0,0,1);this.C.lookAt(this.q);this.C.updateProjectionMatrix();this.R.render(this.S,this.C);if(vai)this.ask()}
}
// Peças cujo arquivo não se partilha: gira com imagens já feitas de todos os ângulos (pasta v/), sem a malha.
// Cada tira tem 36 ângulos; há três alturas e mais uma com cima e baixo. g = tom neutro para pintar, c = cores do arquivo.
class VerImg extends Vista{
 constructor(cv){super();this.cv=cv;this.x=cv.getContext('2d');this.o=document.createElement('canvas');this.o.width=this.o.height=400;this.ox=this.o.getContext('2d');this.gira=!calm;this.vivo=true;this.base='#ff8a2b';this.cor='';this.im={};this.centra();this.home();new ResizeObserver(()=>this.ask()).observe(cv);this.gestos(true)}
 centra(){this.px=this.py=0}
 pan(dx,dy){this.px+=dx;this.py+=dy;this.ask()}
 limpa(){this.im={};this.id='';this.ask()}
 pinta(){if(this.id)this.carrega();this.ask()}
 tipo(){return this.cores&&!this.cor?'c':'g'}
 carrega(){const id=this.id,p=this.tipo(),a=this.fila(),r=[a,0,1,2,3].filter((x,i,l)=>l.indexOf(x)===i);return r.map(n=>{const k=p+n;if(this.im[k])return this.im[k].fim;const m=new Image;this.im[k]=m;return m.fim=new Promise((ok,no)=>{m.onload=()=>{m.ok=true;if(this.id===id)this.ask();ok()};m.onerror=()=>{delete this.im[k];no(new Error('imagem'))};m.src=`v/${id}-${k}.webp`})})}
 poe([id,multi,cor,raso]){this.limpa();this.id=id;this.cores=!!multi;this.raso=!!raso;this.base=cor||'#ff8a2b';this.home();const l=this.carrega();l.forEach(x=>x.catch(()=>{}));return l[0]}
 fila(){return this.el>1.2||this.el<-1.2?3:this.el<-.05?0:this.el<.6?1:2}
 draw(t){this.raf=0;const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const k=Math.min(2,devicePixelRatio||1),W=Math.round(w*k),H=Math.round(h*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const vai=this.gira&&!this.mao&&!!this.id;if(vai)this.az+=Math.min(50,t-(this.t||t))*.00045;this.t=vai?t:0;
  const x=this.x,p=this.tipo();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  let f=this.fila(),m=this.im[p+f];if(!m||!m.ok){f=[1,2,0,3].find(n=>this.im[p+n]&&this.im[p+n].ok);m=this.im[p+f]}
  if(m&&m.ok){const n=f===3?(this.el<0?1:0):((Math.round(this.az/Math.PI*18)%36)+36)%36,c=f===3?2:6,o=this.ox;o.globalCompositeOperation='source-over';o.clearRect(0,0,400,400);const d=()=>o.drawImage(m,n%c*400,(n/c|0)*400,400,400,0,0,400,400);d();
   if(p==='g'){o.globalCompositeOperation='multiply';const q=parseInt((this.cor||this.base).slice(1),16);o.fillStyle=`rgb(${[16,8,0].map(s=>Math.min(255,(q>>s&255)*1.18+6)).join()})`;o.fillRect(0,0,400,400);o.globalCompositeOperation='destination-in';d()}
   const s=Math.min(W,H)*.98/this.z;x.imageSmoothingQuality='high';x.translate(W/2+this.px*k,H/2+this.py*k);if(f===3)x.rotate(this.el>0?this.az:-this.az);x.drawImage(this.o,-s/2,-s/2,s,s)}
  if(vai)this.ask()}
}
let inicio3d=()=>{},mostra3d=()=>{};
// pecas: id => peça; projeto: peça => nome do projeto
function liga3d({pecas,projeto}){
 const $=i=>document.getElementById(i),head=document.querySelector('header');
 // topo
 const H=['hexclip_cp11_v2','case_magnetica_apresentacao_cores','tabuleiro_cbr_logotipo_v2','hexapode_stl_rosto_caixa','relevo_peca_unica_2','chaveiro_o_2_faces','carteira_organizadora_base'].filter(k=>pecas[k]&&pecas[k].src.length);
 let hv,hn=0,hj,on=false,vis=true;const calar=()=>hv&&hv.pausa(!vis||head.hidden);
 const topo=async()=>{const i=pecas[H[hn]];hj&&hj.parar();$('hn').textContent=i.n;$('hp').textContent=projeto(i);$('hs').dataset.o=i.id;$('hw').textContent='Carregando a peça';$('hw').hidden=false;if(hv)hv.limpa();
  const j=hj=lerPeca(i,()=>{});try{const p=await j.fim;if(j!==hj)return;hv.poe(p);$('hw').hidden=true;calar()}catch(e){if(j===hj)$('hw').textContent='Esta peça não carregou. Passe à seguinte.'}};
 inicio3d=async()=>{calar();if(on||head.hidden)return;on=true;try{await script('p/three.js');hv=new Ver3D($('hc'));hv.base='#ccd2e4';new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;calar()}).observe($('hc'));topo()}catch(e){$('hw').textContent='Este aparelho não mostra a imagem 3D.'}};
 for(const[b,d]of[['ha',-1],['hb',1]])$(b).addEventListener('click',()=>{if(!hv)return;hn=(hn+d+H.length)%H.length;topo()});
 // página da peça
 const CO=[['Laranja','#ff8a2b'],['Branco','#f4f4f1'],['Cinza','#8d93a1'],['Preto','#2a2a2e'],['Verde','#00ae42'],['Rosa','#f06ba8'],['Roxo','#7b4fe0'],['Azul','#2f6bff'],['Vermelho','#d92b2b']];
 let v,v1,v2,job,cur=null;
 const sw=()=>{$('vc').innerHTML=(v&&v.cores?'<button class="bt" data-k="">Cores do arquivo</button>':'')+CO.map(([n,c])=>`<button class="c" data-k="${c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('');const a=v?v.cor||(v.cores?'':v.base):'';for(const b of $('vc').children)b.setAttribute('aria-pressed',b.dataset.k===a)};
 const aviso=t=>{$('vw').hidden=!t;$('vw').firstElementChild.textContent=t||''};
 mostra3d=async i=>{
  if(i===cur)return;cur=i;job&&job.parar();job=null;for(const x of[v1,v2])if(x){x.limpa();x.pausa(true)}if(!i)return;
  const im=i.v,ligado=()=>$('vg').setAttribute('aria-pressed',v.gira);$('vv').hidden=!!im;$('v2').hidden=!im;v=null;
  aviso('Carregando a peça');sw();
  if(im){v=v2||(v2=new VerImg($('v2')));v.cor='';v.pausa(false);ligado();try{await v.poe(im);if(cur===i){sw();aviso('')}}catch(e){if(cur===i)aviso('Não consegui mostrar esta peça. Recarregue a página.')}return}
  try{await script('p/three.js');if(!v1)v1=new Ver3D($('vv'),{livre:true})}catch(e){return aviso('Este aparelho não mostra a imagem 3D, mas pode baixar a peça.')}
  if(cur!==i)return;v=v1;v.cor='';v.pausa(false);ligado();
  const j=job=lerPeca(i,n=>{if(j===job)aviso(n>=i.z?'Montando a peça':'Carregando '+Math.round(n/i.z*100)+'%')});
  try{const p=await j.fim;if(j!==job)return;v.poe(p);sw();aviso('')}catch(e){if(j===job)aviso('Não consegui mostrar esta peça. Recarregue ou baixe o arquivo.')}};
 const vp=$('vp');if(!vp.requestFullscreen)$('vf').hidden=true;$('vf').addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():vp.requestFullscreen().catch(()=>{}));
 $('pg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!v)return;const d=b.dataset;
  if(d.k!==undefined){v.cor=d.k;v.pinta();sw()}
  if(d.w){v.gira=false;$('vg').setAttribute('aria-pressed',false);({frente:()=>v.vista(0,0),lado:()=>v.vista(Math.PI/2,0),cima:()=>v.vista(0,1.55),baixo:()=>v.vista(0,-1.55)}[d.w]||(()=>v.home()))()}
  if(d.zo)v.zoom(d.zo==='1'?.75:1.33)});
 $('vg').addEventListener('click',()=>{if(!v)return;v.gira=!v.gira;$('vg').setAttribute('aria-pressed',v.gira);v.ask()})}
