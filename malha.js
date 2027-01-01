// Lê STL, malha compactada e 3MF e devolve as partes para mostrar em 3D: [{V: vértices, I: índices ou null, c: cor ou ''}].
// Corre num worker; se o aparelho não deixar, corre na própria página.
if(typeof STL==='undefined'&&typeof importScripts==='function')importScripts('stl.js');
const MALHA=(()=>{
 const txt=b=>new TextDecoder().decode(b);
 function stl(b){
  const d=new DataView(b.buffer,b.byteOffset,b.byteLength),n=b.length>=84?d.getUint32(80,true):0;
  if(n&&b.length>=84+50*n&&b.length<84+50*n+1024){const V=new Float32Array(n*9);for(let t=0,p=96,k=0;t<n;t++,p+=14)for(let j=0;j<9;j++,p+=4)V[k++]=d.getFloat32(p,true);return[{V,I:null,c:''}]}
  const a=[],re=/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g,s=txt(b);let m;while(m=re.exec(s))a.push(+m[1],+m[2],+m[3]);
  if(!a.length)throw new Error('STL vazio');return[{V:new Float32Array(a),I:null,c:''}]}
 async function zip(b){
  const d=new DataView(b.buffer,b.byteOffset,b.byteLength);let e=b.length-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('3MF inválido');
  const z=new Map;let p=d.getUint32(e+16,true);
  for(let i=d.getUint16(e+10,true);i>0;i--){const nl=d.getUint16(p+28,true),o=d.getUint32(p+42,true);
   z.set(txt(b.subarray(p+46,p+46+nl)),{m:d.getUint16(p+10,true),n:d.getUint32(p+20,true),o});p+=46+nl+d.getUint16(p+30,true)+d.getUint16(p+32,true)}
  return{has:k=>z.has(k),names:[...z.keys()],async get(k){const f=z.get(k);if(!f)return'';const s=f.o+30+d.getUint16(f.o+26,true)+d.getUint16(f.o+28,true),c=b.subarray(s,s+f.n);
   return txt(f.m?new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):c)}}}
 const at=(t,k)=>{const m=new RegExp('(?:^|\\s)(?:\\w+:)?'+k+'="([^"]*)"').exec(t);return m?m[1]:''};
 const hex=c=>{const m=/^#?([0-9a-f]{6})/i.exec(c||'');return m?'#'+m[1].toLowerCase():''};
 const ID=[1,0,0,0,1,0,0,0,1,0,0,0],mat=s=>{const a=(s||'').trim().split(/\s+/).map(Number);return a.length===12&&a.every(isFinite)?a:ID};
 const mul=(a,b)=>{const r=[];for(let i=0;i<4;i++)for(let j=0;j<3;j++)r.push(a[3*i]*b[j]+a[3*i+1]*b[3+j]+a[3*i+2]*b[6+j]+(i===3?b[9+j]:0));return r};
 // pintura por triângulo do fatiador: devolve o filamento que ocupa mais área
 const memo=new Map;
 function paint(s){let r=memo.get(s);if(r!==undefined)return r;let p=s.length-1;const q={};const nx=()=>p<0?0:parseInt(s[p--],16);
  const go=w=>{const c=nx(),k=c&3;if(k){for(let i=0;i<=k;i++)go(w/(k+1))}else{let v=c>>2;if(v===3)v+=nx();q[v]=(q[v]||0)+w}};go(1);
  r=+Object.entries(q).sort((a,b)=>b[1]-a[1])[0][0];if(memo.size<2e5)memo.set(s,r);return r}
 async function mf(b){
  const z=await zip(b),cfg=await z.get('Metadata/model_settings.config')||await z.get('Metadata/Slic3r_PE_model.config'),fc=[];
  const pj=await z.get('Metadata/project_settings.config');const l=/"filament_colou?r"\s*:\s*\[([^\]]*)\]/.exec(pj);if(l)for(const m of l[1].matchAll(/"([^"]*)"/g))fc.push(hex(m[1]));
  const ext={},skip=new Set;// "objeto" ou "objeto/parte" => filamento
  for(const o of cfg.matchAll(/<object\s+id="(\d+)"[^>]*>([\s\S]*?)<\/object>/g)){const head=o[2].split('<part')[0],e=/key="extruder"\s+value="(\d+)"/.exec(head);if(e)ext[o[1]]=+e[1];
   for(const q of o[2].matchAll(/<part\s+([^>]*)>([\s\S]*?)<\/part>/g)){const id=o[1]+'/'+at(q[1],'id'),x=/key="extruder"\s+value="(\d+)"/.exec(q[2]);if(x&&+x[1])ext[id]=+x[1];const ty=at(q[1],'subtype');if(ty&&ty!=='normal_part')skip.add(id)}}
  const files={};
  const model=async path=>{if(files[path])return files[path];const s=await z.get(path),F=files[path]={o:{},m:{}};
   for(const g of s.matchAll(/<(?:\w+:)?(basematerials|colorgroup)\s([^>]*)>([\s\S]*?)<\/(?:\w+:)?\1>/g))F.m[at(g[2],'id')]=[...g[3].matchAll(/(?:displaycolor|\scolor)="([^"]*)"/g)].map(x=>hex(x[1]));
   let p=0;for(;;){const a=s.indexOf('<object ',p);if(a<0)break;const h=s.indexOf('>',a),e=s.indexOf('</object>',h);if(e<0)break;const t=s.slice(a+8,h);F.o[at(t,'id')]={t,s:s.slice(h+1,e),pid:at(t,'pid'),pix:+at(t,'pindex')||0};p=e}
   F.b=[...s.slice(Math.max(0,s.indexOf('<build'))).matchAll(/<item\s([^>]*)>/g)].map(x=>x[1]);return F};
  const geo=o=>{if(o.g!==undefined)return o.g;const a=o.s.indexOf('<vertices');if(a<0)return o.g=null;const v=o.s.indexOf('</vertices>'),V=[],I=[],X=[];let m;
   const r1=/<vertex\s+x="([^"]+)"\s+y="([^"]+)"\s+z="([^"]+)"/g,vs=o.s.slice(a,v);while(m=r1.exec(vs))V.push(+m[1],+m[2],+m[3]);
   const r2=/<triangle\s+v1="(\d+)"\s+v2="(\d+)"\s+v3="(\d+)"([^>]*)>/g,ts=o.s.slice(v);let any=false;
   while(m=r2.exec(ts)){I.push(+m[1],+m[2],+m[3]);const q=m[4];let x='';if(q.length>4){const w=/(?:paint_color|mmu_segmentation)="([^"]+)"/.exec(q);if(w)x=paint(w[1])||'';else{const k=/\sp1="(\d+)"/.exec(q);if(k)x='m'+(at(q,'pid')||o.pid)+'/'+k[1]}}if(x)any=true;X.push(x)}
   o.s='';return o.g={V,I,X:any?X:null}};
  const out=[];
  const put=(F,g,o,M,c)=>{const n=g.V.length,V=new Float32Array(n);for(let i=0;i<n;i+=3){const x=g.V[i],y=g.V[i+1],w=g.V[i+2];for(let j=0;j<3;j++)V[i+j]=x*M[j]+y*M[3+j]+w*M[6+j]+M[9+j]}
   if(!g.X){out.push({V,I:new Uint32Array(g.I),c});return}
   const by=new Map;for(let t=0;t<g.X.length;t++){const x=g.X[t],k=!x?c:typeof x==='number'?fc[x-1]||c:(F.m[x.slice(1).split('/')[0]]||[])[x.split('/')[1]]||c;let a=by.get(k);if(!a)by.set(k,a=[]);a.push(g.I[3*t],g.I[3*t+1],g.I[3*t+2])}
   for(const[k,a]of by)out.push({V,I:new Uint32Array(a),c:k})};
  const walk=async(path,id,M,root,part,lv)=>{const F=await model(path),o=F.o[id];if(!o||lv>6||skip.has(root+'/'+part))return;
   const g=geo(o);if(g){const e=ext[root+'/'+part]||ext[root];put(F,g,o,M,e&&fc[e-1]||(F.m[o.pid]||[])[o.pix]||'');return}
   for(const c of o.s.matchAll(/<component\s([^>]*)>/g)){const q=at(c[1],'path').replace(/^\//,'')||path,i=at(c[1],'objectid');await walk(q,i,mul(mat(at(c[1],'transform')),M),root,lv?part:i,lv+1)}};
  const main=z.has('3D/3dmodel.model')?'3D/3dmodel.model':z.names.find(n=>n.endsWith('.model')),F=await model(main);
  for(const t of F.b)await walk(at(t,'path').replace(/^\//,'')||main,at(t,'objectid'),mat(at(t,'transform')),at(t,'objectid'),at(t,'objectid'),0);
  if(!out.length)throw new Error('3MF sem malha');return out}
 return{async ler(src,is3mf,prog){
  if(is3mf)return mf(await STL.gunzip(await STL.bytes(src[0],prog)));
  const a=[];for(const s of src){const b=await STL.bytes(s,prog);if(/\.stl$/.test(s))a.push(...stl(b));else{const m=STL.mesh(await STL.gunzip(b));a.push({V:m.V,I:m.idx,c:''})}}return a}}})();
if(typeof importScripts==='function')onmessage=async({data:{src,mf}})=>{let last=0,n=0;try{const p=await MALHA.ler(src,mf,c=>{n+=c;const t=Date.now();if(t-last>80){last=t;postMessage({n})}});
 postMessage({p},[...new Set(p.flatMap(x=>x.I?[x.V.buffer,x.I.buffer]:[x.V.buffer]))])}catch(e){postMessage({erro:String(e&&e.message||e)})}};
if(typeof module!=='undefined')module.exports=MALHA;
