/* Lists every string of an app that holds Thai text (not regular expressions or comments). */
const A=(()=>{try{return require('acorn')}catch(e){return require('/opt/node-tools/node_modules/acorn')}})(),fs=require('fs');
exports.scan=function(src){const out=[];const TH=/[\u0e00-\u0e7f]/;for(const t of A.tokenizer(src,{ecmaVersion:2022})){if((t.type.label==='string'||t.type.label==='template')&&TH.test(t.value))out.push({v:t.value,s:t.start,e:t.end,k:t.type.label});}return out;};
if(require.main===module){const l=exports.scan(fs.readFileSync(process.argv[2],'utf8'));const u=[...new Set(l.map(x=>x.v))];console.error(l.length,u.length,u.join('').length);for(const s of u)console.log(JSON.stringify(s));}
