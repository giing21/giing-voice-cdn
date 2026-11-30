/* MULAI: v6-eng.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const BASE="https://edge-tts-giing.vercel.app",APP_KEY="giing-v3-hd-9x4k",SKEY="gvs_srv_c1";
const EV="id-ID-ArdiNeural,id,Ardi HD (Pria ID)|id-ID-GadisNeural,id,Gadis HD (Wanita ID)|en-US-AndrewNeural,en,Andrew HD (Pria US)|en-US-AvaNeural,en,Ava HD (Wanita US)|en-GB-RyanNeural,en,Ryan HD (Pria UK)|zh-CN-YunxiNeural,zh,Yunxi HD (Pria China)|zh-CN-XiaoxiaoNeural,zh,Xiaoxiao HD (Wanita China)|de-DE-ConradNeural,de,Conrad HD (Pria Jerman)|de-DE-KatjaNeural,de,Katja HD (Wanita Jerman)|hi-IN-MadhurNeural,hi,Madhur HD (Pria India)|hi-IN-SwaraNeural,hi,Swara HD (Wanita India)|fil-PH-AngeloNeural,tl,Angelo HD (Pria Filipina)|fil-PH-BlessicaNeural,tl,Blessica HD (Wanita Filipina)|ja-JP-KeitaNeural,ja,Keita HD (Pria Jepang)|ja-JP-NanamiNeural,ja,Nanami HD (Wanita Jepang)|ko-KR-InJoonNeural,ko,InJoon HD (Pria Korea)|ko-KR-SunHiNeural,ko,SunHi HD (Wanita Korea)|ar-SA-HamedNeural,ar,Hamed HD (Pria Arab)|ar-SA-ZariyahNeural,ar,Zariyah HD (Wanita Arab)|ms-MY-OsmanNeural,ms,Osman HD (Pria Melayu)|ms-MY-YasminNeural,ms,Yasmin HD (Wanita Melayu)|fr-FR-HenriNeural,fr,Henri HD (Pria Prancis)|fr-FR-DeniseNeural,fr,Denise HD (Wanita Prancis)|es-ES-AlvaroNeural,es,Alvaro HD (Pria Spanyol)|es-ES-ElviraNeural,es,Elvira HD (Wanita Spanyol)|th-TH-NiwatNeural,th,Niwat HD (Pria Thailand)|th-TH-PremwadeeNeural,th,Premwadee HD (Wanita Thailand)|vi-VN-NamMinhNeural,vi,NamMinh HD (Pria Vietnam)|vi-VN-HoaiMyNeural,vi,HoaiMy HD (Wanita Vietnam)|ru-RU-DmitryNeural,ru,Dmitry HD (Pria Rusia)|ru-RU-SvetlanaNeural,ru,Svetlana HD (Wanita Rusia)".split("|").map(x=>{const p=x.split(",");return{id:p[0],l:p[1],n:p[2]};});
const VOICES={
  edge:EV,
  gemini:[{id:"Kore",l:"all",n:"Kore (Wanita Tegas)"},{id:"Aoede",l:"all",n:"Aoede (Wanita Halus)"},{id:"Zephyr",l:"all",n:"Zephyr (Wanita Ceria)"},{id:"Puck",l:"all",n:"Puck (Pria Santai)"},{id:"Charon",l:"all",n:"Charon (Pria Berat)"},{id:"Fenrir",l:"all",n:"Fenrir (Pria Gaming)"}],
  piper:[{id:"en_US-hfc_female-medium",l:"en",n:"Piper Female (EN)"},{id:"en_US-ryan-medium",l:"en",n:"Piper Ryan (EN)"},{id:"de_DE-thorsten-medium",l:"de",n:"Piper Thorsten (DE)"},{id:"zh_CN-huayan-medium",l:"zh",n:"Piper Huayan (ZH)"}],
  kokoro:[{id:"af_heart",l:"en",n:"Kokoro Heart (Wanita EN)"},{id:"am_michael",l:"en",n:"Kokoro Michael (Pria EN)"},{id:"jf_alpha",l:"ja",n:"Kokoro Alpha (JP)"},{id:"zf_xiaobei",l:"zh",n:"Kokoro Xiaobei (ZH)"}]
};
let bV=[],playOn=false,q=[],qi=0,koko=null,kDev="",useKey=false;
const segCache=new Map();
const dynImp=u=>new Function("p","return import(p)")(u);
// Preconnect cepat ke server Vercel agar jabat tangan TLS selesai sebelum user menekan Render
try{if(!document.querySelector('link[href="'+BASE+'"]')){const l=document.createElement("link");l.rel="preconnect";l.href=BASE;l.crossOrigin="";document.head.appendChild(l);}}catch(e){}

function baseUrl(u){u=(u||"").trim();if(!u||/hf\.space|USERNAME-ANDA/i.test(u))u=BASE;return u.replace(/\/(tts|health|gemini)\/?$/,"").replace(/\/$/,"");}
function putCache(k,b){if(segCache.size>24){const fk=segCache.keys().next().value;segCache.delete(fk);}segCache.set(k,b);}
function apiHdr(withKey){return withKey?{"Content-Type":"application/json","X-Giing-Key":APP_KEY}:{"Content-Type":"application/json"};}
async function postApi(url,body,sig){
  try{
    let r=await fetch(url,{method:"POST",headers:apiHdr(useKey),body,signal:sig});
    if(r.status===403&&!useKey){useKey=true;r=await fetch(url,{method:"POST",headers:apiHdr(true),body,signal:sig});}
    return r;
  }catch(e){
    if(e.name==="AbortError")throw e;
    if(useKey){useKey=false;return await fetch(url,{method:"POST",headers:apiHdr(false),body,signal:sig});}
    throw e;
  }
}
function bufRms(b){const d=b.getChannelData(0);let s=0,n=0;for(let i=0;i<d.length;i+=4){s+=d[i]*d[i];n++;}return Math.sqrt(s/(n||1))||0.05;}
function trimSil(ctx,b){
  const sr=b.sampleRate,len=b.length,ch=b.numberOfChannels,d=b.getChannelData(0),step=Math.max(1,Math.floor(sr*0.005)),thr=0.0025;
  let s=0,e=len;
  for(let i=0;i<len;i+=step){let pk=0;for(let k=i,lm=Math.min(len,i+step);k<lm;k++){const a=Math.abs(d[k]);if(a>pk)pk=a;}if(pk>thr){s=Math.max(0,i-Math.floor(sr*0.025));break;}}
  for(let i=len;i>s;i-=step){let pk=0;for(let k=Math.max(s,i-step);k<i;k++){const a=Math.abs(d[k]);if(a>pk)pk=a;}if(pk>thr){e=Math.min(len,i+Math.floor(sr*0.055));break;}}
  const nl=e-s;if(nl<Math.floor(sr*0.06)||nl>=len-step)return b;
  const out=ctx.createBuffer(ch,nl,sr),fd=Math.min(Math.floor(sr*0.006),nl>>2);
  for(let c=0;c<ch;c++){
    const src=b.getChannelData(c),dst=out.getChannelData(c);
    for(let k=0;k<nl;k++){let g=1;if(k<fd)g=0.5*(1-Math.cos(Math.PI*k/fd));else if(k>=nl-fd)g=0.5*(1-Math.cos(Math.PI*(nl-1-k)/fd));dst[k]=src[s+k]*g;}
  }
  return out;
}
function joinB(ctx,ls,gaps){
  const vs=ls.filter(Boolean).map(b=>trimSil(ctx,b));if(!vs.length)throw new Error("Audio kosong.");if(vs.length===1)return vs[0];
  const sr=vs[0].sampleRate,ch=vs[0].numberOfChannels,ref=bufRms(vs[0]),xf=Math.floor(sr*0.016),ef=Math.floor(sr*0.008),offs=[0];
  let tot=vs[0].length;
  for(let i=1;i<vs.length;i++){
    const gMs=Math.max(0,(gaps[i-1]||160)-45),ov=gMs<=25?Math.min(xf,vs[i-1].length>>2,vs[i].length>>2):0;
    const pos=tot+(ov?(-ov):Math.floor(sr*(gMs/1000)));offs.push(pos);tot=pos+vs[i].length;
  }
  const out=ctx.createBuffer(ch,tot,sr);
  vs.forEach((b,i)=>{
    const gn=Math.max(0.75,Math.min(1.3,ref/bufRms(b))),off=offs[i];
    const ovL=i>0&&offs[i]<offs[i-1]+vs[i-1].length?(offs[i-1]+vs[i-1].length-offs[i]):0;
    const ovR=i<vs.length-1&&offs[i+1]<off+b.length?(off+b.length-offs[i+1]):0;
    const fIn=ovL||Math.min(ef,b.length>>2),fOut=ovR||Math.min(ef,b.length>>2);
    for(let c=0;c<ch;c++){
      const s=b.getChannelData(Math.min(c,b.numberOfChannels-1)),d=out.getChannelData(c);
      for(let k=0;k<b.length;k++){
        let g=gn;if(k<fIn)g*=ovL?Math.sin(0.5*Math.PI*k/fIn):0.5*(1-Math.cos(Math.PI*k/fIn));
        if(k>=b.length-fOut)g*=ovR?Math.sin(0.5*Math.PI*(b.length-1-k)/fOut):0.5*(1-Math.cos(Math.PI*(b.length-1-k)/fOut));
        d[off+k]=Math.max(-0.98,Math.min(0.98,d[off+k]+s[k]*g));
      }
    }
  });
  return out;
}
function resVoice(mode,lang,defId,sg){
  if(!sg||!sg.spk)return defId;const s=sg.spk.toLowerCase(),ch=W.GVS.norm15&&W.GVS.norm15.CHARS[s];
  if(mode==="edge"){if(ch&&lang==="id")return ch.v;const ex=EV.find(v=>v.id.toLowerCase().includes(s+"neural"));if(ex)return ex.id;const pool=EV.filter(v=>v.l===lang),list=pool.length>=2?pool:EV;return sg.gen==="F"?(list[1]?list[1].id:list[0].id):list[0].id;}
  if(mode==="gemini"){const ex=VOICES.gemini.find(v=>v.id.toLowerCase()===s);if(ex)return ex.id;if(s==="tamu")return"Charon";if(s==="sistem")return"Zephyr";return sg.gen==="F"?"Kore":"Puck";}
  return defId;
}
function pcm24(ctx,b64){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const i16=new Int16Array(u.buffer,0,u.length>>1),f=new Float32Array(i16.length);for(let i=0;i<i16.length;i++)f[i]=i16[i]/32768;
  const b=ctx.createBuffer(1,f.length,24000);b.copyToChannel(f,0);return b;
}
// Cek Server Cepat: tampilkan cache sesi 0 ms, sambil ping senyap di latar belakang
function getCachedSrv(u){
  try{const c=JSON.parse(sessionStorage.getItem(SKEY)||"null");if(c&&c.u===baseUrl(u)&&Date.now()-c.t<180000){useKey=!!c.d.hardened;return c.d;}}catch(e){}
  return null;
}
async function checkServer(u,force){
  const bu=baseUrl(u),ep=bu+"/health";
  if(force)try{sessionStorage.removeItem(SKEY);}catch(e){}
  for(let a=0;a<2;a++){
    const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),4200);
    try{
      const r=await fetch(ep,{mode:"cors",signal:ac.signal});clearTimeout(tm);
      if(r.ok){const d=await r.json();useKey=!!d.hardened;try{sessionStorage.setItem(SKEY,JSON.stringify({u:bu,t:Date.now(),d}));}catch(e){}return d;}
    }catch(e){clearTimeout(tm);}
  }
  return null;
}
function stopBrowser(){playOn=false;q=[];qi=0;W.GVS._u=null;if(W.speechSynthesis)try{W.speechSynthesis.cancel();}catch(e){}}
function playBrowser(res,vn,rt,pt,onP,onD,onE){
  const S=W.speechSynthesis;if(!S)return onE("Browser tidak mendukung suara lokal.");
  if(S.speaking||S.pending)try{S.cancel();}catch(e){}
  q=res.bSegs||res.segs||[{t:res.text}];qi=0;playOn=true;
  const sel=bV.find(v=>v.name===vn),tm={en:"en-US",zh:"zh-CN",de:"de-DE",hi:"hi-IN",tl:"fil-PH",ja:"ja-JP",ko:"ko-KR",ar:"ar-SA",ms:"ms-MY",fr:"fr-FR",es:"es-ES",th:"th-TH",vi:"vi-VN",ru:"ru-RU"},tag=tm[res.lang]||"id-ID";
  (function nx(){
    if(!playOn||qi>=q.length){playOn=false;return onD();}
    const sg=q[qi],dpS=(sg.dp||0)+(sg.gen==="F"?0.10:(sg.gen==="M"?-0.06:0));
    onP(qi+1,q.length,(sg.spk?sg.spk.toUpperCase()+": ":"")+sg.t);
    const u=new SpeechSynthesisUtterance(sg.t);W.GVS._u=u;if(sel)u.voice=sel;u.lang=sel?sel.lang:tag;
    u.rate=Math.max(0.5,Math.min(1.8,rt+(sg.dr||0)));u.pitch=Math.max(0.5,Math.min(1.8,pt+dpS));u.volume=1;
    u.onend=()=>{if(!playOn)return;qi++;nx();};u.onerror=e=>{if(e.error==="canceled"||e.error==="interrupted")return;playOn=false;onE("Error suara: "+e.error);};
    try{S.resume();}catch(e){}S.speak(u);
  })();
}
async function genEdge(res,vid,cu,rt,pt,ctx,onS,cpuOn,antiBot,sig){
  const url=baseUrl(cu)+"/tts",segs=res.segs&&res.segs.length?res.segs:[{t:res.text,gap:160}];
  const bs=new Array(segs.length),gaps=segs.map(s=>s.gap||160),cores=navigator.hardwareConcurrency||4;
  const conc=cpuOn?Math.min(4,Math.max(2,Math.floor(cores/2))):1;
  let next=0,done=0;
  async function worker(){
    while(next<segs.length){
      if(sig&&sig.aborted)throw new DOMException("Dibatalkan","AbortError");
      const i=next++,sg=segs[i],vUse=resVoice("edge",res.lang,vid||"id-ID-ArdiNeural",sg);
      const segRt=Math.max(0.55,Math.min(1.75,rt+(sg.dr||0))),segPt=Math.max(0.65,Math.min(1.45,pt+(sg.dp||0)));
      const rStr=Math.round((segRt-1)*100)+"%",pHz=Math.abs(segPt-1)<0.03?"+0Hz":Math.round((segPt-1)*28)+"Hz";
      const ck="E|"+vUse+"|"+rStr+"|"+pHz+"|"+sg.t;
      if(segCache.has(ck)){bs[i]=segCache.get(ck);done++;if(onS)onS("Memuat Cache HP "+done+"/"+segs.length+"...",Math.round(15+(done/segs.length)*50));continue;}
      const body=JSON.stringify({text:sg.t,voice:vUse,rate:rStr,pitch:pHz});
      let r=await postApi(url,body,sig);
      if(!r.ok&&r.status!==429&&r.status!==403)r=await postApi(url,body,sig);
      if(!r.ok)throw new Error(r.status===429?"Batas antrean server tercapai, tunggu sebentar.":r.status===403?"Akses ditolak server (cek api/index.py).":"Server Edge-TTS kode "+r.status);
      const decBuf=await ctx.decodeAudioData(await(await r.blob()).arrayBuffer());
      putCache(ck,decBuf);bs[i]=decBuf;
      done++;if(onS)onS("Render Edge HD "+(res.isDialog?"(Dialog) ":"")+done+"/"+segs.length+"...",Math.round(15+(done/segs.length)*50));
    }
  }
  await Promise.all(Array.from({length:Math.min(conc,segs.length)},worker));
  return joinB(ctx,bs,gaps);
}
async function callGemOne(txt,vId,res,key,cu,ctx,sig){
  const ck="G|"+vId+"|"+res.type.style+"|"+txt;if(segCache.has(ck))return segCache.get(ck);
  let outBuf=null;
  if(!key){
    const r=await postApi(baseUrl(cu)+"/gemini",JSON.stringify({text:txt,voice:vId,style:res.type.style,lang:res.langName}),sig);
    if(!r.ok)throw new Error("Set GEMINI_API_KEY di Vercel atau isi API Key di Pengaturan.");
    outBuf=await ctx.decodeAudioData(await(await r.blob()).arrayBuffer());
  }else{
    const p="Speak in "+res.langName+" with a "+res.type.style+" tone: "+txt;
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},signal:sig,body:JSON.stringify({contents:[{parts:[{text:p}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:vId}}}}})});
    const d=await r.json();if(!r.ok)throw new Error((d.error&&d.error.message)||"Gagal Gemini TTS.");
    outBuf=pcm24(ctx,d.candidates[0].content.parts[0].inlineData.data);
  }
  putCache(ck,outBuf);return outBuf;
}
async function genGemini(res,vid,key,cu,ctx,onS,sig){
  if(!res.isDialog)return trimSil(ctx,await callGemOne(res.text,vid||"Kore",res,key,cu,ctx,sig));
  const bs=[],gaps=[];
  for(let i=0;i<res.segs.length;i++){
    if(sig&&sig.aborted)throw new DOMException("Dibatalkan","AbortError");
    const sg=res.segs[i];if(onS)onS("Render Gemini Dialog "+(i+1)+"/"+res.segs.length+"...",Math.round(15+((i+1)/res.segs.length)*50));
    bs.push(await callGemOne(sg.t,resVoice("gemini",res.lang,vid||"Kore",sg),res,key,cu,ctx,sig));gaps.push(sg.gap||220);
  }
  return joinB(ctx,bs,gaps);
}
async function genPiper(res,vid,ctx){
  const vId=vid||"en_US-hfc_female-medium",ck="P|"+vId+"|"+res.text;if(segCache.has(ck))return segCache.get(ck);
  const m=await dynImp("https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/+esm");
  const b=trimSil(ctx,await ctx.decodeAudioData(await(await m.predict({text:res.text,voiceId:vId})).arrayBuffer()));
  putCache(ck,b);return b;
}
async function genKokoro(res,vid,ctx,gpuOn){
  const vId=vid||"af_heart",ck="K|"+vId+"|"+res.text;if(segCache.has(ck))return segCache.get(ck);
  const want=gpuOn&&navigator.gpu?"webgpu":"wasm";
  if(!koko||kDev!==want){
    const m=await dynImp("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm");
    try{koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:want==="webgpu"?"fp32":"q8",device:want});kDev=want;}
    catch(e){koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm"});kDev="wasm";}
  }
  const o=await koko.generate(res.text,{voice:vId}),b=ctx.createBuffer(1,o.audio.length,o.sampling_rate||24000);
  b.copyToChannel(o.audio,0);const tb=trimSil(ctx,b);putCache(ck,tb);return tb;
}
W.GVS.eng={VOICES,getCachedSrv,checkServer,setBrowserVoices:v=>bV=v,getBrowserVoices:()=>bV,stopBrowser,playBrowser,genEdge,genGemini,genPiper,genKokoro};
W.GVS._ok.eng=1;
})(window);
/* SELESAI: v6-eng.js */
Set GEMINI_API_KEY di Vercel atau isi API Key di Pengaturan.");
    return await ctx.decodeAudioData(await(await r.blob()).arrayBuffer());
  }
  const p="Speak in "+res.langName+" with a "+res.type.style+" tone: "+txt;
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key="+encodeURIComponent(key),{method:"POST",headers:{"Content-Type":"application/json"},signal:sig,body:JSON.stringify({contents:[{parts:[{text:p}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:vId}}}}})});
  const d=await r.json();if(!r.ok)throw new Error((d.error&&d.error.message)||"Gagal Gemini TTS.");
  return pcm24(ctx,d.candidates[0].content.parts[0].inlineData.data);
}
async function genGemini(res,vid,key,cu,ctx,onS,sig){
  if(!res.isDialog)return trimSil(ctx,await callGemOne(res.text,vid||"Kore",res,key,cu,ctx,sig));
  const bs=[],gaps=[];
  for(let i=0;i<res.segs.length;i++){
    if(sig&&sig.aborted)throw new DOMException("Dibatalkan","AbortError");
    const sg=res.segs[i];if(onS)onS("Render Gemini Dialog "+(i+1)+"/"+res.segs.length+"...",Math.round(15+((i+1)/res.segs.length)*50));
    bs.push(await callGemOne(sg.t,resVoice("gemini",res.lang,vid||"Kore",sg),res,key,cu,ctx,sig));gaps.push(sg.gap||220);
  }
  return joinB(ctx,bs,gaps);
}
async function genPiper(res,vid,ctx){const m=await dynImp("https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/+esm");return trimSil(ctx,await ctx.decodeAudioData(await(await m.predict({text:res.text,voiceId:vid||"en_US-hfc_female-medium"})).arrayBuffer()));}
async function genKokoro(res,vid,ctx,gpuOn){
  const want=gpuOn&&navigator.gpu?"webgpu":"wasm";
  if(!koko||kDev!==want){
    const m=await dynImp("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm");
    try{koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:want==="webgpu"?"fp32":"q8",device:want});kDev=want;}
    catch(e){koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm"});kDev="wasm";}
  }
  const o=await koko.generate(res.text,{voice:vid||"af_heart"}),b=ctx.createBuffer(1,o.audio.length,o.sampling_rate||24000);b.copyToChannel(o.audio,0);return trimSil(ctx,b);
}
W.GVS.eng={VOICES,checkServer,setBrowserVoices:v=>bV=v,getBrowserVoices:()=>bV,stopBrowser,playBrowser,genEdge,genGemini,genPiper,genKokoro};
W.GVS._ok.eng=1;
})(window);
/* SELESAI: v6-eng.js */
                      
