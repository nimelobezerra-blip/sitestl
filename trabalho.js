// Trabalhador: calcula a peça fora da página, para ela não travar.
import './personalizar.js';
const PZ=globalThis.PZ,get=async(n,k='arrayBuffer')=>{const r=await fetch(new URL('p/'+n,import.meta.url));if(!r.ok)throw new Error(n);return r[k]()};
let last=null,projeto=null;
const ready=(async()=>{const[M,wasm,letras,perfil,cap,case176,case175]=await Promise.all([import('./p/manifold.js'),get('manifold.bin'),get('letras.json','json'),get('perfil.json','json'),get('cap.bin'),get('case176.bin'),get('case175.bin')]);
 const W=await M.default({wasmBinary:wasm});W.setup();await PZ.start(W,{letras,perfil,cap,case176,case175});return{cap:PZ.capMesh,fonts:letras.map(f=>f.n)}})();
const faz=async({type,o,name,pics})=>{const r=await ready;let out;
 if(type==='start')out=r;
 else if(type==='build'){const b=PZ.build(o);last=PZ.out(b.m);out={mesh:last,small:b.small,thin:b.thin,cm3:b.m.volume()/1000};b.m.delete&&b.m!==PZ.core[o.fit]&&b.m.delete()}
 else if(type==='3mf'){projeto=projeto||await get('projeto.json','json');out=await PZ.project(last,name,projeto,pics)}
 else out=PZ.stl(type==='tampa'?PZ.capMesh:last);
 return out};
globalThis.pzFaz=faz;
if(typeof WorkerGlobalScope!=='undefined')onmessage=async({data})=>{try{postMessage({id:data.id,out:await faz(data)})}catch(e){postMessage({id:data.id,erro:String(e&&e.message||e)})}};
