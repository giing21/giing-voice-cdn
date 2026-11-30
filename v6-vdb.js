/* MULAI: v6-vdb.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const VKEY="gvs_vdb1",MAX_W=600,SCHEMA_V=2;
const STOP=new Set("yang,dan,di,ke,dari,ini,itu,untuk,dengan,tidak,saya,kamu,kita,mereka,bisa,pada,juga,atau,karena,sudah,belum,ada,akan,jadi,kalau,tapi,sama,lebih,sangat,oleh,dalam,sebagai,adalah,buat,bikin,lagi,mau,aja,aku,gue,gua,dia,nya,apa,siapa,kapan,dimana,kenapa,gimana,bagaimana,semua,banyak,sedikit,hari,waktu,tahun,bulan,orang,kata,teks,suara,the,and,is,are,to,of,in,for,with,you,this,that,have,from,not,can,will".split(","));
let _ver=1,_db=null,_rules=null,_validCache=null;

function vLoad(){
  if(_db)return _db;
  try{const d=JSON.parse(localStorage.getItem(VKEY)||"{}");_db=d&&d.w?d:{w:{},v:SCHEMA_V};}
  catch(e){_db={w:{},v:SCHEMA_V};}
  if((_db.v||1)<SCHEMA_V){
    let dirty=false;
    Object.keys(_db.w).forEach(k=>{if(_db.w[k]&&_db.w[k].cp===1){delete _db.w[k];dirty=true;}});
    _db.v=SCHEMA_V;
    if(dirty)try{localStorage.setItem(VKEY,JSON.stringify(_db));}catch(e){}
  }
  return _db;
}
function vSave(d){
  d.v=SCHEMA_V;_db=d;const ks=Object.keys(d.w);
  if(ks.length>MAX_W){
    ks.sort((a,b)=>((d.w[b].s?100:0)+(d.w[b].c||0))-((d.w[a].s?100:0)+(d.w[a].c||0)))
      .slice(MAX_W).forEach(k=>delete d.w[k]);
  }
  try{localStorage.setItem(VKEY,JSON.stringify(d));}catch(e){}
  _ver++;_rules=null;_validCache=null;
}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function getRules(){
  if(_rules)return _rules;
  const d=vLoad();
  _rules=Object.keys(d.w).filter(k=>d.w[k]&&d.w[k].s&&!d.w[k].ctx)
    .sort((a,b)=>b.length-a.length)
    .map(k=>[new RegExp("\\b"+esc(k)+"\\b","gi"),d.w[k].s]);
  return _rules;
}
function getValidWords(){
  if(_validCache)return _validCache;
  const d=vLoad(),out=[];
  Object.keys(d.w).forEach(k=>{
    const it=d.w[k];if(!it)return;
    if(!it.s&&k.length>=3&&/^[a-z]+$/.test(k))out.push(k);
    if(it.s&&/^[a-z]{3,}$/.test(it.s))out.push(it.s);
  });
  _validCache=Array.from(new Set(out));return _validCache;
}
function hasWord(w){const d=vLoad();return !!(d.w[w]&&!d.w[w].s&&(d.w[w].c||0)>=2);}
function applyVocab(c){
  const rs=getRules();if(!rs.length)return{c,f:0};
  let f=0;for(let i=0;i<rs.length;i++){const b=c;c=c.replace(rs[i][0],rs[i][1]);if(b!==c)f++;}
  return{c,f};
}
function scoreDom(t,votes){
  const d=vLoad(),ws=t.toLowerCase().match(/[a-z]{3,}/g)||[];let best="",top=0;
  ws.forEach(w=>{const it=d.w[w];if(it&&it.d&&it.d!=="normal"&&(it.c||0)>=2){votes[it.d]=(votes[it.d]||0)+0.8;if(votes[it.d]>top){top=votes[it.d];best=it.d;}}});
  return best;
}
function scoreLang(t,sc){
  const d=vLoad(),ws=t.toLowerCase().match(/[a-z]{3,}/g)||[];
  ws.forEach(w=>{const it=d.w[w];if(it&&it.l&&(it.c||0)>=2)sc[it.l]=(sc[it.l]||0)+0.6;});
}
function learnDiff(autoTxt,edTxt,d,dom,lang){
  let taught=0;if(!autoTxt||!edTxt||autoTxt.trim()===edTxt.trim())return 0;
  const aL=autoTxt.split(/\n+/),bL=edTxt.split(/\n+/);
  for(let li=0;li<Math.min(aL.length,bL.length);li++){
    const a=aL[li].trim().split(/\s+/),b=bL[li].trim().split(/\s+/);let p=0,q=0;
    while(p<a.length&&p<b.length&&a[p].toLowerCase()===b[p].toLowerCase())p++;
    while(q<a.length-p&&q<b.length-p&&a[a.length-1-q].toLowerCase()===b[b.length-1-q].toLowerCase())q++;
    const aM=a.slice(p,a.length-q),bM=b.slice(p,b.length-q);
    if(aM.length>=1&&aM.length<=2&&bM.length>=1&&bM.length<=5){
      const src=aM.join(" ").replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g,"").toLowerCase();
      const tgt=bM.join(" ").replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g,"");
      if(src.length>=2&&/[a-z]/.test(src)&&tgt&&src!==tgt.toLowerCase()){
        const prev=d.w[src]||{c:0,d:dom||"normal",l:lang||"id",s:""};
        prev.c=(prev.c||0)+2;prev.s=tgt;prev.ctx=0;delete prev.cp;if(dom)prev.d=dom;if(lang)prev.l=lang;
        d.w[src]=prev;taught++;
      }
    }
  }
  return taught;
}
function learn(raw,autoPrv,edPrv,dom,lang,cpFixes){
  if(!raw||!raw.trim())return{added:0,taught:0,cpSaved:0};
  const d=vLoad();let added=0,taught=0,cpSaved=0;
  if(edPrv)taught=learnDiff(autoPrv,edPrv,d,dom,lang);
  if(cpFixes&&cpFixes.length){
    cpFixes.forEach(cf=>{
      if(!cf||!cf.src||!cf.to)return;const k=cf.src.toLowerCase(),t=cf.to.toLowerCase();
      if(cf.saveRule){const ex=d.w[k];if(!ex||!ex.s){d.w[k]={c:(ex?ex.c:0)+2,d:dom||"normal",l:lang||"id",s:cf.to,cp:1};cpSaved++;}else ex.c=(ex.c||0)+1;}
      if(!STOP.has(t)&&!d.w[t]){d.w[t]={c:2,d:dom||"normal",l:lang||"id",s:""};added++;}
    });
  }
  const prvSet=new Set((autoPrv||"").toLowerCase().match(/[a-z]{3,24}/g)||[]);
  const rawW=raw.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/g,"").toLowerCase().match(/\b[a-z]{3,24}\b/g)||[];
  rawW.slice(0,80).forEach(w=>{
    if(STOP.has(w)||/^([a-z])\1+$/.test(w))return;
    if(prvSet.size&&!prvSet.has(w))return;
    const ex=d.w[w];if(!ex){d.w[w]={c:1,d:dom||"normal",l:lang||"id",s:""};added++;}else{ex.c=(ex.c||0)+1;if(dom&&dom!=="normal"&&ex.d==="normal")ex.d=dom;}
  });
  if(added||taught||cpSaved||rawW.length)vSave(d);
  refreshUI();return{added,taught,cpSaved};
}
function addManual(word,say,dom,lang){
  const k=String(word||"").trim().toLowerCase(),s=String(say||"").trim();if(k.length<2)return false;
  const d=vLoad(),ex=d.w[k]||{c:1,d:dom||"normal",l:lang||"id",s:""};
  ex.c=Math.max(2,(ex.c||0)+1);ex.s=s;ex.ctx=0;delete ex.cp;if(dom)ex.d=dom;if(lang)ex.l=lang;
  d.w[k]=ex;vSave(d);refreshUI();return true;
}
function stats(){const d=vLoad(),ks=Object.keys(d.w);return{total:ks.length,custom:ks.filter(k=>d.w[k]&&d.w[k].s).length};}
function clear(){_db={w:{},v:SCHEMA_V};try{localStorage.removeItem(VKEY);}catch(e){}_ver++;_rules=null;_validCache=null;refreshUI();}
function exportJSON(){
  const b=new Blob([JSON.stringify(vLoad(),null,2)],{type:"application/json"}),u=URL.createObjectURL(b),a=document.createElement("a");
  a.href=u;a.download="kamus-ai-giing.json";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},500);
}
// Fix #6: Impor & gabungkan kamus-ai-giing.json tanpa menimpa kata manual yang sudah ada
async function importJSON(file,onUpdate){
  try{
    const obj=JSON.parse(await file.text());
    if(!obj||typeof obj.w!=="object")throw new Error("Format tidak valid");
    const d=vLoad();let n=0;
    Object.keys(obj.w).slice(0,MAX_W).forEach(rk=>{
      const k=String(rk||"").trim().toLowerCase().slice(0,32),it=obj.w[rk];
      if(k.length<2||!it||typeof it!=="object")return;
      const say=typeof it.s==="string"?it.s.trim().slice(0,64):"";
      const ex=d.w[k];
      if(!ex){d.w[k]={c:Math.max(1,+it.c||1),d:String(it.d||"normal").slice(0,20),l:String(it.l||"id").slice(0,8),s:say};n++;}
      else if(say&&!ex.s){ex.s=say;ex.c=Math.max(2,(ex.c||0)+1);n++;}
    });
    vSave(d);refreshUI();
    if(onUpdate)onUpdate("Impor selesai: "+n+" kosakata baru ditambahkan!");
  }catch(e){if(onUpdate)onUpdate("Gagal impor JSON: pastikan file kamus-ai-giing.json valid.");}
}
function refreshUI(){const el=document.getElementById("gv-vdb-st");if(!el)return;const s=stats();el.textContent="Memori AI Copilot: "+s.total+" kata ("+s.custom+" koreksi tersimpan)";}
function mountUI(onUpdate){
  const box=document.getElementById("gv-prv-box");if(!box||document.getElementById("gv-vdb-bar"))return refreshUI();
  const d=document.createElement("div");d.id="gv-vdb-bar";d.style.cssText="margin-top:7px;padding-top:7px;border-top:1px dashed #7dd3fc;font-size:11px";
  const bSt="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;border-radius:5px;padding:2px 7px;font-size:10px;font-weight:700;cursor:pointer;margin-right:4px";
  d.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px"><strong id="gv-vdb-st" style="color:#0369a1">Memori AI Copilot: 0 kata</strong><div><button type="button" id="gv-vdb-imp" style="'+bSt+'">Impor</button><input type="file" id="gv-vdb-fi" accept=".json,application/json" style="display:none"><button type="button" id="gv-vdb-exp" style="'+bSt+'">Ekspor</button><button type="button" id="gv-vdb-clr" class="gv-mbtn">Hapus</button></div></div>'+
    '<div style="display:flex;gap:5px;flex-wrap:wrap"><input id="gv-vdb-w" class="gv-in" style="flex:1;min-width:95px;padding:5px 7px" placeholder="Kata (mis. hrus / kincan)"><input id="gv-vdb-s" class="gv-in" style="flex:1;min-width:110px;padding:5px 7px" placeholder="Perbaikan (mis. harus)"><button type="button" id="gv-vdb-add" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer">+Simpan</button></div>';
  box.appendChild(d);
  document.getElementById("gv-vdb-add").onclick=()=>{const w=document.getElementById("gv-vdb-w"),s=document.getElementById("gv-vdb-s");if(addManual(w.value,s.value)){w.value="";s.value="";if(onUpdate)onUpdate("Kosakata disimpan ke Memori AI!");}};
  const fi=document.getElementById("gv-vdb-fi");
  document.getElementById("gv-vdb-imp").onclick=()=>fi.click();
  fi.onchange=async()=>{const f=fi.files&&fi.files[0];fi.value="";if(f)await importJSON(f,onUpdate);};
  document.getElementById("gv-vdb-exp").onclick=exportJSON;
  document.getElementById("gv-vdb-clr").onclick=()=>{clear();if(onUpdate)onUpdate("Memori AI dikosongkan.");};
  refreshUI();
}
vLoad();
W.GVS.vdb={applyVocab,scoreDom,scoreLang,learn,addManual,stats,clear,mountUI,getValidWords,hasWord,ver:()=>_ver};
W.GVS._ok.vdb=1;
})(window);
/* SELESAI: v6-vdb.js */
