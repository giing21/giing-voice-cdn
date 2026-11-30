/* MULAI: v6-ui.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};

/* Encoder MP3 192 kbps + Lazy-Load lame.min.js */
const LAME="https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js";
let lameP=null;
function loadLame(){
  if(W.lamejs)return Promise.resolve(true);
  if(lameP)return lameP;
  lameP=new Promise(res=>{
    const sc=document.createElement("script");sc.src=LAME;
    sc.onload=()=>res(!!W.lamejs);sc.onerror=()=>res(false);
    document.head.appendChild(sc);
  });
  return lameP;
}
function f2i(f){const o=new Int16Array(f.length);for(let i=0;i<f.length;i++){const s=Math.max(-1,Math.min(1,f[i]));o[i]=s<0?s*32768:s*32767;}return o;}
function u8(d){return new Uint8Array(d.buffer,d.byteOffset,d.byteLength);}
function makeWav(L,R,ch,sr){
  const n=L.length,ba=ch*2,ab=new ArrayBuffer(44+n*ba),v=new DataView(ab),ws=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
  ws(0,"RIFF");v.setUint32(4,36+n*ba,true);ws(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*ba,true);v.setUint16(32,ba,true);v.setUint16(34,16,true);ws(36,"data");v.setUint32(40,n*ba,true);
  let p=44;for(let i=0;i<n;i++){v.setInt16(p,L[i],true);p+=2;if(ch>1){v.setInt16(p,R[i],true);p+=2;}}
  return{blob:new Blob([ab],{type:"audio/wav"}),ext:"wav"};
}
function encAsync(L,R,ch,sr,br,onP){
  return new Promise(res=>{
    if(!W.lamejs)return res(makeWav(L,R,ch,sr));
    let enc=null;const out=[],k=1152;let i=0;
    try{enc=new W.lamejs.Mp3Encoder(ch,sr,br);}catch(e){return res(makeWav(L,R,ch,sr));}
    function step(){
      try{
        const lim=Math.min(L.length,i+k*32);
        for(;i<lim;i+=k){const d=ch>1?enc.encodeBuffer(L.subarray(i,i+k),R.subarray(i,i+k)):enc.encodeBuffer(L.subarray(i,i+k));if(d.length)out.push(u8(d));}
        if(onP)onP(Math.round((i/L.length)*100));
        if(i<L.length)requestAnimationFrame(step);
        else{const e=enc.flush();if(e.length)out.push(u8(e));res(out.length?{blob:new Blob(out,{type:"audio/mpeg"}),ext:"mp3"}:makeWav(L,R,ch,sr));}
      }catch(err){res(makeWav(L,R,ch,sr));}
    }
    requestAnimationFrame(step);
  });
}
function encWorker(L,R,ch,sr,br,onP){
  return new Promise((res,rej)=>{
    const code='importScripts("'+LAME+'");onmessage=function(e){try{var d=e.data,enc=new lamejs.Mp3Encoder(d.ch,d.sr,d.br),out=[],k=1152,L=d.L,R=d.R,n=L.length,ls=0;for(var i=0;i<n;i+=k){var b=d.ch>1?enc.encodeBuffer(L.subarray(i,i+k),R.subarray(i,i+k)):enc.encodeBuffer(L.subarray(i,i+k));if(b.length)out.push(new Uint8Array(b.buffer,b.byteOffset,b.byteLength));var p=Math.round(i/n*100);if(p-ls>=8){ls=p;postMessage({p:p});}}var f=enc.flush();if(f.length)out.push(new Uint8Array(f.buffer,f.byteOffset,f.byteLength));postMessage({done:true,out:out});}catch(err){postMessage({err:String(err)});}};';
    let w=null;
    try{
      const bu=URL.createObjectURL(new Blob([code],{type:"application/javascript"}));w=new Worker(bu);URL.revokeObjectURL(bu);
      w.onmessage=ev=>{if(ev.data.err){w.terminate();rej(ev.data.err);}else if(ev.data.done){w.terminate();res({blob:new Blob(ev.data.out,{type:"audio/mpeg"}),ext:"mp3"});}else if(onP)onP(ev.data.p);};
      w.onerror=err=>{if(w)w.terminate();rej(err);};
      const LC=new Int16Array(L),RC=R?new Int16Array(R):null;
      w.postMessage({L:LC,R:RC,ch,sr,br},RC?[LC.buffer,RC.buffer]:[LC.buffer]);
    }catch(err){if(w)w.terminate();rej(err);}
  });
}
async function encode(buf,cpuOn,onP){
  const ch=Math.min(2,buf.numberOfChannels),sr=buf.sampleRate,br=sr>=32000?192:128;
  const L=f2i(buf.getChannelData(0)),R=ch>1?f2i(buf.getChannelData(1)):null;
  if(cpuOn&&W.Worker&&W.Blob){try{const r=await encWorker(L,R,ch,sr,br,onP);if(r.blob.size>400)return r;}catch(e){}}
  await loadLame();
  return await encAsync(L,R,ch,sr,br,onP);
}
W.GVS.mp3={encode};

/* Smooth VSync FPS UI, Bar Cepat Dialog, Tombol Bersihkan, Tes & Hapus BGM */
let raf=0,targetFps=60,curP=0,tgtP=0,uBusy=false,gpuOn=true,tTimer=null,fCnt=0,fLast=0,lastDraw=0,ph=0,hasGpu=false;
try{const tc=document.createElement("canvas");hasGpu=!!(navigator.gpu||tc.getContext("webgl2")||tc.getContext("webgl"));}catch(e){}
function toast(msg){
  let el=document.getElementById("gv-toast");if(!el){el=document.createElement("div");el.id="gv-toast";el.className="gv-toast";document.body.appendChild(el);}
  el.textContent=msg;el.classList.add("show");clearTimeout(tTimer);tTimer=setTimeout(()=>el.classList.remove("show"),2200);
}
function drawWave(active){
  const cv=document.getElementById("gv-cv");if(!cv)return;const c2=cv.getContext("2d");if(!c2)return;
  const w=cv.width,h=cv.height;c2.clearRect(0,0,w,h);const amp=active?8.0:1.6;
  c2.beginPath();c2.lineWidth=2;c2.strokeStyle=active?"#38bdf8":"#34d399";
  for(let x=0;x<=w;x+=5){const y=(h/2)+Math.sin(x*0.06+ph)*amp*Math.sin((x/w)*Math.PI);x===0?c2.moveTo(x,y):c2.lineTo(x,y);}
  c2.stroke();
}
// Fix #5: Sinkron penuh ke VSync layar di mode 60/120 FPS (hanya membatasi di Hemat 30 FPS)
function wakeLoop(){
  if(raf)return;fLast=performance.now();fCnt=0;lastDraw=0;
  const pf=document.getElementById("gv-pf"),ft=document.getElementById("gv-fps-txt");
  function step(now){
    const minDt=targetFps<=30?28:0;
    if(!minDt||now-lastDraw>=minDt){
      lastDraw=now;fCnt++;
      if(now-fLast>=500){
        const rawFps=Math.round((fCnt*1000)/(now-fLast)),fps=targetFps===60?Math.min(60,rawFps):rawFps;
        fCnt=0;fLast=now;if(ft)ft.textContent=fps+" FPS"+(gpuOn&&hasGpu?" · GPU":" · CPU");
      }
      curP+=(tgtP-curP)*0.22;if(Math.abs(tgtP-curP)<0.2)curP=tgtP;
      if(pf)pf.style.transform="scaleX("+(curP/100).toFixed(4)+")";
      ph+=uBusy?0.24:0.08;drawWave(uBusy);
    }
    if(!uBusy&&Math.abs(tgtP-curP)<0.2){raf=0;drawWave(false);if(ft)ft.textContent="Standby ("+targetFps+"Hz"+(gpuOn&&hasGpu?" · GPU":"")+")";return;}
    raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}
function mountUI(){
  const $=id=>document.getElementById(id),AI=W.GVS.ai;
  if(!$("gv-u6-css")){
    const st=document.createElement("style");st.id="gv-u6-css";
    st.textContent="#gv-app{padding-bottom:96px}.gv-tbar{display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:6px}.gv-tgrp{display:flex;gap:4px;flex-wrap:wrap;align-items:center}.gv-tbtn{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:6px;padding:3px 7px;font-size:10px;font-weight:700;cursor:pointer}.gv-tbtn:active{transform:scale(.95)}.gv-cnt{font-size:10px;color:#64748b;font-weight:700}.gv-vrow{display:flex;gap:5px;align-items:stretch}.gv-vrow select{flex:1;min-width:0}.gv-tst{background:#0284c7;color:#fff;border:none;border-radius:8px;padding:0 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}.gv-tst:disabled{opacity:.45}.gv-sh{background:#0284c7!important;border:none;cursor:pointer;margin-left:6px}";
    document.head.appendChild(st);
  }
  const ta=$("gv-txt");
  if(ta&&!$("gv-tbar")){
    const tb=document.createElement("div");tb.id="gv-tbar";tb.className="gv-tbar";
    tb.innerHTML='<div class="gv-tgrp"><button type="button" class="gv-tbtn" data-ins="[Host]: ">+Host</button><button type="button" class="gv-tbtn" data-ins="[Tamu]: ">+Tamu</button><button type="button" class="gv-tbtn" data-ins="[Narator]: ">+Narator</button><button type="button" class="gv-tbtn" data-ins=" [jeda 500ms] ">+Jeda</button></div><div class="gv-tgrp"><span id="gv-cnt" class="gv-cnt">0 kar · ~0 dtk</span><button type="button" id="gv-clr-txt" class="gv-mbtn">Bersihkan</button></div>';
    ta.parentNode.insertBefore(tb,ta);
  }
  const vc=$("gv-voice");
  if(vc&&!$("gv-tst")){
    const wr=document.createElement("div");wr.className="gv-vrow";
    vc.parentNode.insertBefore(wr,vc);wr.appendChild(vc);
    const bt=document.createElement("button");bt.type="button";bt.id="gv-tst";bt.className="gv-tst";bt.textContent="Tes";
    wr.appendChild(bt);
  }
  const uB=$("gv-up-b");
  if(uB&&!$("gv-bgm-clr")){
    const lb=uB.previousElementSibling;
    if(lb){
      const bc=document.createElement("button");bc.type="button";bc.id="gv-bgm-clr";bc.className="gv-mbtn";
      bc.textContent="Hapus BGM";bc.style.display="none";lb.appendChild(bc);
    }
  }
  const aiBar=document.querySelector("#gv-app .gv-ai");
  if(aiBar&&!$("gv-prv-box")){
    const dt=document.createElement("details");dt.id="gv-prv-box";dt.className="gv-prv";
    dt.innerHTML='<summary>Pratinjau AI Copilot &amp; Edit Teks <span id="gv-prv-tag">(Otomatis)</span></summary>'+
      '<textarea id="gv-prev" class="gv-pta" placeholder="Hasil koreksi AI Copilot tampil di sini. Edit manual otomatis disimpan ke memori AI..."></textarea>'+
      '<div class="gv-phint">Gunakan tombol <b>+Host / +Tamu / +Jeda</b> di atas untuk dialog 2–4 suara &amp; jeda cepat.</div>';
    aiBar.parentNode.insertBefore(dt,aiBar.nextSibling);
  }
  const lg=$("gv-lang");
  if(lg&&AI&&AI.LMAP){lg.innerHTML="";Object.keys(AI.LMAP).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=AI.LMAP[k];lg.appendChild(o);});const oa=document.createElement("option");oa.value="all";oa.textContent="Semua Bahasa";lg.appendChild(oa);}
  const box=document.querySelector("#gv-app .gv-box");
  if(box&&!$("gv-style")){
    const r1=document.createElement("div");r1.className="gv-g3";r1.style.marginTop="8px";
    let sOpt="";Object.keys(AI.STYLES).forEach(k=>{sOpt+='<option value="'+k+'">'+AI.STYLES[k].n+'</option>';});
    r1.innerHTML='<div class="gv-f"><label for="gv-style">Gaya Karakter / Tokoh</label><select id="gv-style" class="gv-sl">'+sOpt+'</select></div>'+
      '<div class="gv-f"><label>Power Vokal <span id="gv-pw-v">103%</span></label><input type="range" id="gv-pw" class="gv-rg" min="0.85" max="1.35" step="0.05" value="1.03"></div>'+
      '<div class="gv-f"><label>Vibra / Ruang <span id="gv-vb-v">22%</span></label><input type="range" id="gv-vb" class="gv-rg" min="0" max="1" step="0.05" value="0.22"></div>';
    box.appendChild(r1);
    const r2=document.createElement("div");r2.className="gv-g3";r2.style.marginBottom="6px";
    r2.innerHTML='<div class="gv-f"><div class="gv-mhd"><span>Memori Sesi</span><button type="button" id="gv-mclr" class="gv-mbtn">Reset</button></div><select id="gv-hist" class="gv-sl"><option value="">Riwayat (0)</option></select></div>'+
      '<div class="gv-f"><label for="gv-fps">Smooth Render FPS</label><select id="gv-fps" class="gv-sl"><option value="120">Auto Smooth (60-120 FPS)</option><option value="60" selected>Stabil 60 FPS</option><option value="30">Hemat 30 FPS</option></select></div>'+
      '<div class="gv-f"><label>Akselerasi Hardware</label><div class="gv-chks" style="margin-top:4px"><label><input type="checkbox" id="gv-cpu" checked> CPU ('+(navigator.hardwareConcurrency||4)+' Core)</label><label><input type="checkbox" id="gv-gpu" checked> GPU</label></div></div>';
    box.appendChild(r2);
  }
  const pr=document.querySelector("#gv-app .gv-pr");
  if(pr&&!$("gv-cv")){const fw=document.createElement("div");fw.className="gv-fpsw";fw.innerHTML='<canvas id="gv-cv" class="gv-cv" width="260" height="22"></canvas><span id="gv-fps-txt">Standby (60Hz)</span>';pr.parentNode.insertBefore(fw,pr);}
  drawWave(false);
}
function setLoad(p,b){tgtP=Math.max(0,Math.min(100,p));uBusy=!!b;wakeLoop();}
function setPerf(fps,useGpu){
  targetFps=Number(fps)||60;gpuOn=!!useGpu;
  const cv=document.getElementById("gv-cv"),pf=document.getElementById("gv-pf"),ft=document.getElementById("gv-fps-txt");
  if(cv)cv.style.willChange=gpuOn&&hasGpu?"transform":"auto";if(pf)pf.style.willChange=gpuOn&&hasGpu?"transform":"auto";
  if(ft&&!raf)ft.textContent="Standby ("+targetFps+"Hz"+(gpuOn&&hasGpu?" · GPU":"")+")";
}
W.GVS.ui={mount:mountUI,toast,setLoad,setPerf};
W.GVS._ok.ui=1;
})(window);
/* SELESAI: v6-ui.js */
