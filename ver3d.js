// Visualizador 3D: o do topo, a girar, e a janela que abre em cada peça. A leitura dos arquivos é feita em malha.js.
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
class Ver3D{
 constructor(cv,{livre=false}={}){
  const T=THREE;this.cv=cv;this.R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});this.R.outputEncoding=T.sRGBEncoding;this.R.setPixelRatio(Math.min(2,devicePixelRatio||1));
  this.S=new T.Scene;this.C=new T.PerspectiveCamera(30,1,.1,1e4);this.C.up.set(0,0,1);this.S.add(this.C);this.S.add(new T.HemisphereLight(0xffffff,0x6a7088,.5));
  const a=new T.DirectionalLight(0xffffff,.8);a.position.set(-.7,.9,1);this.C.add(a);const b=new T.DirectionalLight(0xffffff,.25);b.position.set(1,-.4,.6);this.C.add(b);
  this.G=new T.Group;this.S.add(this.G);this.r=1;this.q=new T.Vector3;this.cor='';this.base='#ff8a2b';this.gira=!calm;this.vivo=true;this.home();
  this.ro=new ResizeObserver(()=>this.ask());this.ro.observe(cv);
  const P=new Map;let gap=0;const two=()=>{const[x,y]=[...P.values()];return Math.hypot(x[0]-y[0],x[1]-y[1])};
  cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);this.mao=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}if(P.size===2)gap=two()});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size>1){const g=two();if(gap&&g)this.zoom(gap/g);gap=g;if(livre)this.pan(dx/2,dy/2);return}
   if(livre&&(e.shiftKey||e.buttons===2))return this.pan(dx,dy);this.az-=dx*.009;this.el=Math.max(-1.55,Math.min(1.55,this.el+dy*.009));this.ask()});
  for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>{P.delete(e.pointerId);gap=0;if(!P.size){this.mao=false;this.ask()}});
  if(livre){cv.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004))},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault())}
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>this.ask())}
 home(){this.az=-.85;this.el=.42;this.z=1;this.q.set(0,0,0);this.ask()}
 vista(az,el){this.az=az;this.el=el;this.z=1;this.q.set(0,0,0);this.ask()}
 zoom(f){this.z=Math.max(.08,Math.min(4,this.z*f));this.ask()}
 pan(dx,dy){const k=2*this.dist()*Math.tan(Math.PI/12)/(this.cv.clientHeight||1),x=new THREE.Vector3,y=new THREE.Vector3;this.C.updateMatrixWorld();x.setFromMatrixColumn(this.C.matrixWorld,0);y.setFromMatrixColumn(this.C.matrixWorld,1);this.q.addScaledVector(x,-dx*k).addScaledVector(y,dy*k);this.ask()}
 dist(){const t=Math.tan(Math.PI/12),h=Math.atan(t*Math.min(1,this.C.aspect));return this.r/Math.sin(h)*this.z}
 limpa(){for(const m of this.G.children){m.geometry.dispose();m.material.dispose()}this.G.clear();this.ask()}
 poe(ps){
  const T=THREE,a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];this.limpa();
  for(const{V,I}of ps)for(let k=0,L=I?I.length:V.length/3;k<L;k++){const v=3*(I?I[k]:k);for(let j=0;j<3;j++){const x=V[v+j];if(x<a[j])a[j]=x;if(x>b[j])b[j]=x}}
  const m=a.map((x,j)=>(x+b[j])/2);this.r=Math.max(.01,Math.hypot(...a.map((x,j)=>b[j]-x))/2);this.C.near=this.r/50;this.C.far=this.r*40;
  ps.forEach(({V,I,c},n)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(V,3));if(I)g.setIndex(new T.BufferAttribute(I,1));
   const s=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.6,metalness:0,flatShading:true,side:T.DoubleSide}));s.frustumCulled=false;s.position.set(-m[0],-m[1],-m[2]);s.userData={c,n};this.G.add(s)});
  this.cores=ps.some(p=>p.c);this.pinta();this.home()}
 pinta(){for(const s of this.G.children){s.material.color.set(this.cor||s.userData.c||(s.userData.n?'#c9ced9':this.base)).convertSRGBToLinear()}this.ask()}
 ask(){if(!this.raf&&this.vivo)this.raf=requestAnimationFrame(t=>this.draw(t))}
 pausa(x){this.vivo=!x;if(x){cancelAnimationFrame(this.raf);this.raf=0}else this.ask()}
 draw(t){this.raf=0;const w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h)return;
  const k=this.R.getPixelRatio();if(this.cv.width!==Math.floor(w*k)||this.cv.height!==Math.floor(h*k))this.R.setSize(w,h,false);
  const vai=this.gira&&!this.mao&&this.G.children.length>0;if(vai)this.az+=Math.min(50,t-(this.t||t))*.00045;this.t=vai?t:0;
  this.C.aspect=w/h;const d=this.dist(),e=this.el;this.C.position.set(this.q.x+d*Math.cos(e)*Math.sin(this.az),this.q.y-d*Math.cos(e)*Math.cos(this.az),this.q.z+d*Math.sin(e));
  this.C.up.set(0,0,1);this.C.lookAt(this.q);this.C.updateProjectionMatrix();this.R.render(this.S,this.C);if(vai)this.ask()}
}
let abrir3d=()=>{},inicio3d=()=>{},mostra3d=()=>{};
// pecas: id => peça; nf, size e kind vêm da página
function liga3d({pecas,medidas,tipo,projeto,vizinhas}){
 const $=i=>document.getElementById(i);
 // topo
 const H=['hexclip_cp11_v2','leaf_v3_cores','patinho_um','case_magnetica_apresentacao_cores','hexapode_stl_rosto_caixa','tabuleiro_cbr_logotipo_v2','voronoi_apresentacao','relevo_peca_unica_2','chaveiro_o_2_faces','carteira_organizadora_base'].filter(k=>pecas[k]&&pecas[k].src.length);
 let hv,hn=0,hj,on=false,vis=true;const calar=()=>hv&&hv.pausa(!vis||!$('v3').hidden||document.querySelector('header').hidden);
 const topo=async()=>{const i=pecas[H[hn]];hj&&hj.parar();$('hn').textContent=i.n;$('hp').textContent=projeto(i);$('hs').dataset.see=i.id;$('hw').textContent='Carregando a peça';$('hw').hidden=false;if(hv)hv.limpa();
  const j=hj=lerPeca(i,()=>{});try{const p=await j.fim;if(j!==hj)return;hv.poe(p);$('hw').hidden=true;calar()}catch(e){if(j===hj)$('hw').textContent='Esta peça não carregou. Passe à seguinte.'}};
 inicio3d=async()=>{calar();if(on||document.querySelector('header').hidden)return;on=true;try{await script('p/three.js');hv=new Ver3D($('hc'));hv.base='#ccd2e4';new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;calar()}).observe($('hc'));topo()}catch(e){$('hw').textContent='Este aparelho não mostra a imagem 3D.'}};
 for(const[b,d]of[['ha',-1],['hb',1]])$(b).addEventListener('click',()=>{if(!hv)return;hn=(hn+d+H.length)%H.length;topo()});
 // janela
 const CO=[['Laranja','#ff8a2b'],['Branco','#f4f4f1'],['Cinza','#8d93a1'],['Preto','#2a2a2e'],['Verde','#00ae42'],['Rosa','#f06ba8'],['Roxo','#7b4fe0'],['Azul','#2f6bff'],['Vermelho','#d92b2b']];
 let v,job,cur,back,lista=[];
 const sw=()=>{$('vc').innerHTML=(v&&v.cores?'<button type="button" data-k="" class="of">Do arquivo</button>':'')+CO.map(([n,c])=>`<button type="button" data-k="${c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('');const a=v?v.cor||(v.cores?'':v.base):'';for(const b of $('vc').children)b.setAttribute('aria-pressed',b.dataset.k===a)};
 const aviso=t=>{$('vw').hidden=!t;$('vw').firstElementChild.textContent=t||''};
 const mostra=async i=>{cur=i;job&&job.parar();$('vn').textContent=i.n;$('vd').textContent=`${projeto(i)} · ${medidas(i)}`;const b=$('vb');b.dataset.id=i.id;if(!b.disabled)b.querySelector('b').textContent=tipo(i);
  const n=lista.indexOf(i);$('va').disabled=n<1;$('vz').disabled=n<0||n>=lista.length-1;
  aviso('Carregando a peça');
  try{await script('p/three.js');if(!v){v=new Ver3D($('vv'),{livre:true});$('vg').setAttribute('aria-pressed',v.gira)}}catch(e){return aviso('Este aparelho não mostra a imagem 3D, mas pode baixar a peça.')}
  if(cur!==i||$('v3').hidden)return;v.limpa();v.cor='';v.pausa(false);
  const j=job=lerPeca(i,n=>{if(j===job)aviso(n>=i.z?'Montando a peça':'Carregando '+Math.round(n/i.z*100)+'%')});
  try{const p=await j.fim;if(j!==job)return;v.poe(p);sw();aviso('')}catch(e){if(j===job&&!$('v3').hidden)aviso('Não consegui mostrar esta peça. Tente de novo ou baixe o arquivo.')}};
 const fundo=x=>{for(const e of document.body.children)if(e.id!=='v3'&&e.id!=='msg'&&!/SCRIPT|STYLE/.test(e.tagName))e.inert=x;document.documentElement.style.overflow=x?'hidden':''};
 abrir3d=id=>{const i=pecas[id];if(!i)return;back=document.activeElement;lista=vizinhas(i);$('v3').hidden=false;fundo(true);calar();sw();$('vx').focus();mostra(i)};
 const fecha=()=>{$('v3').hidden=true;job&&job.parar();job=null;if(v){v.limpa();v.pausa(true)}fundo(false);calar();if(back&&back.isConnected)back.focus()};
 const passo=d=>{const i=lista[lista.indexOf(cur)+d];if(i)mostra(i)};
 $('vx').addEventListener('click',fecha);$('va').addEventListener('click',()=>passo(-1));$('vz').addEventListener('click',()=>passo(1));
 $('v3').addEventListener('click',e=>{if(e.target===$('v3'))fecha();const b=e.target.closest('button');if(!b||!v)return;
  if(b.dataset.k!==undefined){v.cor=b.dataset.k;v.pinta();sw()}
  if(b.dataset.w){const q=b.dataset.w;v.gira=false;$('vg').setAttribute('aria-pressed',false);q==='frente'?v.vista(0,0):q==='lado'?v.vista(Math.PI/2,0):q==='cima'?v.vista(0,1.55):q==='baixo'?v.vista(0,-1.55):v.home()}
  if(b.dataset.m)v.zoom(b.dataset.m==='1'?.75:1.33)});
 $('vg').addEventListener('click',()=>{if(!v)return;v.gira=!v.gira;$('vg').setAttribute('aria-pressed',v.gira);v.ask()});
 addEventListener('keydown',e=>{if($('v3').hidden)return;if(e.key==='Escape')fecha();else if(e.key==='ArrowLeft')passo(-1);else if(e.key==='ArrowRight')passo(1)});
 mostra3d=calar}
