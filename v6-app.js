/* MULAI: v6-app.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const REQ=["lex","n1","n2","n3","n4","vdb","cp","ai","eng","dsp","ui"],DKEY="gvs_draft1";
const TUNE_NM={off:"Alami",soft:"Halus Pop",studio:"Studio Harmonizer",robot:"Auto-Tune Kuat C3"};
const SAMPLES={id:"Halo, ini tes suara HD dari studio kami.",en:"Hello, this is a voice sample test.",ja:"こんにちは、音声テストです。",ko:"안녕하세요, 음성 테스트입니다.",zh:"你好，这是语音测试。",de:"Hallo, das ist ein Sprachtest.",ar:"مرحبا، هذا اختبار صوتي."};
function init(){
  const $=id=>document.getElementById(id),st=$("gv-st"),bg=$("gv-badge");
  if(!st)return;
  try{
    const g=W.GVS||{},ok=g._ok||{},miss=REQ.filter(k=>!ok[k]).map(k=>"v6-"+k+".js");
    if(miss.length){if(bg)bg.textContent="File Belum Lengkap";st.textContent="File GitHub belum terbaca/terpotong: "+miss.join(", ");return;}
    const {ai:AI,eng:ENG,dsp:DSP,mp3:MP3,ui:UI}=g,MEM=AI.mem,KB=AI.kb,VDB=g.vdb;
    UI.mount();
    let outEl=$("gv-out");if(!outEl){outEl=document.createElement("div");outEl.id="gv-out";outEl.className="gv-out";st.parentNode.insertBefore(outEl,st.nextSibling);}
    const acts=document.querySelector("#gv-app .gv-acts");
    if(acts&&!$("gv-dl-btn")){const db=document.createElement("button");db.type="button";db.id="gv-dl-btn";db.className="gv-b gv-b3";db.textContent="Download MP3 HD";acts.appendChild(db);}
    const e={t:$("gv-txt"),bg,iL:$("gv-i-lang"),iT:$("gv-i-type"),iF:$("gv-i-fix"),iM:$("gv-i-ms"),cnt:$("gv-cnt"),clr:$("gv-clr-txt"),tst:$("gv-tst"),bc:$("gv-bgm-clr"),prv:$("gv-prev"),ptg:$("gv-prv-tag"),eng:$("gv-eng"),lg:$("gv-lang"),vc:$("gv-voice"),gk:$("gv-gkey"),eu:$("gv-eurl"),rt:$("gv-rt"),rtV:$("gv-rt-v"),pt:$("gv-pt"),ptV:$("gv-pt-v"),tn:$("gv-tune"),sy:$("gv-style"),pw:$("gv-pw"),pwV:$("gv-pw-v"),vb:$("gv-vb"),vbV:$("gv-vb-v"),hs:$("gv-hist"),mc:$("gv-mclr"),fp:$("gv-fps"),cpu:$("gv-cpu"),gpu:$("gv-gpu"),au:$("gv-auto"),gm:$("gv-game"),nb:$("gv-nobot"),uV:$("gv-up-v"),uB:$("gv-up-b"),bv:$("gv-bv"),bvV:$("gv-bv-v"),pl:$("gv-play"),sp:$("gv-stop"),rc:$("gv-rec"),rr:$("gv-rerender"),dl:$("gv-dl-btn"),out:outEl};
    const edOpt=e.eng.querySelector('option[value="edge"]');if(edOpt){edOpt.textContent="Microsoft Edge-TTS HD (Utama)";e.eng.insertBefore(edOpt,e.eng.firstChild);}
    e.pl.textContent="Buat Suara HD & MP3";
    let lastBuf=null,lastBlob=null,lastSrc="tts",lastEng="edge",lastRes=null,lastUrl=null,lastExt="mp3",aiT=null,vT=null,mR=null,mS=null,mC=[],isBusy=false,isRec=false,mCancel=false,aCtrl=null,prevEd=false,autoDl=false,txtDirty=true,dspDirty=false,userTune=false,prevSrc=null;
    const warnedMod={};

    function setLock(b,canStop){
      isBusy=b;e.pl.disabled=b||isRec;e.sp.disabled=!((b&&canStop)||isRec);
      e.rr.disabled=b||isRec||!lastBuf;if(e.tst)e.tst.disabled=b||isRec;
      e.rc.disabled=b&&!isRec;
    }
    function stopAllPlay(){
      if(prevSrc){try{prevSrc.stop();}catch(x){}prevSrc=null;}
      const au=e.out&&e.out.querySelector("audio");
      if(au&&!au.paused){try{au.pause();au.currentTime=0;}catch(x){}}
      ENG.stopBrowser();
    }
    function saveDraft(val){try{if(val)sessionStorage.setItem(DKEY,val.slice(0,20000));else sessionStorage.removeItem(DKEY);}catch(x){}}
    function updCount(){
      if(!e.cnt)return;const tx=e.t.value.trim(),w=tx?tx.split(/\s+/).length:0;
      const sec=w?Math.max(1,Math.round(w/(2.45*(+e.rt.value||1)))):0;
      e.cnt.textContent=tx.length+" kar · ~"+(sec>=60?Math.floor(sec/60)+"m "+(sec%60)+"d":sec+" dtk");
    }
    function confirmHeavy(m){
      if((m!=="piper"&&m!=="kokoro")||warnedMod[m])return true;
      const mb=m==="kokoro"?"85":"35";
      if(W.confirm("Mesin "+m.toUpperCase()+" akan mengunduh model AI lokal (~"+mb+" MB) ke browser HP Anda sekali saja. Lanjutkan?")){warnedMod[m]=true;return true;}
      return false;
    }
    const markTxt=()=>{txtDirty=true;dspDirty=true;if(e.dl&&lastUrl)e.dl.textContent="Render & Download MP3 HD";};
    const markDsp=()=>{dspDirty=true;if(e.dl&&lastUrl)e.dl.textContent="Terapkan & Download MP3";if(lastBuf&&e.rr&&!isRec){e.rr.disabled=false;e.rr.textContent="Terapkan DSP & MP3";}};
    function syncLabels(){e.rtV.textContent=(+e.rt.value).toFixed(2)+"x";e.ptV.textContent=(+e.pt.value).toFixed(2);e.bvV.textContent=Math.round(e.bv.value*100)+"%";if(e.pw){e.pwV.textContent=Math.round(e.pw.value*100)+"%";e.vbV.textContent=Math.round(e.vb.value*100)+"%";}updCount();}
    function renderHist(){const h=(MEM.get().h)||[],vc=VDB?VDB.stats().total:Object.keys((KB.get().w)||{}).length;e.hs.innerHTML='<option value="">Memori ('+h.length+' · '+vc+' kata)</option>';h.forEach((x,i)=>{const o=document.createElement("option");o.value=i;o.textContent="["+x.tp.slice(0,11)+"] "+x.txt.slice(0,22);e.hs.appendChild(o);});}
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
    function setSrvBadge(d){
      if(navigator.onLine===false){e.bg.textContent="Offline (Mode Lokal)";return;}
      e.bg.textContent=d&&d.edge?(d.gemini_ready?"Edge + Gemini HD Aktif":"Edge-TTS HD Aktif"):"Siap (Server Standby)";
    }
    async function ping(force){
      if(navigator.onLine===false){e.bg.textContent="Offline (Mode Lokal)";return;}
      const c=!force&&ENG.getCachedSrv?ENG.getCachedSrv(e.eu.value):null;
      if(c){setSrvBadge(c);ENG.checkServer(e.eu.value,false).then(d=>{if(d)setSrvBadge(d);});return;}
      e.bg.textContent="Cek Server...";const d=await ENG.checkServer(e.eu.value,!!force);setSrvBadge(d);
    }
    function triggerDL(){if(!lastUrl)return;const a=document.createElement("a");a.href=lastUrl;a.download="giing-voice-hd."+lastExt;a.rel="noopener";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),900);UI.toast("Mengunduh giing-voice-hd."+lastExt+"...");}
    async function shareAudio(){
      if(!lastBlob)return UI.toast("Buat suara dulu!");
      const fn="giing-voice-hd."+lastExt,tp=lastExt==="wav"?"audio/wav":"audio/mpeg";
      try{
        const f=new File([lastBlob],fn,{type:tp});
        if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Giing AI Voice HD"});return;}
      }catch(err){if(err&&err.name==="AbortError")return;}
      triggerDL();
    }
    function runAI(upd){
      updCount();const raw=e.t.value.trim();
      if(!raw){lastRes=null;e.iL.textContent="Indonesia";e.iT.textContent="-";e.iF.textContent="0 koreksi";e.iM.textContent="0 ms";if(e.prv&&!prevEd){e.prv.value="";e.ptg.textContent="(Otomatis)";}return null;}
      const r=AI.analyze(raw,e.au.checked,e.nb.checked,e.sy.value);lastRes=r;
      const cpN=(r.cpFixes&&r.cpFixes.length)||0;
      e.iL.textContent=r.langName;e.iT.textContent=r.type.name;e.iF.textContent=r.fixes+" koreksi"+(cpN?" ("+cpN+" Copilot)":"");e.iM.textContent=r.ms+" ms";
      if(e.prv&&!prevEd){e.prv.value=r.previewText;e.ptg.textContent=r.isDialog?"(Mode Dialog Multi-Suara)":(cpN?"(Copilot Aktif)":"(Otomatis)");}
      if(upd&&(e.au.checked||e.sy.value!=="auto")){
        e.rt.value=r.rate;e.pt.value=r.pitch;e.pw.value=r.power;e.vb.value=r.vibra;
        if(e.sy.value!=="auto"&&!userTune)e.tn.value=r.tune;
        syncLabels();
        // Fix #3: Jangan timpa pilihan "Semua Bahasa" saat pengguna sengaja lintas bahasa
        if(e.lg.value!=="all"&&e.lg.value!==r.lang&&[...e.lg.options].some(o=>o.value===r.lang)){e.lg.value=r.lang;fillV();}
      }
      return r;
    }
    async function outAudio(rawBuf,lbl,srcType,clearTxt){
      if(aCtrl&&aCtrl.signal.aborted)return;
      lastBuf=rawBuf;lastSrc=srcType||"tts";lastEng=srcType==="tts"?e.eng.value:"mic";
      e.rr.textContent="Render Ulang MP3";UI.setLoad(60,true);
      const tnVal=e.tn.value||"off",tnLbl=TUNE_NM[tnVal]||tnVal;
      const prof=e.sy.value!=="auto"?(AI.STYLES[e.sy.value].pf||"normal"):(lastRes?lastRes.profile:"normal");
      st.textContent=lbl+" -> Auto-Tune ("+tnLbl+") & Mastering 44.1kHz...";
      let p=rawBuf;
      try{p=await DSP.renderDSP(rawBuf,{source:lastSrc,game:e.gm.checked,noBot:e.nb.checked,tune:tnVal,bgmVol:+e.bv.value||0,power:+e.pw.value||1.03,vibra:+e.vb.value||0.22,profile:prof,onTuneP:pc=>UI.setLoad(60+pc*0.12,true)});}catch(x){}
      const r=await MP3.encode(p,e.cpu.checked,pct=>UI.setLoad(72+pct*0.26,true));
      if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}
      lastBlob=r.blob;lastUrl=URL.createObjectURL(r.blob);lastExt=r.ext||"mp3";dspDirty=false;if(clearTxt)txtDirty=false;
      const kbSz=Math.max(1,Math.round(r.blob.size/1024));
      e.dl.textContent="Download "+lastExt.toUpperCase()+" HD ("+kbSz+" KB)";
      e.out.innerHTML='<audio controls src="'+lastUrl+'"></audio><div style="margin-top:6px"><a class="gv-dl" href="'+lastUrl+'" download="giing-voice-hd.'+lastExt+'">Simpan '+lastExt.toUpperCase()+' HD ('+kbSz+' KB)</a><button type="button" id="gv-sh-btn" class="gv-dl gv-sh">Bagikan MP3</button></div>';
      const sh=$("gv-sh-btn");if(sh)sh.onclick=shareAudio;
      const au=e.out.querySelector("audio");if(au)au.play().catch(()=>{});
      UI.setLoad(100,false);st.textContent="Selesai! ["+lastEng.toUpperCase()+" · Auto-Tune: "+tnLbl+"] Siap diputar & dibagikan.";
      if(autoDl){autoDl=false;triggerDL();}
    }
    async function runLocal(lbl){
      if(!lastBuf||isBusy||isRec)return;
      stopAllPlay();setLock(true,false);
      try{await outAudio(lastBuf,lbl,lastSrc,false);}
      catch(err){autoDl=false;st.textContent="Gagal proses lokal: "+err.message;UI.setLoad(0,false);}
      finally{setLock(false,false);}
    }

    try{
      e.gk.value=localStorage.getItem("gvs_gk")||"";let su=localStorage.getItem("gvs_eu")||"";
      if(/hf\.space|USERNAME-ANDA/i.test(su)){localStorage.removeItem("gvs_eu");su="";}e.eu.value=su;
      const mp=MEM.get().p||{};e.eng.value=(mp.eng&&mp.eng!=="browser")?mp.eng:"edge";
      if(mp.lg)e.lg.value=mp.lg;if(mp.tn){e.tn.value=mp.tn;if(mp.tn!=="off")userTune=true;}
      if(mp.sy)e.sy.value=mp.sy;if(mp.pw)e.pw.value=mp.pw;if(mp.vb!==undefined)e.vb.value=mp.vb;
      if(mp.fp)e.fp.value=mp.fp;if(mp.cpu!==undefined)e.cpu.checked=mp.cpu;if(mp.gpu!==undefined)e.gpu.checked=mp.gpu;
      fillV(mp.vc);
      if(!e.t.value.trim()){const dr=sessionStorage.getItem(DKEY);if(dr)e.t.value=dr;}
    }catch(x){e.eng.value="edge";fillV();}
    if(VDB)VDB.mountUI(msg=>{prevEd=false;markTxt();runAI(true);renderHist();UI.toast(msg);});

    // Fix #7: Pantau sinyal online/offline otomatis
    W.addEventListener("offline",()=>{e.bg.textContent="Offline (Mode Lokal)";UI.toast("Koneksi terputus — mode lokal tetap aktif.");});
    W.addEventListener("online",()=>{UI.toast("Koneksi kembali, mengecek server...");ping(true);});

    document.querySelectorAll("#gv-tbar .gv-tbtn").forEach(btn=>{
      btn.onclick=()=>{
        const ins=btn.getAttribute("data-ins")||"",ta=e.t,s=ta.selectionStart||ta.value.length,en=ta.selectionEnd||ta.value.length;
        const add=(ins[0]==="["&&s>0&&ta.value[s-1]!=="\n"?"\n":"")+ins;
        ta.value=ta.value.slice(0,s)+add+ta.value.slice(en);
        ta.focus();ta.setSelectionRange(s+add.length,s+add.length);ta.oninput();
      };
    });
    if(e.clr)e.clr.onclick=()=>{
      if(isBusy||isRec)return;
      e.t.value="";saveDraft("");prevEd=false;markTxt();runAI(true);
      e.t.focus();UI.toast("Teks dibersihkan");
    };
    if(e.bc)e.bc.onclick=async ev=>{
      ev.preventDefault();ev.stopPropagation();
      if(isBusy||isRec)return;
      if(DSP.clearBGM)DSP.clearBGM();
      e.bc.style.display="none";markDsp();UI.toast("Musik BGM dihapus.");
      if(lastBuf)await runLocal("Hapus BGM");
    };
    if(e.tst)e.tst.onclick=async()=>{
      if(isBusy||isRec)return UI.toast("Sedang sibuk...");
      const m=e.eng.value;if(!confirmHeavy(m))return;
      stopAllPlay();
      const lg=e.lg.value==="all"?"id":e.lg.value,smp=SAMPLES[lg]||SAMPLES.en,rt=+e.rt.value||1,pt=+e.pt.value||1;
      const optEl=e.vc.options[e.vc.selectedIndex],vLbl=optEl?optEl.text:(e.vc.value||"Otomatis");
      const fake={lang:lg,langName:AI.LMAP[lg]||"Indonesia",type:{style:"natural conversational human"},text:smp,segs:[{t:smp,dr:0,dp:0,gap:120}],bSegs:[{t:smp,dr:0,dp:0,gap:120}],isDialog:false};
      if(m==="browser"){ENG.playBrowser(fake,e.vc.value,rt,pt,()=>{},()=>{},err=>UI.toast(err));return;}
      setLock(true,true);aCtrl=new AbortController();UI.setLoad(35,true);
      try{
        const c=DSP.getCtx();let b=null;st.textContent="Memuat sampel suara "+vLbl+"...";
        if(m==="edge")b=await ENG.genEdge(fake,e.vc.value,e.eu.value,rt,pt,c,null,false,false,aCtrl.signal);
        else if(m==="gemini")b=await ENG.genGemini(fake,e.vc.value,e.gk.value.trim(),e.eu.value,c,null,aCtrl.signal);
        else if(m==="piper")b=await ENG.genPiper(fake,e.vc.value,c,null,aCtrl.signal);
        else if(m==="kokoro")b=await ENG.genKokoro(fake,e.vc.value,c,e.gpu.checked,null,aCtrl.signal,rt);
        const src=c.createBufferSource();src.buffer=b;src.connect(c.destination);prevSrc=src;src.start(0);
        UI.setLoad(100,false);st.textContent="Sampel suara diputar ("+b.duration.toFixed(1)+" detik).";
      }catch(err){if(err.name!=="AbortError")UI.toast("Tes suara gagal: "+err.message);UI.setLoad(0,false);}
      finally{aCtrl=null;setLock(false,false);}
    };
    e.dl.onclick=async()=>{
      if(isBusy||isRec)return UI.toast("Sedang proses/merekam, tunggu sebentar...");
      if(lastUrl&&!txtDirty&&!dspDirty)return triggerDL();
      if(lastBuf&&!txtDirty&&dspDirty){autoDl=true;await runLocal("Render lokal DSP");return;}
      if(!e.t.value.trim())return UI.toast("Ketik teks terlebih dahulu!");
      if(e.eng.value==="browser"){e.eng.value="edge";fillV();MEM.setPref({eng:"edge",vc:e.vc.value});}
      autoDl=true;e.pl.click();
    };
    e.mc.addEventListener("click",ev=>{
      ev.preventDefault();ev.stopPropagation();stopAllPlay();
      if(isRec){mCancel=true;if(mR&&mR.state==="recording")mR.stop();isRec=false;e.rc.textContent="Rekam Mic Game -> MP3";}
      if(DSP.clearBGM)DSP.clearBGM();if(e.bc)e.bc.style.display="none";
      MEM.clear();saveDraft("");lastRes=null;lastBuf=null;lastBlob=null;prevEd=false;txtDirty=true;dspDirty=false;userTune=false;
      e.rr.disabled=true;e.rr.textContent="Render Ulang MP3";
      if(lastUrl){URL.revokeObjectURL(lastUrl);lastUrl=null;}e.out.innerHTML="";e.dl.textContent="Download MP3 HD";
      if(e.prv){e.prv.value="";e.ptg.textContent="(Otomatis)";}e.eng.value="edge";fillV();e.sy.value="auto";e.tn.value="off";e.rt.value=1;e.pt.value=1;e.pw.value=1.03;e.vb.value=0.22;
      syncLabels();renderHist();setLock(false,false);runAI(true);
      st.textContent="Memori sesi & BGM direset (Memori AI Copilot tetap aman).";UI.toast("Memori sesi & BGM direset!");
    });
    if(e.prv)e.prv.oninput=()=>{prevEd=true;markTxt();e.ptg.textContent="(Diedit Manual)";};
    [e.rt,e.pt].forEach(x=>x.oninput=()=>{syncLabels();markTxt();const pr={pw:+e.pw.value,vb:+e.vb.value};if(lastRes&&e.sy.value==="auto"){pr.rOff=+(+e.rt.value-lastRes.type.rate).toFixed(2);pr.pOff=+(+e.pt.value-lastRes.type.pitch).toFixed(2);}MEM.setPref(pr);});
    [e.pw,e.vb,e.bv].forEach(x=>x.oninput=()=>{syncLabels();markDsp();MEM.setPref({pw:+e.pw.value,vb:+e.vb.value});});
    e.au.onchange=()=>{markTxt();runAI(true);};[e.gm,e.nb].forEach(x=>x.onchange=()=>markDsp());
    e.sy.onchange=()=>{const k=e.sy.value;MEM.setPref({sy:k});prevEd=false;userTune=false;markTxt();if(k!=="auto"&&AI.STYLES[k]){const s=AI.STYLES[k];e.rt.value=s.rt;e.pt.value=s.pt;e.pw.value=s.pw;e.vb.value=s.vb;e.tn.value=s.tn;syncLabels();UI.toast("Gaya aktif: "+s.n);}else runAI(true);};
    e.fp.onchange=()=>{UI.setPerf(e.fp.value,e.gpu.checked);MEM.setPref({fp:e.fp.value});UI.toast("Smooth FPS: "+e.fp.options[e.fp.selectedIndex].text);};
    e.cpu.onchange=()=>{MEM.setPref({cpu:e.cpu.checked});UI.toast("CPU Multi-Core: "+(e.cpu.checked?"ON":"OFF"));};
    e.gpu.onchange=()=>{UI.setPerf(e.fp.value,e.gpu.checked);MEM.setPref({gpu:e.gpu.checked});UI.toast("GPU: "+(e.gpu.checked?"ON":"OFF"));};
    e.eng.onchange=()=>{
      if(!confirmHeavy(e.eng.value)){e.eng.value="edge";}
      fillV();markTxt();MEM.setPref({eng:e.eng.value,vc:e.vc.value});
      if(e.eng.value==="browser"&&e.tn.value!=="off")UI.toast("Mode Browser tanpa DSP Auto-Tune — gunakan Edge/Gemini/Piper/Kokoro.");
    };
    e.lg.onchange=()=>{fillV();markTxt();MEM.setPref({lg:e.lg.value,vc:e.vc.value});};
    e.vc.onchange=()=>{markTxt();MEM.setPref({vc:e.vc.value});};
    e.tn.onchange=async()=>{
      userTune=true;MEM.setPref({tn:e.tn.value});markDsp();
      const lbl=TUNE_NM[e.tn.value]||e.tn.value;
      if(e.eng.value==="browser"&&lastSrc==="tts"&&e.tn.value!=="off")return UI.toast("Auto-Tune aktif di Edge-TTS / Gemini / Piper / Kokoro / Mic.");
      if(lastBuf&&!txtDirty&&!isBusy&&!isRec){UI.toast("Menerapkan Auto-Tune: "+lbl+"...");await runLocal("Auto-Tune "+lbl);}
      else UI.toast("Auto-Tune dipilih: "+lbl);
    };
    e.gk.onchange=()=>{try{localStorage.setItem("gvs_gk",e.gk.value.trim());}catch(x){}};
    e.eu.onchange=()=>{try{localStorage.setItem("gvs_eu",e.eu.value.trim());}catch(x){}ping(true);};
    e.hs.onchange=()=>{const it=((MEM.get().h)||[])[e.hs.value];if(!it)return;prevEd=false;markTxt();e.t.value=it.txt;saveDraft(it.txt);e.eng.value=it.eng||"edge";e.lg.value=it.lg||e.lg.value;e.sy.value=it.sy||"auto";fillV(it.vc);e.rt.value=it.rt;e.pt.value=it.pt;e.pw.value=it.pw;e.vb.value=it.vb;syncLabels();runAI(false);UI.toast("Memori sesi dimuat ulang");};
    e.t.oninput=()=>{
      prevEd=false;markTxt();updCount();if(!e.t.value)saveDraft("");if(isBusy||isRec)return;
      clearTimeout(aiT);aiT=setTimeout(()=>{saveDraft(e.t.value);runAI(true);},140);clearTimeout(vT);
      if(VDB)vT=setTimeout(()=>{const rv=e.t.value;if(!lastRes||rv.trim().length<8)return;const safe=/[\s.!?,;]$/.test(rv)?rv:rv.replace(/\S+$/,"");if(safe.trim().length<4)return;const lr=VDB.learn(safe,lastRes.previewText,"",lastRes.ctxDomain,lastRes.lang,lastRes.cpFixes);if(lr.added>0||lr.cpSaved>0){renderHist();if(lr.cpSaved>0)UI.toast("Auto-Save: "+lr.cpSaved+" kosakata Copilot disimpan!");}},1600);
    };
    e.pl.onclick=async()=>{
      if(isBusy||isRec)return;stopAllPlay();
      if(lastBuf&&!txtDirty&&dspDirty&&lastSrc==="tts"&&e.eng.value===lastEng&&e.eng.value!=="browser"){await runLocal("Render Lokal ("+e.eng.value.toUpperCase()+")");return;}
      let r=runAI(false);if(!r){autoDl=false;return UI.toast("Ketik teks terlebih dahulu!");}
      const m=e.eng.value;if(!confirmHeavy(m)){autoDl=false;return;}
      const autoPrv=r.previewText,edPrv=(prevEd&&e.prv&&e.prv.value.trim())?e.prv.value.trim():"";if(edPrv)r=AI.fromEdited(edPrv,r);
      const rt=+e.rt.value||1,pt=+e.pt.value||1;KB.learn(e.t.value.trim(),r.ctxDomain);
      if(VDB){const lr=VDB.learn(e.t.value.trim(),autoPrv,edPrv,r.ctxDomain,r.lang,r.cpFixes);if(lr.taught>0)UI.toast("AI mempelajari "+lr.taught+" lafal baru otomatis!");}
      MEM.pushHist({txt:e.t.value.trim(),tp:r.type.name,eng:m,lg:e.lg.value,vc:e.vc.value,sy:e.sy.value,rt,pt,pw:+e.pw.value,vb:+e.vb.value});renderHist();
      if(m==="browser"){
        autoDl=false;setLock(true,true);UI.setLoad(15,true);
        ENG.playBrowser(r,e.vc.value,rt,pt,(i,n,ch)=>{UI.setLoad(Math.round(i/n*100),true);st.textContent="Memutar Browser ("+i+"/"+n+"): "+ch;},()=>{setLock(false,false);UI.setLoad(100,false);st.textContent="Selesai. Mode Browser tanpa DSP/MP3 — pilih Edge-TTS HD untuk Auto-Tune & MP3.";},err=>{setLock(false,false);UI.setLoad(0,false);st.textContent=err;});
        return;
      }
      setLock(true,true);aCtrl=new AbortController();UI.setLoad(12,true);
      const onP=(msg,p)=>{st.textContent=msg;if(p)UI.setLoad(p,true);};
      try{
        const c=DSP.getCtx();let b=null;st.textContent="AI ("+r.type.name+") -> Render "+m.toUpperCase()+"...";
        if(m==="edge")b=await ENG.genEdge(r,e.vc.value,e.eu.value,rt,pt,c,onP,e.cpu.checked,e.nb.checked,aCtrl.signal);
        else if(m==="gemini")b=await ENG.genGemini(r,e.vc.value,e.gk.value.trim(),e.eu.value,c,onP,aCtrl.signal);
        else if(m==="piper")b=await ENG.genPiper(r,e.vc.value,c,onP,aCtrl.signal);
        else if(m==="kokoro")b=await ENG.genKokoro(r,e.vc.value,c,e.gpu.checked,onP,aCtrl.signal,rt);
        await outAudio(b,"Render "+m.toUpperCase(),"tts",true);
      }catch(err){autoDl=false;st.textContent=err.name==="AbortError"?"Render dibatalkan.":"Kendala "+m.toUpperCase()+": "+err.message;UI.setLoad(0,false);}
      finally{aCtrl=null;setLock(false,false);}
    };
    e.sp.onclick=()=>{
      autoDl=false;stopAllPlay();
      if(isRec){mCancel=true;if(mR&&mR.state==="recording")mR.stop();isRec=false;e.rc.textContent="Rekam Mic Game -> MP3";}
      if(aCtrl){aCtrl.abort();aCtrl=null;}
      setLock(false,false);UI.setLoad(0,false);
      st.textContent="Proses dihentikan.";UI.toast("Dihentikan");
    };
    e.uV.onchange=async function(){
      if(isBusy||isRec){this.value="";return;}const f=this.files&&this.files[0];if(!f)return;
      if(f.size>15*1024*1024){this.value="";return UI.toast("Maksimal ukuran file audio 15 MB!");}
      stopAllPlay();setLock(true,false);
      try{
        UI.setLoad(28,true);st.textContent="Membaca vokal...";
        const buf=await DSP.getCtx().decodeAudioData((await f.arrayBuffer()).slice(0));
        if(buf.duration>300){UI.setLoad(0,false);st.textContent="Durasi terlalu panjang (> 5 menit).";UI.toast("Maksimal durasi 5 menit!");return;}
        await outAudio(buf,"Upload vokal","mic",true);
      }catch(x){UI.setLoad(0,false);st.textContent="Format audio tidak didukung.";}
      finally{this.value="";setLock(false,false);}
    };
    e.uB.onchange=async function(){
      if(isRec){this.value="";return;}const f=this.files&&this.files[0];if(!f)return;
      if(f.size>15*1024*1024){this.value="";return UI.toast("Maksimal ukuran BGM 15 MB!");}
      try{
        await DSP.loadBGM(f);if(e.bc)e.bc.style.display="inline-block";UI.toast("BGM siap: "+f.name);
        if(lastBuf&&!isBusy)await runLocal("Auto-Mix BGM");
      }catch(x){st.textContent="Gagal memuat BGM.";}
      finally{this.value="";}
    };
    e.rr.onclick=async()=>{
      if(isBusy||isRec)return;
      if(txtDirty&&lastSrc==="tts")return e.pl.click();
      await runLocal("Render Ulang DSP");
    };
    e.rc.onclick=async()=>{
      if(isRec&&mR&&mR.state==="recording"){mCancel=false;mR.stop();e.rc.textContent="Rekam Mic Game -> MP3";return;}
      if(isBusy)return;
      stopAllPlay();
      try{
        mS=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true,echoCancellation:true,autoGainControl:true}});
        mC=[];mCancel=false;isRec=true;mR=new MediaRecorder(mS);
        mR.ondataavailable=x=>{if(x.data.size)mC.push(x.data);};
        mR.onstop=async()=>{
          if(mS){mS.getTracks().forEach(t=>t.stop());mS=null;}mR=null;isRec=false;
          e.rc.textContent="Rekam Mic Game -> MP3";
          if(mCancel){mCancel=false;setLock(false,false);return;}
          setLock(true,false);
          try{await outAudio(await DSP.getCtx().decodeAudioData(await new Blob(mC).arrayBuffer()),"Rekaman Mic Game","mic",true);}
          catch(err){st.textContent="Gagal memproses rekaman: "+err.message;UI.setLoad(0,false);}
          finally{setLock(false,false);}
        };
        mR.start();setLock(false,false);e.rc.textContent="Stop & Jadi MP3";UI.setLoad(40,true);st.textContent="Merekam Mic Game... (Tekan Stop untuk batal)";
      }catch(x){isRec=false;setLock(false,false);st.textContent="Izin mikrofon ditolak.";}
    };
    function loadBV(){if(!W.speechSynthesis)return;const v=W.speechSynthesis.getVoices();if(v&&v.length){ENG.setBrowserVoices(v);if(e.eng.value==="browser")fillV();}}
    syncLabels();UI.setPerf(e.fp.value,e.gpu.checked);renderHist();loadBV();ping(false);
    if(e.t.value.trim())runAI(true);
    if(W.speechSynthesis&&W.speechSynthesis.onvoiceschanged!==undefined)W.speechSynthesis.onvoiceschanged=loadBV;
    W.GVS._ok.app=1;W.GVS.ready=true;
  }catch(err){if(bg)bg.textContent="Error Sistem";st.textContent="Error: "+err.message;}
}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init):init();
})(window);
/* SELESAI: v6-app.js */
