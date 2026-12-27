// Monta o arquivo .stl a partir da malha compactada (sem perda de geometria).
const STL={
 async bytes(url,onChunk){
  const r=await fetch(url);if(!r.ok)throw new Error('Arquivo não encontrado');
  if(!r.body||!r.body.getReader){const b=new Uint8Array(await r.arrayBuffer());onChunk&&onChunk(b.length);return b}
  const rd=r.body.getReader(),c=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;onChunk&&onChunk(value.length)}
  const o=new Uint8Array(n);let p=0;for(const x of c){o.set(x,p);p+=x.length}return o},
 async gunzip(b){return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())},
 // devolve {n: triângulos, idx, V: vértices como float32}
 mesh(b){
  const h=new DataView(b.buffer,b.byteOffset),n=h.getUint32(0,true),nv=h.getUint32(4,true);let p=8;
  const un=(k)=>{const o=new Uint32Array(k);for(let i=0;i<k;i++)o[i]=b[p+i]|b[p+k+i]<<8|b[p+2*k+i]<<16|b[p+3*k+i]<<24;p+=4*k;return o};
  const I=new Int32Array(nv*3);
  for(let j=0;j<3;j++){const z=un(nv);let a=0;for(let i=0;i<nv;i++){const u=z[i];a=(a+((u>>>1)^-(u&1)))|0;I[3*i+j]=a}}
  const idx=un(n*3);let w=0;for(let i=0;i<idx.length;i++){const c=idx[i];idx[i]=w-c;if(!c)w++}
  return{n,idx,V:new Float32Array(I.buffer)}},
 write(ms){
  const n=ms.reduce((a,m)=>a+m.n,0),B=new ArrayBuffer(84+50*n),d=new DataView(B);d.setUint32(80,n,true);let p=84;
  for(const{n,idx,V}of ms)for(let t=0;t<n;t++){
   const a=3*idx[3*t],b=3*idx[3*t+1],c=3*idx[3*t+2],ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2];
   let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;
   d.setFloat32(p,x/l,true);d.setFloat32(p+4,y/l,true);d.setFloat32(p+8,z/l,true);p+=12;
   for(const q of[a,b,c])for(let j=0;j<3;j++){d.setFloat32(p,V[q+j],true);p+=4}
   p+=2}
  return new Blob([B])},
 async build(src,onChunk){
  if(src[0].endsWith('.stl'))return new Blob([await STL.bytes(src[0],onChunk)]);
  const ms=[];for(const s of src)ms.push(STL.mesh(await STL.gunzip(await STL.bytes(s,onChunk))));
  return STL.write(ms)}
};
if(typeof module!=='undefined')module.exports=STL;
