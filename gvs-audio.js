/* === 4: Multi-Engine, Header Keamanan, Auto Silence Trim & Crossfade === */
(function(W){"use strict";
W.GVS=W.GVS||{};
const BASE="https://edge-tts-giing.vercel.app";
const HD={"Content-Type":"application/json","X-Giing-Key":"giing-v3-hd-9x4k"};
const EV="id-ID-ArdiNeural,id,Ardi HD (Pria ID)|id-ID-GadisNeural,id,Gadis HD (Wanita ID)|en-US-AndrewNeural,en,Andrew HD (Pria US)|en-US-AvaNeural,en,Ava HD (Wanita US)|en-GB-RyanNeural,en,Ryan HD (Pria UK)|zh-CN-YunxiNeural,zh,Yunxi HD (Pria China)|zh-CN-XiaoxiaoNeural,zh,Xiaoxiao HD (Wanita China)|de-DE-ConradNeural,de,Conrad HD (Pria Jerman)|de-DE-KatjaNeural,de,Katja HD (Wanita Jerman)|hi-IN-MadhurNeural,hi,Madhur HD (Pria India)|hi-IN-SwaraNeural,hi,Swara HD (Wanita India)|fil-PH-AngeloNeural,tl,Angelo HD (Pria Filipina)|fil-PH-BlessicaNeural,tl,Blessica HD (Wanita Filipina)|ja-JP-KeitaNeural,ja,Keita HD (Pria Jepang)|ja-JP-NanamiNeural,ja,Nanami HD (Wanita Jepang)|ko-KR-InJoonNeural,ko,InJoon HD (Pria Korea)|ko-KR-SunHiNeural,ko,SunHi HD (Wanita Korea)|ar-SA-HamedNeural,ar,Hamed HD (Pria Arab)|ar-SA-ZariyahNeural,ar,Zariyah HD (Wanita Arab)|ms-MY-OsmanNeural,ms,Osman HD (Pria Melayu)|ms-MY-YasminNeural,ms,Yasmin HD (Wanita Melayu)|fr-FR-HenriNeural,fr,Henri HD (Pria Prancis)|fr-FR-DeniseNeural,fr,Denise HD (Wanita Prancis)|es-ES-AlvaroNeural,es,Alvaro HD (Pria Spanyol)|es-ES-ElviraNeural,es,Elvira HD (Wanita Spanyol)|th-TH-NiwatNeural,th,Niwat HD (Pria Thailand)|th-TH-PremwadeeNeural,th,Premwadee HD (Wanita Thailand)|vi-VN-NamMinhNeural,vi,NamMinh HD (Pria Vietnam)|vi-VN-HoaiMyNeural,vi,HoaiMy HD (Wanita Vietnam)|ru-RU-DmitryNeural,ru,Dmitry HD (Pria Rusia)|ru-RU-SvetlanaNeural,ru,Svetlana HD (Wanita Rusia)".split("|").map(x=>{const p=x.split(",");return{id:p[0],l:p[1],n:p[2]};});
const VOICES={
  edge:EV,
  gemini:[{id:"Kore",l:"all",n:"Kore (Wanita Tegas)"},{id:"Aoede",l:"all",n:"Aoede (Wanita Halus)"},{id:"Zephyr",l:"all",n:"Zephyr (Wanita Ceria)"},{id:"Puck",l:"all",n:"Puck (Pria Santai)"},{id:"Charon",l:"all",n:"Charon (Pria Berat)"},{id:"Fenrir",l:"all",n:"Fenrir (Pria Gaming)"}],
  piper:[{id:"en_US-hfc_female-medium",l:"en",n:"Piper Female (EN)"},{id:"en_US-ryan-medium",l:"en",n:"Piper Ryan (EN)"},{id:"de_DE-thorsten-medium",l:"de",n:"Piper Thorsten (DE)"},{id:"zh_CN-huayan-medium",l:"zh",n:"Piper Huayan (ZH)"}],
  kokoro:[{id:"af_heart",l:"en",n:"Kokoro Heart (Wanita EN)"},{id:"am_michael",l:"en",n:"Kokoro Michael (Pria EN)"},{id:"jf_alpha",l:"ja",n:"Kokoro Alpha (JP)"},{id:"zf_xiaobei",l:"zh",n:"Kokoro Xiaobei (ZH)"}]
};
let bV=[],playOn=false,q=[],qi=0,koko=null,kDev="";
function baseUrl(u){u=(u||"").trim();if(!u||/hf\.space|USERNAME-ANDA/i.test(u))u=BASE;return u.replace(/\/(tts|health|gemini)\/?$/,"").replace(/\/$/,"");}
function bufRms(b){const d=b.getChannelData(0);let s=0,n=0;for(let i=0;i<d.length;i+=4){s+=d[i]*d[i];n++;}return Math.sqrt(s/(n||1))||0.05;}
function trimSil(ctx,b){
  const sr=b.sampleRate,len=b.length,ch=b.numberOfChannels,d=b.getChannelData(0);
  const step=Math.max(1,Math.floor(sr*0.005)),thr=0.0025;
  let s=0,e=len;
  for(let i=0;i<len;i+=step){
    let pk=0;for(let k=i,lm=Math.min(len,i+step);k<lm;k++){const a=Math.abs(d[k]);if(a>pk)pk=a;}
    if(pk>thr){s=Math.max(0,i-Math.floor(sr*0.025));break;}
  }
  for(let i=len;i>s;i-=step){
    let pk=0;for(let k=Math.max(s,i-step);k<i;k++){const a=Math.abs(d[k]);if(a>pk)pk=a;}
    if(pk>thr){e=Math.min(len,i+Math.floor(sr*0.055));break;}
  }
  const nl=e-s;
  if(nl<Math.floor(sr*0.06)||nl>=len-step)return b;
  const out=ctx.createBuffer(ch,nl,sr),fd=Math.min(Math.floor(sr*0.006),nl>>2);
  for(let c=0;c<ch;c++){
    const src=b.getChannelData(c),dst=out.getChannelData(c);
    for(let k=0;k<nl;k++){
      let g=1;if(k<fd)g=0.5*(1-Math.cos(Math.PI*k/fd));else if(k>=nl-fd)g=0.5*(1-Math.cos(Math.PI*(nl-1-k)/fd));
      dst[k]=src[s+k]*g;
    }
  }
  return out;
}
function joinB(ctx,ls,gaps){
  const vs=ls.filter(Boolean).map(b=>trimSil(ctx,b));
  if(!vs.length)throw new Error("Audio kosong.");
  if(vs.length===1)return vs[0];
  const sr=vs[0].sampleRate,ch=vs[0].numberOfChannels,ref=bufRms(vs[0]);
  const xf=Math.floor(sr*0.016),ef=Math.floor(sr*0.008),offs=[0];
  let tot=vs[0].length;
  for(let i=1;i<vs.length;i++){
    const gMs=Math.max(0,(gaps[i-1]||160)-45);
    const ov=gMs<=25?Math.min(xf,vs[i-1].length>>2,vs[i].length>>2):0;
    const pos=tot+(ov?(-ov):Math.floor(sr*(gMs/1000)));
    offs.push(pos);tot=pos+vs[i].length;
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
        let g=gn;
        if(k<fIn)g*=ovL?Math.sin(0.5*Math.PI*k/fIn):0.5*(1-Math.cos(Math.PI*k/fIn));
        if(k>=b.length-fOut)g*=ovR?Math.sin(0.5*Math.PI*(b.length-1-k)/fOut):0.5*(1-Math.cos(Math.PI*(b.length-1-k)/fOut));
        d[off+k]=Math.max(-0.98,Math.min(0.98,d[off+k]+s[k]*g));
      }
    }
  });
  return out;
}
function resVoice(mode,lang,defId,sg){
  if(!sg||!sg.spk)return defId;const s=sg.spk.toLowerCase();
  const ch=W.GVS.norm15&&W.GVS.norm15.CHARS[s];
  if(mode==="edge"){
    if(ch&&lang==="id")return ch.v;
    const ex=EV.find(v=>v.id.toLowerCase().includes(s+"neural"));if(ex)return ex.id;
    const pool=EV.filter(v=>v.l===lang),list=pool.length>=2?pool:EV;
    return sg.gen==="F"?(list[1]?list[1].id:list[0].id):list[0].id;
  }
  if(mode==="gemini"){
    const ex=VOICES.gemini.find(v=>v.id.toLowerCase()===s);if(ex)return ex.id;
    if(s==="tamu")return"Charon";if(s==="sistem")return"Zephyr";
    return sg.gen==="F"?"Kore":"Puck";
  }
  return defId;
}
function pcm24(ctx,b64){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const i16=new Int16Array(u.buffer,0,u.length>>1),f=new Float32Array(i16.length);
  for(let i=0;i<i16.length;i++)f[i]=i16[i]/32768;
  const b=ctx.createBuffer(1,f.length,24000);b.copyToChannel(f,0);return b;
}
async function checkServer(u){
  const ep=baseUrl(u)+"/health";
  for(let a=0;a<2;a++){
    const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),5500);
    try{
      const r=await fetch(ep,{mode:"cors",signal:ac.signal});
      clearTimeout(tm);
      if(r.ok)return await r.json();
    }catch(e){clearTimeout(tm);}
  }
  return null;
}

function stopBrowser(){playOn=false;q=[];qi=0;W.GVS._u=null;if(W.speechSynthesis)try{W.speechSynthesis.cancel();}catch(e){}}
function playBrowser(res,vn,rt,pt,onP,onD,onE){
  const S=W.speechSynthesis;if(!S)return onE("Browser tidak mendukung suara lokal.");
  if(S.speaking||S.pending)try{S.cancel();}catch(e){}
  q=res.bSegs||res.segs||[{t:res.text}];qi=0;playOn=true;
  const sel=bV.find(v=>v.name===vn),tm={en:"en-US",zh:"zh-CN",de:"de-DE",hi:"hi-IN",tl:"fil-PH",ja:"ja-JP",ko:"ko-KR",ar:"ar-SA",ms:"ms-MY",fr:"fr-FR",es:"es-ES",th:"th-TH",vi:"vi-VN",ru:"ru-RU"};
  const tag=tm[res.lang]||"id-ID";
  (function nx(){
    if(!playOn||qi>=q.length){playOn=false;return onD();}
    const sg=q[qi],dpS=(sg.dp||0)+(sg.gen==="F"?0.10:(sg.gen==="M"?-0.06:0));
    onP(qi+1,q.length,(sg.spk?sg.spk.toUpperCase()+": ":"")+sg.t);
    const u=new SpeechSynthesisUtterance(sg.t);W.GVS._u=u;
    if(sel)u.voice=sel;u.lang=sel?sel.lang:tag;
    u.rate=Math.max(0.5,Math.min(1.8,rt+(sg.dr||0)));u.pitch=Math.max(0.5,Math.min(1.8,pt+dpS));u.volume=1;
    u.onend=()=>{if(!playOn)return;qi++;nx();};
    u.onerror=e=>{if(e.error==="canceled"||e.error==="interrupted")return;playOn=false;onE("Error suara: "+e.error);};
    try{S.resume();}catch(e){}S.speak(u);
  })();
}
async function genEdge(res,vid,cu,rt,pt,ctx,onS,cpuOn,antiBot,sig){
  const url=baseUrl(cu)+"/tts",segs=res.segs&&res.segs.length?res.segs:[{t:res.text,gap:160}];
  const bs=new Array(segs.length),gaps=segs.map(s=>s.gap||160);
  const conc=cpuOn?Math.min(3,Math.max(2,navigator.hardwareConcurrency||2)):1;
  let next=0,done=0;
  async function worker(){
    while(next<segs.length){
      if(sig&&sig.aborted)throw new DOMException("Dibatalkan","AbortError");
      const i=next++,sg=segs[i],vUse=resVoice("edge",res.lang,vid||"id-ID-ArdiNeural",sg);
      const segRt=Math.max(0.55,Math.min(1.75,rt+(sg.dr||0)));
      const segPt=Math.max(0.65,Math.min(1.45,pt+(sg.dp||0)));
      const pHz=Math.abs(segPt-1)<0.03?"+0Hz":Math.round((segPt-1)*28)+"Hz";
      const body=JSON.stringify({text:sg.t,voice:vUse,rate:Math.round((segRt-1)*100)+"%",pitch:pHz});
      let r=await fetch(url,{method:"POST",headers:HD,body,signal:sig});
      if(!r.ok&&r.status!==429&&r.status!==403)r=await fetch(url,{method:"POST",headers:HD,body,signal:sig});
      if(!r.ok)throw new Error(r.status===429?"Batas antrean server tercapai, tunggu sebentar.":r.status===403?"Akses ditolak server (cek update api/index.py).":"Server Edge-TTS kode "+r.status);
      bs[i]=await ctx.decodeAudioData(await(await r.blob()).arrayBuffer());
      done++;if(onS)onS("Render Edge HD "+(res.isDialog?"(Dialog) ":"")+done+"/"+segs.length+"...",Math.round(15+(done/segs.length)*50));
    }
  }
  await Promise.all(Array.from({length:Math.min(conc,segs.length)},worker));
  return joinB(ctx,bs,gaps);
}
async function callGemOne(txt,vId,res,key,cu,ctx,sig){
  if(!key){
    const r=await fetch(baseUrl(cu)+"/gemini",{method:"POST",headers:HD,body:JSON.stringify({text:txt,voice:vId,style:res.type.style,lang:res.langName}),signal:sig});
    if(!r.ok)throw new Error("Set GEMINI_API_KEY di Vercel atau isi API Key di Pengaturan.");
    return await ctx.decodeAudioData(await(await r.blob()).arrayBuffer());
  }
  const p="Speak in "+res.langName+" with a "+res.type.style+" tone: "+txt;
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key="+encodeURIComponent(key),{
    method:"POST",headers:{"Content-Type":"application/json"},signal:sig,
    body:JSON.stringify({contents:[{parts:[{text:p}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:vId}}}}})
  });
  const d=await r.json();if(!r.ok)throw new Error((d.error&&d.error.message)||"Gagal Gemini TTS.");
  return pcm24(ctx,d.candidates[0].content.parts[0].inlineData.data);
}
async function genGemini(res,vid,key,cu,ctx,onS,sig){
  if(!res.isDialog)return trimSil(ctx,await callGemOne(res.text,vid||"Kore",res,key,cu,ctx,sig));
  const bs=[],gaps=[];
  for(let i=0;i<res.segs.length;i++){
    if(sig&&sig.aborted)throw new DOMException("Dibatalkan","AbortError");
    const sg=res.segs[i];if(onS)onS("Render Gemini Dialog "+(i+1)+"/"+res.segs.length+"...",Math.round(15+((i+1)/res.segs.length)*50));
    bs.push(await callGemOne(sg.t,resVoice("gemini",res.lang,vid||"Kore",sg),res,key,cu,ctx,sig));
    gaps.push(sg.gap||220);
  }
  return joinB(ctx,bs,gaps);
}
async function genPiper(res,vid,ctx){
  const m=await import("https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/+esm");
  return trimSil(ctx,await ctx.decodeAudioData(await(await m.predict({text:res.text,voiceId:vid||"en_US-hfc_female-medium"})).arrayBuffer()));
}
async function genKokoro(res,vid,ctx,gpuOn){
  const want=gpuOn&&navigator.gpu?"webgpu":"wasm";
  if(!koko||kDev!==want){
    const m=await import("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm");
    try{koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:want==="webgpu"?"fp32":"q8",device:want});kDev=want;}
    catch(e){koko=await m.KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm"});kDev="wasm";}
  }
  const o=await koko.generate(res.text,{voice:vid||"af_heart"});
  const b=ctx.createBuffer(1,o.audio.length,o.sampling_rate||24000);b.copyToChannel(o.audio,0);return trimSil(ctx,b);
}
W.GVS.eng={VOICES,checkServer,setBrowserVoices:v=>bV=v,getBrowserVoices:()=>bV,stopBrowser,playBrowser,genEdge,genGemini,genPiper,genKokoro};
})(window);

/* === 5: Studio Silk Mastering v3.1 (Zero-Extra-RAM K-Weighted LUFS & Lookahead Limiter) === */
(function(W){"use strict";
let ctx=null,bgmBuf=null;
function getCtx(){if(!ctx)ctx=new(W.AudioContext||W.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();return ctx;}
async function loadBGM(f){bgmBuf=await getCtx().decodeAudioData((await f.arrayBuffer()).slice(0));return bgmBuf;}
const EQP={
  bola:{hp:80,wF:175,wG:1.1,pF:2950,pG:1.9,aG:0.7,th:-14,rt:2.4,lu:-14},
  coach:{hp:70,wF:155,wG:2.0,pF:2500,pG:1.6,aG:0.3,th:-15,rt:2.2,lu:-14},
  trailer:{hp:55,wF:125,wG:3.0,pF:2300,pG:1.1,aG:-0.8,th:-14,rt:2.2,lu:-14},
  singer:{hp:80,wF:180,wG:1.2,pF:2850,pG:1.6,aG:1.4,th:-15,rt:2.1,lu:-14},
  gamer:{hp:82,wF:180,wG:1.1,pF:3000,pG:1.8,aG:0.8,th:-15,rt:2.3,lu:-14},
  drama:{hp:65,wF:190,wG:1.8,pF:2450,pG:0.9,aG:0.2,th:-13,rt:1.8,lu:-16},
  mc:{hp:75,wF:170,wG:1.4,pF:2750,pG:1.6,aG:0.7,th:-15,rt:2.2,lu:-14},
  creator:{hp:78,wF:175,wG:1.3,pF:2850,pG:1.7,aG:0.8,th:-15,rt:2.2,lu:-14},
  tutorial:{hp:72,wF:175,wG:1.1,pF:2650,pG:1.3,aG:0.5,th:-14,rt:1.9,lu:-16},
  normal:{hp:68,wF:170,wG:1.2,pF:2650,pG:1.2,aG:0.3,th:-14,rt:1.9,lu:-14}
};
function fastVAD(buf,doGate){
  const sr=buf.sampleRate,len=buf.length,ch=buf.numberOfChannels;
  const win=Math.floor(sr*0.025),fr=Math.ceil(len/win),rms=new Float32Array(fr),s0=buf.getChannelData(0);
  for(let f=0;f<fr;f++){
    let sm=0,cnt=0,s=f*win,e=Math.min(len,s+win);
    for(let i=s;i<e;i+=4){sm+=s0[i]*s0[i];cnt++;}
    rms[f]=Math.sqrt(sm/(cnt||1));
  }
  const srt=Array.from(rms).sort((a,b)=>a-b);
  const thr=Math.max(0.009,(srt[Math.floor(srt.length*0.18)]||0.002)*1.85);
  const vad=new Float32Array(fr);for(let f=0;f<fr;f++)vad[f]=rms[f]>thr?1:0;
  if(!doGate)return{buffer:buf,vad,win};
  const out=getCtx().createBuffer(ch,len,sr);
  for(let c=0;c<ch;c++){
    const inp=buf.getChannelData(c),dst=out.getChannelData(c);let g=1;
    for(let i=0;i<len;i++){
      let v=inp[i];
      if(i>0&&Math.abs(v-inp[i-1])>0.55)v=(inp[i-1]+(inp[i+1]||v))*0.5;
      const tgt=vad[Math.floor(i/win)]?1:0.14;
      g+=(tgt-g)*(tgt>g?0.025:0.0025);dst[i]=v*g;
    }
  }
  return{buffer:out,vad,win};
}
function mkKw(sr){
  const A=Math.pow(10,4/40),w1=2*Math.PI*1681.974/sr,c1=Math.cos(w1),al1=Math.sin(w1)/(2*0.707175),sqA=Math.sqrt(A);
  const d1=(A+1)-(A-1)*c1+2*sqA*al1;
  const s1={b0:A*((A+1)+(A-1)*c1+2*sqA*al1)/d1,b1:-2*A*((A-1)+(A+1)*c1)/d1,b2:A*((A+1)+(A-1)*c1-2*sqA*al1)/d1,a1:2*((A-1)-(A+1)*c1)/d1,a2:((A+1)-(A-1)*c1-2*sqA*al1)/d1,z1:0,z2:0};
  const w2=2*Math.PI*38.135/sr,c2=Math.cos(w2),al2=Math.sin(w2)/(2*0.500327),d2=1+al2;
  const s2={b0:(1+c2)/(2*d2),b1:-(1+c2)/d2,b2:(1+c2)/(2*d2),a1:-2*c2/d2,a2:(1-al2)/d2,z1:0,z2:0};
  return[s1,s2];
}
function bq(x,f){const y=f.b0*x+f.z1;f.z1=f.b1*x-f.a1*y+f.z2;f.z2=f.b2*x-f.a2*y;return y;}
function measureLUFS(buf){
  const sr=buf.sampleRate,len=buf.length,ch=buf.numberOfChannels,hop=Math.max(1,Math.floor(sr*0.1));
  const c0=buf.getChannelData(0),c1=ch>1?buf.getChannelData(1):null;
  const f0=mkKw(sr),f1=c1?mkKw(sr):null,hops=[];
  let acc=0,cnt=0,totE=0;
  for(let i=0;i<len;i++){
    const k0=bq(bq(c0[i],f0[0]),f0[1]),k1=c1?bq(bq(c1[i],f1[0]),f1[1]):0;
    const e=k0*k0+k1*k1;acc+=e;totE+=e;cnt++;
    if(cnt>=hop){hops.push(acc/cnt);acc=0;cnt=0;}
  }
  const blks=[];
  for(let i=0;i+4<=hops.length;i++){
    const ms=(hops[i]+hops[i+1]+hops[i+2]+hops[i+3])/4,lu=-0.691+10*Math.log10(ms+1e-12);
    if(lu>-70)blks.push({ms,lu});
  }
  if(!blks.length)return -0.691+10*Math.log10((totE/(len||1))+1e-12);
  const avg1=blks.reduce((a,b)=>a+b.ms,0)/blks.length,rel=-0.691+10*Math.log10(avg1+1e-12)-10;
  const gt=blks.filter(b=>b.lu>=rel),ls=gt.length?gt:blks;
  return -0.691+10*Math.log10((ls.reduce((a,b)=>a+b.ms,0)/ls.length)+1e-12);
}
function applyMaster(buf,curLufs,target){
  if(!isFinite(curLufs)||curLufs<-60)return buf;
  const sr=buf.sampleRate,len=buf.length,diff=Math.max(-10,Math.min(12,target-curLufs)),gain=Math.pow(10,diff/20),ceil=0.891;
  const c0=buf.getChannelData(0),c1=buf.numberOfChannels>1?buf.getChannelData(1):null;
  const bs=Math.max(1,Math.floor(sr*0.002)),nB=Math.ceil(len/bs),bPk=new Float32Array(nB);
  for(let b=0;b<nB;b++){
    let pk=0,s=b*bs,e=Math.min(len,s+bs);
    for(let i=s;i<e;i++){const a=Math.max(Math.abs(c0[i]),c1?Math.abs(c1[i]):0)*gain;if(a>pk)pk=a;}
    bPk[b]=pk;
  }
  const soft=v=>{const a=Math.abs(v);return a<=0.86?v:Math.sign(v)*(0.86+0.031*Math.tanh((a-0.86)/0.031));};
  let env=1;
  for(let i=0;i<len;i++){
    const b=(i/bs)|0;
    const ahead=Math.max(bPk[b],bPk[b+1]||0,bPk[b+2]||0,bPk[b+3]||0);
    const tgt=ahead>ceil?(ceil/ahead):1;
    env+=(tgt-env)*(tgt<env?0.016:0.0005);
    const a0=c0[i]*gain,a1=c1?c1[i]*gain:a0,curPk=Math.max(Math.abs(a0),Math.abs(a1));
    if(curPk*env>ceil)env=ceil/curPk;
    c0[i]=soft(a0*env);if(c1)c1[i]=soft(a1*env);
  }
  return buf;
}
async function renderDSP(rawBuf,opt){
  const inSr=rawBuf.sampleRate,outSr=44100,outLen=Math.max(1,Math.ceil(rawBuf.duration*outSr));
  const isMic=opt.source==="mic",needVad=(isMic&&opt.game)||(bgmBuf&&opt.bgmVol>0);
  const prep=needVad?fastVAD(rawBuf,isMic&&opt.game):{buffer:rawBuf,vad:null,win:1};
  const off=new OfflineAudioContext(2,outLen,outSr),src=off.createBufferSource();src.buffer=prep.buffer;
  let node=src;
  const pwr=Math.max(0.85,Math.min(1.3,opt.power||1.03)),vib=Math.max(0,Math.min(1,opt.vibra||0.22));
  const eq=EQP[opt.profile]||EQP.normal;
  if(opt.game||opt.noBot){
    const hp=off.createBiquadFilter();hp.type="highpass";hp.frequency.value=eq.hp;hp.Q.value=0.7;
    const wm=off.createBiquadFilter();wm.type="lowshelf";wm.frequency.value=eq.wF;wm.gain.value=eq.wG+(pwr-1)*1.6;
    const pr=off.createBiquadFilter();pr.type="peaking";pr.frequency.value=eq.pF;pr.Q.value=0.85;pr.gain.value=eq.pG+(pwr-1)*1.8;
    const ds=off.createBiquadFilter();ds.type="peaking";ds.frequency.value=6600;ds.Q.value=2.4;ds.gain.value=-2.4;
    const lp=off.createBiquadFilter();lp.type="lowpass";lp.frequency.value=15500;lp.Q.value=0.6;
    const cp=off.createDynamicsCompressor();cp.threshold.value=eq.th;cp.knee.value=26;cp.ratio.value=eq.rt;cp.attack.value=0.014;cp.release.value=0.18;
    node.connect(hp).connect(wm).connect(pr).connect(ds).connect(lp).connect(cp);node=cp;
  }
  const master=off.createGain();master.gain.value=1;
  if(opt.noBot&&vib>0.05&&opt.tune==="off"){
    const dry=off.createGain();dry.gain.value=1;const mrg=off.createChannelMerger(2);
    const dL=off.createDelay();dL.delayTime.value=0.011;const dR=off.createDelay();dR.delayTime.value=0.017;
    const rLp=off.createBiquadFilter();rLp.type="lowpass";rLp.frequency.value=2900;
    const wet=off.createGain();wet.gain.value=0.03*vib;
    node.connect(dry).connect(master);node.connect(dL);dL.connect(mrg,0,0);node.connect(dR);dR.connect(mrg,0,1);
    mrg.connect(rLp).connect(wet).connect(master);
  }else if(opt.tune&&opt.tune!=="off"){
    if(opt.tune==="soft"){
      const dry=off.createGain();dry.gain.value=0.88;const d=off.createDelay();d.delayTime.value=0.011;
      const pk=off.createBiquadFilter();pk.type="peaking";pk.frequency.value=1850;pk.Q.value=1.8;pk.gain.value=2.6;
      const w=off.createGain();w.gain.value=0.2;
      node.connect(dry).connect(master);node.connect(d).connect(pk).connect(w).connect(master);
    }else if(opt.tune==="studio"){
      const d1=off.createDelay();d1.delayTime.value=0.015;const d2=off.createDelay();d2.delayTime.value=0.025;
      const w1=off.createGain();w1.gain.value=0.2;const w2=off.createGain();w2.gain.value=0.16;
      node.connect(master);node.connect(d1).connect(w1).connect(master);node.connect(d2).connect(w2).connect(master);
    }else if(opt.tune==="robot"){
      const bp=off.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1200;bp.Q.value=0.75;
      const d=off.createDelay();d.delayTime.value=0.00764;const fb=off.createGain();fb.gain.value=0.68;
      const dry=off.createGain();dry.gain.value=0.5;const wet=off.createGain();wet.gain.value=0.75;
      n
