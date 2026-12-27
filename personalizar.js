// Personalizador de cases Clipper: letras em relevo sobre a case com o molde interior aprovado,
// base com 2 ímanes escondidos e a tampa magnética com arco.
const PZ={
 mesh(b){const h=new Uint32Array(b,0,2),nv=h[0],nt=h[1];return{v:new Float32Array(b.slice(8,8+12*nv)),t:new Uint32Array(b.slice(8+12*nv,8+12*nv+12*nt))}},
 // molde interior: 176 = furo 17,6 mm, 175 = furo 17,5 mm
 async start(W,files){
  const S=PZ;S.W=W;S.fonts=files.letras;S.capMesh=S.mesh(files.cap);S.core={};
  for(const k of['176','175']){const m=S.mesh(files['case'+k]);S.core[k]=new W.Manifold(new W.Mesh({numProp:3,vertProperties:m.v,triVerts:m.t}))}
  // case simples, numa só peça, com o mesmo molde interior
  for(const k of['175','176','177']){const m=S.mesh(files['simples'+k]);S.core['s'+k]=new W.Manifold(new W.Mesh({numProp:3,vertProperties:m.v,triVerts:m.t}))}
  S.cs=W.CrossSection.nonZero(files.perfil.cs);S.TOP=files.perfil.TOP;S.cache=new Map},
 off(d){const k=d.toFixed(3);if(!PZ.cache.has(k))PZ.cache.set(k,PZ.cs.offset(d,'Round',2,96).simplify(.01).extrude(PZ.TOP));return PZ.cache.get(k)},
 // contornos de uma linha de texto, com a origem no início
 line(f,s){let x=0;const c=[];for(const ch of s){if(ch===' '){x+=f.sp;continue}const g=f.g[ch];if(!g)continue;
   for(const k of g[1]){const p=[];for(let i=0;i<k.length;i+=2)p.push([k[i]+x,k[i+1]]);c.push(p)}x+=g[0]}return c},
 // zona das letras ao longo do isqueiro: início e comprimento
 zona:o=>o.mod==='s'?[2.4,63.6]:[8.7,56.6],
 // desenho 2D das linhas: u ao longo do isqueiro, v na altura
 layout(o){
  const f=PZ.fonts[o.font],rows=o.rows.map(r=>r.trim()).filter(Boolean),{W}=PZ,Lu=PZ.zona(o)[1]-o.h,Hv=22.8*o.size,gap=1.3,rh=(Hv-gap*(rows.length-1))/rows.length;
  let T=null,ratio=9;
  rows.forEach((r,i)=>{const c=PZ.line(f,r);if(!c.length)return;let a=W.CrossSection.nonZero(c);const b=a.bounds(),w=b.max[0]-b.min[0],hh=b.max[1]-b.min[1];
   let sy=rh/hh,sx=sy;if(w*sx>Lu)sx=Lu/w;else if(o.fill)sx=Math.min(Lu/w,sy*1.9);
   // nomes curtos com letra esticada só até 1,9; nomes longos apertam na largura e, se for muito, baixam a altura
   if(sx/sy<.42)sy=sx/.42;ratio=Math.min(ratio,sy*hh/rh);
   const y=Hv/2-rh/2-i*(rh+gap);
   a=a.translate([-(b.min[0]+b.max[0])/2,-(b.min[1]+b.max[1])/2]).scale([sx,sy]).translate([0,y]);T=T?T.add(a):a});
  if(!T)return null;
  T=T.simplify(.03);const A=T.area(),thin=1-T.offset(-.4,'Round',2,24).offset(.4,'Round',2,24).area()/A;
  return{T,small:ratio<.75,thin:thin>.12}},
 build(o){
  const{W}=PZ,{Manifold}=W,L=PZ.layout(o),core=PZ.core[(o.mod==='s'?'s':'')+o.fit],[ini,comp]=PZ.zona(o);if(!L)return{m:core,note:''};
  const n=Math.max(4,Math.round(o.h/.25)),z0=ini+o.h+(comp-o.h)/2,parts=[],inner=PZ.off(.1);
  for(let k=0;k<=n;k++){const d=o.h*k/n;let t=L.T;if(d<.45)t=t.offset(-(.45-d)*.7,'Round',2,16).simplify(.03);if(t.isEmpty())continue;
   const p=t.extrude(15),x=3.05,z=z0-d;
   let s=p.transform([0,0,1,0, 1,0,0,0, 0,1,0,0, x,1,z,1]);
   if(o.both)s=s.add(p.transform([0,0,1,0, -1,0,0,0, 0,-1,0,0, x,-1,z,1]));
   parts.push(s.intersect(PZ.off(+(.35+o.h-d).toFixed(3))))}
  const m=core.add(Manifold.union(parts).subtract(inner)).simplify(.004);
  return{m,small:L.small,thin:L.thin}},
 out(m){const g=m.getMesh();return{v:g.numProp===3?g.vertProperties:Float32Array.from({length:g.numVert*3},(_,i)=>g.vertProperties[Math.floor(i/3)*g.numProp+i%3]),t:g.triVerts}},
 stl({v,t}){const n=t.length/3,B=new ArrayBuffer(84+50*n),d=new DataView(B);d.setUint32(80,n,true);let p=84;
  for(let i=0;i<n;i++){const[a,b,c]=[3*t[3*i],3*t[3*i+1],3*t[3*i+2]],u=[0,1,2].map(j=>v[b+j]-v[a+j]),w=[0,1,2].map(j=>v[c+j]-v[a+j]);
   const N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...N)||1;for(const q of N){d.setFloat32(p,q/l,true);p+=4}
   for(const q of[a,b,c])for(let j=0;j<3;j++){d.setFloat32(p,v[q+j],true);p+=4}p+=2}return new Blob([B])},
 xml({v,t},s){const a=[];for(let i=0;i<v.length;i+=3)a.push(`<vertex x="${+(v[i]-s[0]).toFixed(5)}" y="${+(v[i+1]-s[1]).toFixed(5)}" z="${+(v[i+2]-s[2]).toFixed(5)}"/>`);
  const b=[];for(let i=0;i<t.length;i+=3)b.push(`<triangle v1="${t[i]}" v2="${t[i+1]}" v3="${t[i+2]}"/>`);
  return`<mesh>\n<vertices>\n${a.join('\n')}\n</vertices>\n<triangles>\n${b.join('\n')}\n</triangles>\n</mesh>`},
 crc:(()=>{const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?3988292384^n>>>1:n>>>1;return n});return b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^c>>>8;return(c^-1)>>>0}})(),
 async zip(list){const E=new TextEncoder,out=[],cd=[];let at=0;
  for(const[name,data]of list){const raw=typeof data==='string'?E.encode(data):new Uint8Array(data),n=E.encode(name),z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
   const h=new DataView(new ArrayBuffer(30)),f=(d,o)=>{d.setUint16(o,20,true);d.setUint16(o+2,2048,true);d.setUint16(o+4,8,true);d.setUint16(o+6,0,true);d.setUint16(o+8,23451,true);d.setUint32(o+10,PZ.crc(raw),true);d.setUint32(o+14,z.length,true);d.setUint32(o+18,raw.length,true);d.setUint16(o+22,n.length,true)};
   h.setUint32(0,0x04034b50,true);f(h,4);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);f(c,6);c.setUint32(42,at,true);
   out.push(h.buffer,n,z);cd.push(c.buffer,n);at+=30+n.length+z.length}
  const sz=cd.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,list.length,true);e.setUint16(10,list.length,true);e.setUint32(12,sz,true);e.setUint32(16,at,true);
  return new Blob([...out,...cd,e.buffer])},
 // 3MF simples: só a case, em pé, no centro da mesa
 async simples3mf(m,name){
  const x=name.replace(/[<>&"']/g,''),h='<?xml version="1.0" encoding="UTF-8"?>\n';
  return PZ.zip([['[Content_Types].xml',h+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'],
   ['_rels/.rels',h+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],
   ['3D/3dmodel.model',h+`<model unit="millimeter" xml:lang="pt-BR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">Case Clipper ${x}</metadata><resources><object id="1" name="Case Clipper ${x}" type="model">${PZ.xml(m,[0,0,0])}</object></resources><build><item objectid="1" transform="1 0 0 0 1 0 0 0 1 125 125 0"/></build></model>`]])},
 // projeto para o Anycubic Slicer Next: case e tampa na mesa, com pausa na camada 14
 async project(caseMesh,name,T,pics){
  const x=name.replace(/[<>&"']/g,''),ns='xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p"';
  const obj=(i,u,m)=>`<object id="${i}" p:UUID="${u}-81cb-4c03-9d28-80fed5dfa1dc" type="model">\n${m}\n</object>\n`;
  const model=`<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" ${ns}>\n<metadata name="BambuStudio:3mfVersion">1</metadata>\n<resources>\n${obj(1,'00010000',PZ.xml(caseMesh,[4.4447,0,34.4176445]))}${obj(4,'00020000',PZ.xml(PZ.capMesh,[3.09,0,7.59993]))}</resources>\n<build/>\n</model>\n`;
  const list=[];for(const[k,v]of Object.entries(T))list.push([k,v.replaceAll('@NOME@',x)]);
  list.push(['3D/Objects/case_magnetica.stl_1.model',model],['Metadata/plate_1.png',pics[0]],['Metadata/plate_no_light_1.png',pics[0]],['Metadata/plate_1_small.png',pics[1]],['Metadata/top_1.png',pics[0]],['Metadata/pick_1.png',pics[0]]);
  return PZ.zip(list)}
};
globalThis.PZ=PZ;
if(typeof module!=='undefined')module.exports=PZ;
