/* Makes the English build of an app from its Thai source.
   node i18n/build.js <app.js> <dictionary.json> [out.js]   with no out.js it only lists what is missing (numbered).
   Text between keep and end comment marks is left as it is. A dictionary key is one run of text between tags, quotes or line breaks. */
const A=(()=>{try{return require('acorn')}catch(e){return require('/opt/node-tools/node_modules/acorn')}})(),fs=require('fs'),TH=/[\u0e00-\u0e7f]/;
const SEG=/<[^<>]*>|[^<>"\n]+|[<>"\n]/g;
function segs(v){const out=[];let i=0;const push=(s,at)=>{if(TH.test(s))out.push([s,at])};
 const re=/[^<>"\n]+/g;let m;while(m=re.exec(v))push(m[0],m.index);return out}
function pieces(src){const keep=[],toks=[];const it=A.tokenizer(src,{ecmaVersion:2022,onComment(b,t,s,e){t=t.trim();if(b&&t==='keep')keep.push([e,null]);if(b&&t==='end'&&keep.length&&keep.at(-1)[1]===null)keep.at(-1)[1]=s}});for(const t of it)toks.push(t);if(keep.some(k=>k[1]===null))throw Error('keep without end');
 return toks.filter(t=>(t.type.label==='string'||t.type.label==='template')&&TH.test(t.value)&&!keep.some(k=>t.start>=k[0]&&t.end<=k[1]))}
function look(D,s){if(D[s]!==undefined)return D[s];const t=s.trim();if(D[t]===undefined)return;const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];return a+D[t]+b}
const [,,file,dict,out]=process.argv,src=fs.readFileSync(file,'utf8'),J=fs.existsSync(dict)?JSON.parse(fs.readFileSync(dict,'utf8')):{},D=J.s||{},skip=new Set(J.keep||[]),miss=new Map(),ed=[];
for(const t of pieces(src)){if(skip.has(t.value))continue;let v=t.value,r='',p=0;for(const [s,at] of segs(v)){if(skip.has(s.trim()))continue;const e=look(D,s);if(e===undefined){const k=s.trim();if(!miss.has(k))miss.set(k,src.slice(0,t.start).split('\n').length);continue}r+=v.slice(p,at)+e;p=at+s.length}r+=v.slice(p);if(r!==v)ed.push([t,r])}
if(out){if(miss.size){console.error('no English for '+miss.size+': '+[...miss.keys()].slice(0,5).join(' | '));process.exit(1)}
 let o='',p=0;for(const [t,r] of ed){o+=src.slice(p,t.start)+(t.type.label==='string'?JSON.stringify(r):r.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${'));p=t.end}o+=src.slice(p);
 for(const [a,b] of J.swap||[]){if(o.split(a).length!==2)throw Error('swap '+a);o=o.replace(a,()=>b)}
 if(J.rt)o=o.replace('RT = null','RT = '+JSON.stringify(J.rt));fs.writeFileSync(out,o);console.log('english '+ed.length)}
else{let i=0;const L=[...miss.keys()];fs.writeFileSync('/tmp/miss.json',JSON.stringify(L));for(const k of L)console.log(i+++'\t'+k)}
