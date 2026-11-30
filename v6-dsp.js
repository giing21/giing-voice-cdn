/* MULAI: v6-dsp.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
let ctx=null,bgmBuf=null,bgmScale=1;
function getCtx(){if(!ctx)ctx=new(W.AudioContext||W.webkitAudioContext)();if(ctx.state==="suspended")ctx.resume();return ctx;}
function calcRms(buf){
  const len=buf.length,c0=buf.getChannelData(0),c1=buf.numberOfChannels>1?buf.getChannelData(1):null;
  let sm=0,n=0;
  for(let i=0;i<len;i+=8){const v=c1?(c0[i]+c1[i])*0.5:c0[i];sm+=v*v;n++;}
  return Math.sqrt(sm/(n||1))||0.12;
}
// Fix #4: Setarakan volume awal BGM otomatis (target RMS ~0.12) agar lagu keras tidak menelan vokal
async function loadBGM(f){
  bgmBuf=await getCtx().decodeAudioData((await f.arrayBuffer()).slice(0));
  bgmScale=Math.max(0.18,Math.min(1.5,0.12/calcRms(bgmBuf)));
  return bgmBuf;
}
function clearBGM(){bgmBuf=null;bgmScale=1;}
function hasBGM(){return !!bgmBuf;}
const EQP={
  bola:{hp:80,wF:175,wG:1.1,pF:2950,pG:1.9,th:-14,rt:2.4,lu:-14},coach:{hp:70,wF:155,wG:2.0,pF:2500,pG:1.6,th:-15,rt:2.2,lu:-14},
  trailer:{hp:55,wF:125,wG:3.0,pF:2300,pG:1.1,th:-14,rt:2.2,lu:-14},singer:{hp:80,wF:180,wG:1.2,pF:2850,pG:1.6,th:-15,rt:2.1,lu:-14},
  gamer:{hp:82,wF:180,wG:1.1,pF:3000,pG:1.8,th:-15,rt:2.3,lu:-14},drama:{hp:65,wF:190,wG:1.8,pF:2450,pG:0.9,th:-13,rt:1.8,lu:-16},
  mc:{hp:75,wF:170,wG:1.4,pF:2750,pG:1.6,th:-15,rt:2.2,lu:-14},creator:{hp:78,wF:175,wG:1.3,pF:2850,pG:1.7,th:-15,rt:2.2,lu:-14},
  tutorial:{hp:72,wF:175,wG:1.1,pF:2650,pG:1.3,th:-14,rt:1.9,lu:-16},normal:{hp:68,wF:170,wG:1.2,pF:2650,pG:1.2,th:-14,rt:1.9,lu:-14}
};
const C_MAJ=[0,2,4,5,7,9,11],C_ROB=[0,7];
function estF0(dL,dR,st,win,sr){
  const len=dL.length,lStep=sr>32000?3:2,iStep=sr>32000?4:3,isSt=dL!==dR;
  let e=0,c=0;for(let i=0;i<win&&st+i<len;i+=2){const idx=st+i,v=isSt?(dL[idx]+dR[idx])*0.5:dL[idx];e+=v*v;c++;}
  if(Math.sqrt(e/(c||1))<0.011)return 0;
  const lo=Math.floor(sr/380),hi=Math.min(win-4,Math.floor(sr/82));
  let bestLag=0,bestR=0.40;
  for(let lag=lo;lag<=hi;lag+=lStep){
    const mx=Math.min(win-lag,len-st-lag);if(mx<20)continue;
    let num=0,d1=0,d2=0;
    for(let i=0;i<mx;i+=iStep){
      const p1=st+i,p2=p1+lag;
      const a=isSt?(dL[p1]+dR[p1])*0.5:dL[p1],b=isSt?(dL[p2]+dR[p2])*0.5:dL[p2];
      num+=a*b;d1+=a*a;d2+=b*b;
    }
    const r=num/(Math.sqrt(d1*d2)+1e-9);if(r>bestR){bestR=r;bestLag=lag;}
  }
  return bestLag?(sr/bestLag):0;
}
function snapRatio(f0,scale,str){
  const m=69+12*Math.log2(f0/440),oct=Math.floor(m/12)*12;let best=Math.round(m),minD=99;
  for(let o=-12;o<=12;o+=12)for(let i=0;i<scale.length;i++){const c=oct+o+scale[i],df=Math.abs(c-m);if(df<minD){minD=df;best=c;}}
  return Math.max(0.74,Math.min(1.36,Math.pow(2,((best-m)*str)/12)));
}
function addG(inp,out,nrm,win,pos,rat,amp){
  const wN=win.length,half=wN>>1,len=inp.length;
  for(let j=0;j<wN;j++){
    const o=pos-half+j;if(o<0||o>=len)continue;
    const idx=pos+(j-half)*rat,i0=Math.floor(idx);if(i0<0||i0+1>=len)continue;
    const fr=idx-i0,w=win[j];
    out[o]+=(inp[i0]*(1-fr)+inp[i0+1]*fr)*w*amp;nrm[o]+=w*amp;
  }
}
async function applyAutoTune(buf,mode,onP){
  if(!mode||mode==="off")return buf;
  const sr=buf.sampleRate,len=buf.length,inL=buf.getChannelData(0),inR=buf.numberOfChannels>1?buf.getChannelData(1):inL;
  const winN=Math.max(256,Math.floor(sr*0.036)&~1),hop=winN>>1,win=new Float32Array(winN);
  for(let j=0;j<winN;j++)win[j]=0.5*(1-Math.cos(2*Math.PI*j/(winN-1)));
  const oL=new Float32Array(len),oR=new Float32Array(len),nL=new Float32Array(len),nR=new Float32Array(len);
  const sc=mode==="robot"?C_ROB:C_MAJ,str=mode==="robot"?1.0:(mode==="studio"?0.88:0.68),smK=mode==="robot"?1.0:0.48;
  let sm=1.0,hops=0;
  for(let pos=0;pos<len;pos+=hop){
    const f0=estF0(inL,inR,Math.max(0,pos-(winN>>1)),winN,sr);
    let r=1.0;
    if(f0>0){r=mode==="robot"?Math.max(0.65,Math.min(1.5,130.81*(f0>185?2:1)/f0)):snapRatio(f0,sc,str);}
    sm+=(r-sm)*smK;
    if(mode==="soft"){
      addG(inL,oL,nL,win,pos,sm,0.78);addG(inR,oR,nR,win,pos,sm,0.78);
      addG(inL,oL,nL,win,pos,sm*1.008,0.28);addG(inR,oR,nR,win,pos,sm*0.992,0.28);
    }else if(mode==="studio"){
      addG(inL,oL,nL,win,pos,sm,0.68);addG(inR,oR,nR,win,pos,sm,0.68);
      addG(inL,oL,nL,win,pos,sm*1.498,0.28);addG(inR,oR,nR,win,pos,sm*0.50,0.34);
      addG(inL,oL,nL,win,pos,sm*1.011,0.24);addG(inR,oR,nR,win,pos,sm*0.989,0.24);
    }else{
      addG(inL,oL,nL,win,pos,sm,1.0);addG(inR,oR,nR,win,pos,sm,1.0);
    }
    if(++hops%80===0){if(onP)onP(Math.round((pos/len)*100));await new Promise(rs=>setTimeout(rs,0));}
  }
  const out=getCtx().createBuffer(2,len,sr),dL=out.getChannelData(0),dR=out.getChannelData(1),wC3=2*Math.PI*130.81/sr;
  for(let i=0;i<len;i++){
    let vL=nL[i]>1e-4?oL[i]/nL[i]:inL[i],vR=nR[i]>1e-4?oR[i]/nR[i]:inR[i];
    if(mode==="robot"){
      const car=0.62+0.38*Math.sin(wC3*i)+0.22*Math.sin(wC3*2*i);
      vL=vL*0.45+(vL*car)*0.85;vR=vR*0.45+(vR*car)*0.85;
    }
    dL[i]=Math.max(-0.98,Math.min(0.98,vL));dR[i]=Math.max(-0.98,Math.min(0.98,vR));
  }
  return out;
}
function fastVAD(buf,doGate){
  const sr=buf.sampleRate,len=buf.length,ch=buf.numberOfChannels,win=Math.floor(sr*0.025),fr=Math.ceil(len/win),rms=new Float32Array(fr);
  const s0=buf.getChannelData(0),s1=ch>1?buf.getChannelData(1):null;
  for(let f=0;f<fr;f++){let sm=0,cnt=0,s=f*win,e=Math.min(len,s+win);for(let i=s;i<e;i+=4){const v=s1?(s0[i]+s1[i])*0.5:s0[i];sm+=v*v;cnt++;}rms[f]=Math.sqrt(sm/(cnt||1));}
  const srt=Array.from(rms).sort((a,b)=>a-b),thr=Math.max(0.009,(srt[Math.floor(srt.length*0.18)]||0.002)*1.85),vad=new Float32Array(fr);
  for(let f=0;f<fr;f++)vad[f]=rms[f]>thr?1:0;
  if(!doGate)return{buffer:buf,vad,win};
  const out=getCtx().createBuffer(ch,len,sr);
  for(let c=0;c<ch;c++){
    const inp=buf.getChannelData(c),dst=out.getChannelData(c);let g=1;
    for(let i=0;i<len;i++){let v=inp[i];if(i>0&&Math.abs(v-inp[i-1])>0.55)v=(inp[i-1]+(inp[i+1]||v))*0.5;const tgt=vad[Math.floor(i/win)]?1:0.14;g+=(tgt-g)*(tgt>g?0.025:0.0025);dst[i]=v*g;}
  }
  return{buffer:out,vad,win};
}
function mkKw(sr){
  const A=Math.pow(10,4/40),w1=2*Math.PI*1681.974/sr,c1=Math.cos(w1),al1=Math.sin(w1)/(2*0.707175),sqA=Math.sqrt(A),d1=(A+1)-(A-1)*c1+2*sqA*al1;
  const s1={b0:A*((A+1)+(A-1)*c1+2*sqA*al1)/d1,b1:-2*A*((A-1)+(A+1)*c1)/d1,b2:A*((A+1)+(A-1)*c1-2*sqA*al1)/d1,a1:2*((A-1)-(A+1)*c1)/d1,a2:((A+1)-(A-1)*c1-2*sqA*al1)/d1,z1:0,z2:0};
  const w2=2*Math.PI*38.135/sr,c2=Math.cos(w2),al2=Math.sin(w2)/(2*0.500327),d2=1+al2;
  const s2={b0:(1+c2)/(2*d2),b1:-(1+c2)/d2,b2:(1+c2)/(2*d2),a1:-2*c2/d2,a2:(1-al2)/d2,z1:0,z2:0};
  return[s1,s2];
}
function bq(x,f){const y=f.b0*x+f.z1;f.z1=f.b1*x-f.a1*y+f.z2;f.z2=f.b2*x-f.a2*y;return y;}
function measureLUFS(buf){
  const sr=buf.sampleRate,len=buf.length,ch=buf.numberOfChannels,effSr=sr/2,hop=Math.max(1,Math.floor(effSr*0.1));
  const c0=buf.getChannelData(0),c1=ch>1?buf.getChannelData(1):null,f0=mkKw(effSr),f1=c1?mkKw(effSr):null,hops=[];
  let acc=0,cnt=0,totE=0,nTot=0;
  for(let i=0;i<len;i+=2){
    const k0=bq(bq(c0[i],f0[0]),f0[1]),k1=c1?bq(bq(c1[i],f1[0]),f1[1]):0,e=k0*k0+k1*k1;
    acc+=e;totE+=e;cnt++;nTot++;if(cnt>=hop){hops.push(acc/cnt);acc=0;cnt=0;}
  }
  const blks=[];for(let i=0;i+4<=hops.length;i++){const ms=(hops[i]+hops[i+1]+hops[i+2]+hops[i+3])/4,lu=-0.691+10*Math.log10(ms+1e-12);if(lu>-70)blks.push({ms,lu});}
  if(!blks.length)return -0.691+10*Math.log10((totE/(nTot||1))+1e-12);
  const avg1=blks.reduce((a,b)=>a+b.ms,0)/blks.length,rel=-0.691+10*Math.log10(avg1+1e-12)-10,gt=blks.filter(b=>b.lu>=rel),ls=gt.length?gt:blks;
  return -0.691+10*Math.log10((ls.reduce((a,b)=>a+b.ms,0)/ls.length)+1e-12);
}
function applyMaster(buf,curLufs,target){
  if(!isFinite(curLufs)||curLufs<-60)return buf;
  const sr=buf.sampleRate,len=buf.length,diff=Math.max(-10,Math.min(12,target-curLufs)),gain=Math.pow(10,diff/20),ceil=0.891;
  const c0=buf.getChannelData(0),c1=buf.numberOfChannels>1?buf.getChannelData(1):null,bs=Math.max(1,Math.floor(sr*0.002)),nB=Math.ceil(len/bs),bPk=new Float32Array(nB);
  for(let b=0;b<nB;b++){let pk=0,s=b*bs,e=Math.min(len,s+bs);for(let i=s;i<e;i++){const a=Math.max(Math.abs(c0[i]),c1?Math.abs(c1[i]):0)*gain;if(a>pk)pk=a;}bPk[b]=pk;}
  const soft=v=>{const a=Math.abs(v);return a<=0.86?v:Math.sign(v)*(0.86+0.031*Math.tanh((a-0.86)/0.031));};
  let env=1;
  for(let i=0;i<len;i++){
    const b=(i/bs)|0,ahead=Math.max(bPk[b],bPk[b+1]||0,bPk[b+2]||0,bPk[b+3]||0),tgt=ahead>ceil?(ceil/ahead):1;
    env+=(tgt-env)*(tgt<env?0.016:0.0005);
    const a0=c0[i]*gain,a1=c1?c1[i]*gain:a0,curPk=Math.max(Math.abs(a0),Math.abs(a1));
    if(curPk*env>ceil)env=ceil/curPk;
    c0[i]=soft(a0*env);if(c1)c1[i]=soft(a1*env);
  }
  return buf;
}
async function renderDSP(rawBuf,opt){
  const inSr=rawBuf.sampleRate,outSr=44100,outLen=Math.max(1,Math.ceil(rawBuf.duration*outSr));
  const isMic=opt.source==="mic",needVad=(isMic&&opt.game)||(bgmBuf&&opt.bgmVol>0),prep=needVad?fastVAD(rawBuf,isMic&&opt.game):{buffer:rawBuf,vad:null,win:1};
  const tuned=(opt.tune&&opt.tune!=="off")?await applyAutoTune(prep.buffer,opt.tune,opt.onTuneP):prep.buffer;
  const off=new OfflineAudioContext(2,outLen,outSr),src=off.createBufferSource();src.buffer=tuned;
  let node=src;const pwr=Math.max(0.85,Math.min(1.3,opt.power||1.03)),vib=Math.max(0,Math.min(1,opt.vibra||0.22)),eq=EQP[opt.profile]||EQP.normal;
  if(opt.game||opt.noBot||opt.tune!=="off"){
    const hp=off.createBiquadFilter();hp.type="highpass";hp.frequency.value=eq.hp;hp.Q.value=0.7;
    const wm=off.createBiquadFilter();wm.type="lowshelf";wm.frequency.value=eq.wF;wm.gain.value=eq.wG+(pwr-1)*1.6;
    const pr=off.createBiquadFilter();pr.type="peaking";pr.frequency.value=eq.pF;pr.Q.value=0.85;pr.gain.value=eq.pG+(pwr-1)*1.8;
    const ds=off.createBiquadFilter();ds.type="peaking";ds.frequency.value=6600;ds.Q.value=2.4;ds.gain.value=-2.4;
    const lp=off.createBiquadFilter();lp.type="lowpass";lp.frequency.value=15500;lp.Q.value=0.6;
    const cp=off.createDynamicsCompressor();cp.threshold.value=eq.th;cp.knee.value=26;cp.ratio.value=eq.rt;cp.attack.value=0.014;cp.release.value=0.18;
    node.connect(hp).connect(wm).connect(pr).connect(ds).connect(lp).connect(cp);node=cp;
  }
  const master=off.createGain();master.gain.value=1;
  if(opt.tune==="soft"){
    const air=off.createBiquadFilter();air.type="highshelf";air.frequency.value=8200;air.gain.value=3.2;
    node.connect(air).connect(master);
  }else if(opt.tune==="studio"){
    const air=off.createBiquadFilter();air.type="highshelf";air.frequency.value=7800;air.gain.value=2.8;
    const mrg=off.createChannelMerger(2),dL=off.createDelay();dL.delayTime.value=0.018;const dR=off.createDelay();dR.delayTime.value=0.029;
    const wet=off.createGain();wet.gain.value=0.22;
    node.connect(air).connect(master);air.connect(dL);dL.connect(mrg,0,0);air.connect(dR);dR.connect(mrg,0,1);mrg.connect(wet).connect(master);
  }else if(opt.tune==="robot"){
    const bp=off.createBiquadFilter();bp.type="peaking";bp.frequency.value=1350;bp.Q.value=1.2;bp.gain.value=4.2;
    const d=off.createDelay();d.delayTime.value=0.00764;const fb=off.createGain();fb.gain.value=0.58;
    const dry=off.createGain();dry.gain.value=0.72;const wet=off.createGain();wet.gain.value=0.55;
    node.connect(bp);bp.connect(dry).connect(master);bp.connect(d);d.connect(fb).connect(d);d.connect(wet).connect(master);
  }else if(opt.noBot&&vib>0.05){
    const dry=off.createGain();dry.gain.value=1;const mrg=off.createChannelMerger(2),dL=off.createDelay();dL.delayTime.value=0.011;const dR=off.createDelay();dR.delayTime.value=0.017;
    const rLp=off.createBiquadFilter();rLp.type="lowpass";rLp.frequency.value=2900;const wet=off.createGain();wet.gain.value=0.03*vib;
    node.connect(dry).connect(master);node.connect(dL);dL.connect(mrg,0,0);node.connect(dR);dR.connect(mrg,0,1);mrg.connect(rLp).connect(wet).connect(master);
  }else node.connect(master);
  // Fix #4: Auto-Level RMS + Mid-Scoop 2.5 kHz (-2.5 dB) agar ruang vokal bersih + ducking & fade-out
  if(bgmBuf&&opt.bgmVol>0&&prep.vad){
    const bs=off.createBufferSource();bs.buffer=bgmBuf;bs.loop=true;
    const bEq=off.createBiquadFilter();bEq.type="peaking";bEq.frequency.value=2500;bEq.Q.value=1.0;bEq.gain.value=-2.5;
    const bg=off.createGain(),dur=rawBuf.duration,step=prep.win/inSr,vHi=opt.bgmVol*bgmScale,vLo=vHi*0.26;
    const tIn=Math.min(0.05,dur*0.15),foStart=Math.max(tIn,dur-Math.min(0.35,dur*0.25));
    const initSp=!!(prep.vad[0]||prep.vad[1]);
    bg.gain.setValueAtTime(0.001,0);
    bg.gain.linearRampToValueAtTime(initSp?vLo:vHi,tIn);
    for(let f=2;f<prep.vad.length;f+=3){
      const t=f*step;if(t>=foStart)break;
      bg.gain.linearRampToValueAtTime(prep.vad[f]?vLo:vHi,t);
    }
    if(dur>foStart)bg.gain.linearRampToValueAtTime(0.0001,dur);
    bs.connect(bEq).connect(bg).connect(off.destination);bs.start(0);
  }
  master.connect(off.destination);src.start(0);
  const p1=await off.startRendering();
  try{
    const cur=measureLUFS(p1),target=+(eq.lu+Math.max(-1.5,Math.min(1.5,(pwr-1.03)*5))).toFixed(1),stEl=document.getElementById("gv-st");
    if(stEl)stEl.textContent="Mastering Pass 2 ("+cur.toFixed(1)+" -> "+target+" LUFS · Lookahead -1 dBTP)...";
    W.GVS.dsp.lastLufs={before:+cur.toFixed(1),target};return applyMaster(p1,cur,target);
  }catch(e){return p1;}
}
W.GVS.dsp={getCtx,loadBGM,clearBGM,hasBGM,renderDSP,lastLufs:null};
W.GVS._ok.dsp=1;
})(window);
/* SELESAI: v6-dsp.js */
