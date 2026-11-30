/* === 7: UI Smooth FPS, GPU Compositor & Kotak Pratinjau AI === */
(function(W){"use strict";
W.GVS=W.GVS||{};
let raf=0,targetFps=60,curP=0,tgtP=0,busy=false,gpuOn=true,tTimer=null;
let fCnt=0,fLast=0,lastDraw=0,ph=0,hasGpu=false;
try{const tc=document.createElement("canvas");hasGpu=!!(navigator.gpu||tc.getContext("webgl2")||tc.getContext("webgl"));}catch(e){}
function toast(msg){
  let el=document.getElementById("gv-toast");
  if(!el){el=document.createElement("div");el.id="gv-toast";el.className="gv-toast";document.body.appendChild(el);}
  el.textContent=msg;el.classList.add("show");
  clearTimeout(tTimer);tTimer=setTimeout(()=>el.classList.remove("show"),2200);
}
function drawWave(active){
  const cv=document.getElementById("gv-cv");if(!cv)return;
  const c2=cv.getContext("2d");if(!c2)return;
  const w=cv.width,h=cv.height;c2.clearRect(0,0,w,h);
  const amp=active?8.0:1.6;
  c2.beginPath();c2.lineWidth=2;c2.strokeStyle=active?"#38bdf8":"#34d399";
  for(let x=0;x<=w;x+=5){
    const y=(h/2)+Math.sin(x*0.06+ph)*amp*Math.sin((x/w)*Math.PI);
    x===0?c2.moveTo(x,y):c2.lineTo(x,y);
  }
  c2.stroke();
}
function wakeLoop(){
  if(raf)return;
  fLast=performance.now();fCnt=0;lastDraw=0;
  const pf=document.getElementById("gv-pf"),ft=document.getElementById("gv-fps-txt");
  function step(now){
    const minDt=targetFps>=120?0:(1000/targetFps)-1.5;
    if(now-lastDraw>=minDt){
      lastDraw=now;fCnt++;
      if(now-fLast>=500){
        const fps=Math.round((fCnt*1000)/(now-fLast));fCnt=0;fLast=now;
        if(ft)ft.textContent=fps+" FPS"+(gpuOn&&hasGpu?" · GPU":" · CPU");
      }
      curP+=(tgtP-curP)*0.22;if(Math.abs(tgtP-curP)<0.2)curP=tgtP;
      if(pf)pf.style.transform="scaleX("+(curP/100).toFixed(4)+")";
      ph+=busy?0.24:0.08;drawWave(busy);
    }
    if(!busy&&Math.abs(tgtP-curP)<0.2){
      raf=0;drawWave(false);
      if(ft)ft.textContent="Standby ("+targetFps+"Hz"+(gpuOn&&hasGpu?" · GPU":"")+")";
      return;
    }
    raf=requestAnimationFrame(step);
  }
  raf=requestAnimationFrame(step);
}
function mount(){
  const $=id=>document.getElementById(id),AI=W.GVS.ai;
  const aiBar=document.querySelector("#gv-app .gv-ai");
  if(aiBar&&!$("gv-prv-box")){
    const dt=document.createElement("details");dt.id="gv-prv-box";dt.className="gv-prv";
    dt.innerHTML='<summary>Pratinjau AI Copilot &amp; Edit Teks <span id="gv-prv-tag">(Otomatis)</span></summary>'+
      '<textarea id="gv-prev" class="gv-pta" placeholder="Hasil koreksi AI Copilot tampil di sini. Edit manual otomatis disimpan ke memori AI..."></textarea>'+
      '<div class="gv-phint">Dialog Multi-Suara: tulis <b>[Host]: Halo!</b> lalu baris baru <b>[Tamu]: Hai!</b> · Copilot otomatis membenahi kata kurang huruf (hrus, mlas, kureng, btuh).</div>';
    aiBar.parentNode.insertBefore(dt,aiBar.nextSibling);
  }
  const lg=$("gv-lang");
  if(lg&&AI&&AI.LMAP){
    lg.innerHTML="";
    Object.keys(AI.LMAP).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=AI.LMAP[k];lg.appendChild(o);});
    const oa=document.createElement("option");oa.value="all";oa.textContent="Semua Bahasa";lg.appendChild(oa);
  }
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
  if(pr&&!$("gv-cv")){
    const fw=document.createElement("div");fw.className="gv-fpsw";
    fw.innerHTML='<canvas id="gv-cv" class="gv-cv" width="260" height="22"></canvas><span id="gv-fps-txt">Standby (60Hz)</span>';
    pr.parentNode.insertBefore(fw,pr);
  }
  drawWave(false);
}
function setLoad(p,isBusy){tgtP=Math.max(0,Math.min(100,p));busy=!!isBusy;wakeLoop();}
function setPerf(fps,useGpu){
  targetFps=Number(fps)||60;gpuOn=!!useGpu;
  const cv=document.getElementById("gv-cv"),pf=document.getElementById("gv-pf"),ft=document.getElementById("gv-fps-txt");
  if(cv)cv.style.willChange=gpuOn&&hasGpu?"transform":"auto";
  if(pf)pf.style.willChange=gpuOn&&hasGpu?"transform":"auto";
  if(ft&&!raf)ft.textContent="Standby ("+targetFps+"Hz"+(gpuOn&&hasGpu?" · GPU":"")+")";
}
W.GVS.ui={mount,toast,setLoad,setPerf};
})(window);

/* === 8: Koordinator Utama, Anti-Silent-Fail & Auto-Save Copilot === */
(function(W){"use strict";
function init(){
  const $=id=>document.getElementById(id),st=$("gv-st"),bg=$("gv-badge");
  if(!st)return;
  const g=W.GVS||{},miss=[];
  if(!g.lex)miss.push("gvs-lex.js");
  if(!g.ai)miss.push("gvs-ai.js");
  if(!g.eng||!g.dsp||!g.mp3)miss.push("gvs-audio.js");
  if(!g.ui)miss.push("gvs-app.js");
  if(miss.length){
    if(bg)bg.textContent="Modul Belum Lengkap";
    st.textContent="Gagal memuat file CDN: "+miss.join(", ")+". Pastikan file ada di GitHub tanpa tag <script>.";
    return;
  }
  const {ai:AI,eng:ENG,dsp:DSP,mp3:MP3,ui:UI}=g,MEM=AI.mem,KB=AI.kb,VDB=g.vdb;
  UI.mount();

  let outEl=$("gv-out");
  if(!outEl){outEl=document.createElement("div");outEl.id="gv-out";outEl.className="gv-out";st.parentNode.insertBefore(outEl,st.nextSibling);}
  const acts=document.querySelector("#gv-app .gv-acts");
  if(acts&&!$("gv-dl-btn")){
    const db=document.createElement("button");db.type="button";db.id="gv-dl-btn";
    db.className="gv-b gv-b3";db.textContent="Download MP3 HD";acts.appendChild(db);
  }

  const e={t:$("gv-txt"),bg,iL:$("gv-i-lang"),iT:$("gv-i-type"),iF:$("gv-i-fix"),iM:$("gv-i-ms"),
    prv:$("gv-prev"),ptg:$("gv-prv-tag"),eng:$("gv-eng"),lg:$("gv-lang"),vc:$("gv-voice"),gk:$("gv-gkey"),eu:$("gv-eurl"),
    rt:$("gv-rt"),rtV:$("gv-rt-v"),pt:$("gv-pt"),ptV:$("gv-pt-v"),tn:$("gv-tune"),
    sy:$("gv-style"),pw:$("gv-pw"),pwV:$("gv-pw-v"),vb:$("gv-vb"),vbV:$("gv-vb-v"),
    hs:$("gv-hist"),mc:$("gv-mclr"),fp:$("gv-fps"),cpu:$("gv-cpu"),gpu:$("gv-gpu"),
    au:$("gv-auto"),gm:$("gv-game"),nb:$("gv-nobot"),uV:$("gv-up-v"),uB:$("gv-up-b"),
    bv:$("gv-bv"),bvV:$("gv-bv-v"),pl:$("gv-play"),sp:$("gv-stop"),rc:$("gv-rec"),rr:$("gv-rerender"),
    dl:$("gv-dl-btn"),out:outEl};
  const edOpt=e.eng.querySelector('option[value="edge"]');
  if(edOpt){edOpt.textContent="Microsoft Edge-TTS HD (Utama)";e.eng.insertBefore(edOpt,e.eng.firstChild);}
  e.pl.textContent="Buat Suara HD & MP3";
  let lastBuf=null,lastSrc="tts",lastRes=null,lastUrl=null,lastExt="mp3",aiT=null,vT=null,mR=null,mS=null,mC=[],isBusy=false,aCtrl=null,prevEd=false,autoDl=false,txtDirty=true,dspDirty=false;

  function markTxt(){txtDirty=true;dspDirty=true;if(e.dl&&lastUrl)e.dl.textContent="Render & Download MP3 HD";}
  function markDsp(){dspDirty=true;if(e.dl&&lastUrl)e.dl.textContent="Render & Download MP3 HD";}
  function syncLabels(){
    e.rtV.textContent=(+e.rt.value).toFixed(2)+"x";e.ptV.textContent=(+e.pt.value).toFixed(2);
    e.bvV.textContent=Math.round(e.bv.value*100)+"%";
    if(e.pw){e.pwV.textContent=Math.round(e.pw.value*100)+"%";e.vbV.textContent=Math.round(e.vb.value*100)+"%";}
  }
  function renderHist(){
    const h=(MEM.get().h)||[],vc=VDB?VDB.stats().total:Object.keys((KB.get().w)||{}).length;
    e.hs.innerHTML='<option value="">Memori ('+h.length+' · '+vc+' kata)</option>';
    h.forEach((x,i)=>{const o=document.createElement("option");o.value=i;o.textContent="["+x.tp.slice(0,11)+"] "+x.txt.slice(0,22);e.hs.appendChild(o);});
  }
  function fillV(pref){
    const m=e.eng.value,fl=e.lg.value,pv=pref||e.vc.value;e.vc.innerHTML="";
    if(m==="browser"){
      const ls=ENG.getBrowserVoices().filter(v=>fl==="all"||v.lang.toLowerCase().startsWith(fl));
      if(!ls.length){e.vc.innerHTML='<option value="">Otomatis</option>';return;}
      ls.forEach(v=>{const o=document.createElement("option");o.value=v.name;o.textContent=v.name.replace(/Microsoft |Google |Online /gi,"")+" ("+v.lang+")";e.vc.appendChild(o);});
    }else{
      const all=ENG.VOICES[m]||[],ls=all.filter(v=>fl==="all"||v.l==="all"||v.l===fl);
      (ls.length?ls:all).forEach(v=>{const o=document.createElement("option");o.value=v.id;o.textContent=v.n;e.vc.appendChild(o);});
    }
    if(pv&&[...e.vc.options].some(o=>o.value===pv))e.vc.value=pv;
  }
  async function ping(){
    e.bg.textContent="Cek Server...";
    const d=await ENG.checkServer(e.eu.value);
    e.bg.textContent=d&&d.edge?(d.gemini_ready?"Edge + Gemini HD Aktif":"Edge-TTS HD Aktif"):"Siap (Server Standby)";
  }
  function triggerDL(){
    if(!lastUrl)return;
    const a=document.createElement("a");a.href=lastUrl;a.download="giing-voice-hd."+lastExt;
    a.rel="noopener";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),900);
    UI.toast("Mengunduh giing-voice-hd."+lastExt+"...");
  }
  function runAI(upd){
    const raw=e.t.value.trim();
    if(!raw){
      lastRes=null;e.iL.textContent="Indonesia";e.iT.textContent="-";e.iF.textContent="0 koreksi";e.iM.textContent="0 ms";
      if(e.prv&&!prevEd){e.prv.value="";e.ptg.textContent="(Otomatis)";}
      return null;
    }
    const r=AI.analyze(raw,e.au.checked,e.nb.checked,e.sy.value);lastRes=r;
    const cpN=(r.cpFixes&&r.cpFixes.length)||0;
    e.iL.textContent=r.langName;e.iT.textContent=r.type.name;
    e.iF.textContent=r.fixes+" koreksi"+(cpN?" ("+cpN+" Copilot)":"");
    e.iM.textContent=r.ms+" ms";
    if(e.prv&&!prevEd){e.prv.value=r.previewText;e.ptg.textContent=r.isDialog?"(Mode Dialog Multi-Suara)":(cpN?"(Copilot Aktif)":"(Otomatis)");}
    if(upd&&(e.au.checked||e.sy.value!=="auto")){
      e.rt.value=r.rate;e.pt.value=r.pitch;e.pw.value=r.power;e.vb.value=r.vibra;
      if(e.sy.value!=="auto")e.tn.value=r.tune;syncLabels();
      if(e.lg.value!==r.lang&&[...e.lg.options].some(o=>o.value===r.lang)){e.lg.value=r.lang;fillV();}
    }
    return r;
  }
  async function outAudio(rawBuf,lbl,srcType,clearTxt){
    if(aCtrl&&aCtrl.signal.aborted)return;
    lastBuf=rawBuf;lastSrc=srcType||"tts";e.rr.disabled=false;UI.setLoad(68,true);
    const prof=e.sy.value!=="auto"?(AI.STYLES[e.sy.value].pf||"normal"):(lastRes?lastRes.profile:"normal");
    st.textContent=lbl+" -> Studio Silk 44.1kHz HD & MP3 192k...";
    let p=rawBuf;
    try{p=await DSP.renderDSP(rawBuf,{source:lastSrc,game:e.gm.checked,noBot:e.nb.checked,tune:e.tn.value,bgmVol:+e.bv.value||0,power:+e.pw.value||1.03,vibra:+e.vb.value||0.22,profile:prof});}catch(x){}
    const r=await MP3.encode(p,e.cpu.checked,pct=>UI.setLoad(70+pct*0.28,true));
    if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}
    lastUrl=URL.createObjectURL(r.blob);lastExt=r.ext||"mp3";dspDirty=false;if(clearTxt)txtDirty=false;
    const kbSz=Math.max(1,Math.round(r.blob.size/1024));
    e.dl.textContent="Download "+lastExt.toUpperCase()+" HD ("+kbSz+" KB)";
    e.out.innerHTML='<audio controls src="'+lastUrl+'"></audio><div style="margin-top:6px"><a class="gv-dl" href="'+lastUrl+'" download="giing-voice-hd.'+lastExt+'">Simpan '+lastExt.toUpperCase()+' HD 192k ('+kbSz+' KB)</a></div>';
    const au=e.out.querySelector("audio");if(au)au.play().catch(()=>{});
    UI.setLoad(100,false);st.textContent="Selesai! Audio HD 44.1kHz siap diputar & diunduh.";
    if(autoDl){autoDl=false;triggerDL();}
  }

  try{
    e.gk.value=localStorage.getItem("gvs_gk")||"";
    let su=localStorage.getItem("gvs_eu")||"";
    if(/hf\.space|USERNAME-ANDA/i.test(su)){localStorage.removeItem("gvs_eu");su="";}
    e.eu.value=su;
    const mp=MEM.get().p||{};
    e.eng.value=(mp.eng&&mp.eng!=="browser")?mp.eng:"edge";
    if(mp.lg)e.lg.value=mp.lg;if(mp.tn)e.tn.value=mp.tn;
    if(mp.sy)e.sy.value=mp.sy;if(mp.pw)e.pw.value=mp.pw;if(mp.vb!==undefined)e.vb.value=mp.vb;
    if(mp.fp)e.fp.value=mp.fp;if(mp.cpu!==undefined)e.cpu.checked=mp.cpu;if(mp.gpu!==undefined)e.gpu.checked=mp.gpu;
    fillV(mp.vc);
  }catch(x){e.eng.value="edge";fillV();}

  if(VDB)VDB.mountUI(msg=>{prevEd=false;markTxt();runAI(true);renderHist();UI.toast(msg);});

  e.dl.onclick=async()=>{
    if(isBusy)return UI.toast("Sedang merender, tunggu sebentar...");
    if(lastUrl&&!txtDirty&&!dspDirty)return triggerDL();
    if(lastBuf&&!txtDirty&&dspDirty){autoDl=true;isBusy=true;await outAudio(lastBuf,"Render DSP baru",lastSrc,false);isBusy=false;return;}
    if(!e.t.value.trim())return UI.toast("Ketik teks terlebih dahulu!");
    if(e.eng.value==="browser"){e.eng.value="edge";fillV();MEM.setPref({eng:"edge",vc:e.vc.value});}
    autoDl=true;e.pl.click();
  };
  e.mc.addEventListener("click",ev=>{
    ev.preventDefault();ev.stopPropagation();
    MEM.clear();lastRes=null;lastBuf=null;prevEd=false;txtDirty=true;dspDirty=false;e.rr.disabled=true;
    if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}
    e.out.innerHTML="";e.dl.textContent="Download MP3 HD";
    if(e.prv){e.prv.value="";e.ptg.textContent="(Otomatis)";}
    e.eng.value="edge";fillV();e.sy.value="auto";e.tn.value="off";e.rt.value=1;e.pt.value=1;e.pw.value=1.03;e.vb.value=0.22;
    syncLabels();renderHist();runAI(true);
    st.textContent="Memori sesi direset (Memori AI Copilot tetap aman tersimpan).";UI.toast("Memori sesi berhasil direset!");
  });
  if(e.prv)e.prv.oninput=()=>{prevEd=true;markTxt();e.ptg.textContent="(Diedit Manual)";};
  [e.rt,e.pt].forEach(x=>x.oninput=()=>{
    syncLabels();markTxt();const pr={pw:+e.pw.value,vb:+e.vb.value};
    if(lastRes&&e.sy.value==="auto"){pr.rOff=+(+e.rt.value-lastRes.type.rate).toFixed(2);pr.pOff=+(+e.pt.value-lastRes.type.pitch).toFixed(2);}
    MEM.setPref(pr);
  });
  [e.pw,e.vb,e.bv].forEach(x=>x.oninput=()=>{syncLabels();markDsp();MEM.setPref({pw:+e.pw.value,vb:+e.vb.value});});
  e.au.onchange=()=>{markTxt();runAI(true);};
  [e.gm,e.nb].forEach(x=>x.onchange=()=>markDsp());
  e.sy.onchange=()=>{
    const k=e.sy.value;MEM.setPref({sy:k});prevEd=false;markTxt();
    if(k!=="auto"&&AI.STYLES[k]){const s=AI.STYLES[k];e.rt.value=s.rt;e.pt.value=s.pt;e.pw.value=s.pw;e.vb.value=s.vb;e.tn.value=s.tn;syncLabels();UI.toast("Gaya aktif: "+s.n);}
    else runAI(true);
  };
  e.fp.onchange=()=>{UI.setPerf(e.fp.value,e.gpu.checked);MEM.setPref({fp:e.fp.value});UI.toast("Smooth FPS: "+e.fp.options[e.fp.selectedIndex].text);};
  e.cpu.onchange=()=>{MEM.setPref({cpu:e.cpu.checked});UI.toast("CPU Multi-Core: "+(e.cpu.checked?"ON":"OFF"));};
  e.gpu.onchange=()=>{UI.setPerf(e.fp.value,e.gpu.checked);MEM.setPref({gpu:e.gpu.checked});UI.toast("GPU: "+(e.gpu.checked?"ON":"OFF"));};
  e.eng.onchange=()=>{fillV();markTxt();MEM.setPref({eng:e.eng.value,vc:e.vc.value});};
  e.lg.onchange=()=>{fillV();markTxt();MEM.setPref({lg:e.lg.value,vc:e.vc.value});};
  e.vc.onchange=()=>{markTxt();MEM.setPref({vc:e.vc.value});};
  e.tn.onchange=()=>{markDsp();MEM.setPref({tn:e.tn.value});};
  e.gk.onchange=()=>{try{localStorage.setItem("gvs_gk",e.gk.value.trim());}catch(x){}};
  e.eu.onchange=()=>{try{localStorage.setItem("gvs_eu",e.eu.value.trim());}catch(x){}ping();};
  e.hs.onchange=()=>{
    const it=((MEM.get().h)||[])[e.hs.value];if(!it)return;prevEd=false;markTxt();
    e.t.value=it.txt;e.eng.value=it.eng||"edge";e.lg.value=it.lg||e.lg.value;e.sy.value=it.sy||"auto";fillV(it.vc);
    e.rt.value=it.rt;e.pt.value=it.pt;e.pw.value=it.pw;e.vb.value=it.vb;syncLabels();runAI(false);UI.toast("Memori sesi dimuat ulang");
  };
  e.t.oninput=()=>{
    prevEd=false;markTxt();if(isBusy)return;
    clearTimeout(aiT);aiT=setTimeout(()=>runAI(true),180);
    clearTimeout(vT);
    if(VDB)vT=setTimeout(()=>{
      const rv=e.t.value;if(!lastRes||rv.trim().length<8)return;
      const safe=/[\s.!?,;]$/.test(rv)?rv:rv.replace(/\S+$/,"");
      if(safe.trim().length<4)return;
      const lr=VDB.learn(safe,lastRes.previewText,"",lastRes.ctxDomain,lastRes.lang,lastRes.cpFixes);
      if(lr.added>0||lr.cpSaved>0){
        renderHist();
        if(lr.cpSaved>0)UI.toast("Auto-Save: "+lr.cpSaved+" kosakata Copilot disimpan!");
      }
    },1800);
  };
  e.pl.onclick=async()=>{
    if(isBusy)return;
    let r=runAI(false);if(!r){autoDl=false;return UI.toast("Ketik teks terlebih dahulu!");}
    const autoPrv=r.previewText,edPrv=(prevEd&&e.prv&&e.prv.value.trim())?e.prv.value.trim():"";
    if(edPrv)r=AI.fromEdited(edPrv,r);
    const m=e.eng.value,rt=+e.rt.value||1,pt=+e.pt.value||1;
    KB.learn(e.t.value.trim(),r.ctxDomain);
    if(VDB){
      const lr=VDB.learn(e.t.value.trim(),autoPrv,edPrv,r.ctxDomain,r.lang,r.cpFixes);
      if(lr.taught>0)UI.toast("AI mempelajari "+lr.taught+" lafal baru otomatis!");
    }
    MEM.pushHist({txt:e.t.value.trim(),tp:r.type.name,eng:m,lg:e.lg.value,vc:e.vc.value,sy:e.sy.value,rt,pt,pw:+e.pw.value,vb:+e.vb.value});renderHist();
    if(m==="browser"){
      autoDl=false;isBusy=true;e.pl.disabled=true;e.sp.disabled=false;UI.setLoad(15,true);
      ENG.playBrowser(r,e.vc.value,rt,pt,(i,n,ch)=>{UI.setLoad(Math.round(i/n*100),true);st.textContent="Memutar Browser ("+i+"/"+n+"): "+ch;},()=>{isBusy=false;e.pl.disabled=false;e.sp.disabled=true;UI.setLoad(100,false);st.textContent="Selesai. Klik 'Download MP3 HD' untuk merender & mengunduh MP3.";},err=>{isBusy=false;e.pl.disabled=false;e.sp.disabled=true;UI.setLoad(0,false);st.textContent=err;});
      return;
    }
    isBusy=true;e.pl.disabled=true;e.sp.disabled=false;aCtrl=new AbortController();UI.setLoad(12,true);
    try{
      const c=DSP.getCtx();let b=null;st.textContent="AI ("+r.type.name+") -> Render "+m.toUpperCase()+"...";
      if(m==="edge")b=await ENG.genEdge(r,e.vc.value,e.eu.value,rt,pt,c,(msg,p)=>{st.textContent=msg;if(p)UI.setLoad(p,true);},e.cpu.checked,e.nb.checked,aCtrl.signal);
      else if(m==="gemini")b=await ENG.genGemini(r,e.vc.value,e.gk.value.trim(),e.eu.value,c,(msg,p)=>{st.textContent=msg;if(p)UI.setLoad(p,true);},aCtrl.signal);
      else if(m==="piper")b=await ENG.genPiper(r,e.vc.value,c);
      else if(m==="kokoro")b=await ENG.genKokoro(r,e.vc.value,c,e.gpu.checked);
      await outAudio(b,"Render "+m.toUpperCase(),"tts",true);
    }catch(err){
      autoDl=false;st.textContent=err.name==="AbortError"?"Render dibatalkan.":"Kendala "+m.toUpperCase()+": "+err.message;
      UI.setLoad(0,false);
    }
    aCtrl=null;isBusy=false;e.pl.disabled=false;e.sp.disabled=true;
  };
  e.sp.onclick=()=>{autoDl=false;if(aCtrl){aCtrl.abort();aCtrl=null;}ENG.stopBrowser();isBusy=false;e.pl.disabled=false;e.sp.disabled=true;UI.setLoad(0,false);st.textContent="Proses dihentikan.";UI.toast("Dihentikan");};
  e.uV.onchange=async function(){
    if(isBusy)return;const f=this.files&&this.files[0];if(!f)return;
    if(f.size>15*1024*1024){this.value="";return UI.toast("Maksimal ukuran file audio 15 MB!");}
    isBusy=true;try{
      UI.setLoad(28,true);st.textCo
