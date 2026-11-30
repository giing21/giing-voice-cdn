/* MULAI: v6-ai.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const L=W.GVS.lex,NM=W.GVS.norm;if(!L||!NM)return;
const {trb,dec,LMAP,STYLES,LW}=L,cache=new Map();
const SENT_RE=/(?:[^.!?\n]|\.(?=[a-zA-Z0-9]))+(?:[.!?]+|\.{3})*/g;
const SPK_B=/^\[([a-zA-Z0-9_\s]{1,20})\]\s*:\s*(.+)$/;
const SPK_P=/^(ardi|gadis|pria|wanita|cowok|cewek|host|tamu|narator|sistem|guru|murid|p1|p2|a|b|andrew|ava|kore|puck|fenrir|aoede|charon|zephyr)\s*:\s*(.+)$/i;
const MSP=/^(ardi|pria|cowok|host|tamu|guru|p1|a|andrew|puck|fenrir|charon)$/i;
const URNG=/((?:kilogram|gram|miligram|kuintal|sentimeter|milimeter|meter|kilometer|hektare|mililiter|liter|persen|jam|menit|detik|tahun|bulan|hari|celcius|fahrenheit|watt|volt|hertz|gigabita|megabita|terabita|rupiah|dolar|euro|yen|ringgit|riyal|poundsterling|kali|poin|buah|ekor|orang))\s*-\s*(?=\d|[a-z])/gi;
const ID_AFX=/\b(?:meng|meny|mem|men|ber|ter|per|di)[a-z]{3,}\b|\b[a-z]{3,}(?:nya|kan|lah|kah)\b|\b(?:gak|nggak|udah|banget|dong|sih|kok|aja|gue|gua|aku|kamu|kalian|mereka|kita|hrus|mlas|kureng|btuh)\b/gi;
const DM=[
  ["kamus",/\b(entri|kbbi|sinonim|antonim|akhiran|awalan|apitan)\b|\((?:n|v|a|adv|pron|num|p|ark|cak|ki|kp)\)|~/gi,3],
  ["hukum",/\b(UUD|UU\b|Perpres|Perda|KUHP|KUHPer|Pasal|Ayat|Undang-Undang)\b/gi,3],
  ["medis",/\b(RSUD|Puskesmas|BPJS|mmHg|mg\/dL|resep obat|tekanan darah|dokter|pasien|pengobatan)\b/gi,2],
  ["gamer",/\b(mobile legends|pubg|valorant|genshin|minecraft|roblox|mabar|gacha|push rank|noob|pro player|top up|afk|ggwp|cheater|kill|combo|rank|mvp|clutch|gameplay|hero|skin|meta|build|buff|nerf|savage)\b/gi,2],
  ["digital",/https?:\/\/|www\.|\b(Wi-?Fi|GPS|OTP|QRIS|download|upload|update|online|offline|voucher|refund|link|email|xiaomi|iphone|macbook|samsung|shopee|tiktok|youtube|spotify|netflix)\b/gi,1.5],
  ["daerah",/[\uA980-\uA9DF\u1B80-\u1BBF\u1B00-\u1B7F]|\b(monggo|ojo|piye|matur nuwun|sugeng rawuh|punten|mangga|hatur nuhun|kumaha|aksara jawa|aksara sunda|cerita rakyat|sampurasun)\b/gi,2.5],
  ["code",/\b(function|const|let|var|return|import|console\.log|html|css|python|script|coding)\b|===|!==|=>/gi,2.5],
  ["bola",/\b(bola|skor|score|gol|goal|pertandingan|timnas|liga|babak|penalti|wasit|kiper|striker|jebret|futsal|menang|kemenangan|kalah|imbang|seri|kedudukan|klasemen)\b/gi,2.2],
  ["geografi",/\b(peta|skala|legenda|lintang|bujur|mdpl|demografi|sensus|geosfer|mitigasi|iklim|cuaca|LU|LS|BT|BB)\b/gi,2.5],
  ["ekonomi",/\b(kurs|valuta|neraca|laba rugi|arus kas|inflasi|PDB|APBN|APBD|kuitansi|faktur|bruto|neto|tara|NPWP|UMKM|USD|EUR|JPY)\b/gi,2.5],
  ["sains",/\b(praktikum|percobaan|tabel periodik|unsur kimia|reaksi kimia|taksonomi|H2O|CO2|NaCl|H2SO4)\b/gi,2.5],
  ["math",/\b(aritmatika|aljabar|geometri|statistika|peluang|median|modus|persamaan|pecahan|rumus|matematika|ditambah|dikali|dibagi|dikurangi|berapa hasil)\b|[√∛²³≥≤≠±≈≡∞∑∫∆∈∉∪∩⊂∅∀∃∴∵]|\d+\s*[\^×\*÷=]\s*\d+/gi,2],
  ["coach",/\b(coach|bangkit|disiplin|mental juara|jangan menyerah|strategi tim)\b/gi,2.2],
  ["genz",/\b(healing|overthinking|bestie|literally|red flag|green flag|ghosting|cringe|flexing|vibes?|yapping|delulu|fomo|slay|ytta|ygy|tbl|wkwk\w*|salfok|mager|gabut|baper|bucin|kagak|nyokap|bokap|kureng)\b/gi,2],
  ["negosiasi",/\b(tawar|menawar|kesepakatan|sepakat|marilah|ayo kita|persuasi|argumentasi)\b/gi,2],
  ["prosedur",/\b(langkah-langkah|alat dan bahan|cara membuat|prosedur|tutorial|pertama|kedua|selanjutnya|panduan)\b/gi,2],
  ["eksposisi",/\b(proses terjadinya|fenomena alam|disebabkan oleh|eksplanasi|eksposisi|hasil observasi)\b/gi,2],
  ["narasi",/\b(dahulu kala|suatu hari|fabel|hikayat|novel|cerpen|fantasi|kisah|dongeng)\b/gi,2],
  ["deskripsi",/\b(menggambarkan|pemandangan|berwarna|suasana|aroma|deskripsi)\b/gi,2],
  ["mc",/\b(selamat datang|hadirin|pemirsa|panggung|tepuk tangan)\b/gi,2],
  ["creator",/\b(jangan skip|simak penjelasannya|halo guys|balik lagi|fyp|subscribe|spill|review|unboxing|keranjang kuning|promo|diskon|buruan)\b|!!/gi,2],
  ["drama",/\b(maafkan aku|kenapa kamu|berkhianat|air mata|rahasia besar|luka ini)\b/gi,2],
  ["singer",/\b(lirik|bernyanyi|melodi|reff|nyanyi)\b/gi,2],
  ["berita",/\b(dilaporkan|berdasarkan|resmi|pemerintah|berita|iklan|Yang terhormat)\b/gi,2]
];
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"{}");if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){return{};}}
const kb={
  get:()=>ls("gvs_kb2"),
  learn(t,dom){const d=ls("gvs_kb2");d.w=d.w||{};d.last=dom||d.last||"normal";(t.toLowerCase().match(/[a-z]{3,}/g)||[]).slice(0,40).forEach(w=>{d.w[w]=(d.w[w]||0)+1;});const ks=Object.keys(d.w);if(ks.length>120)ks.sort((a,b)=>d.w[b]-d.w[a]).slice(120).forEach(k=>delete d.w[k]);ls("gvs_kb2",d);},
  clear(){ls("gvs_kb2",null);cache.clear();}
};
const mem={
  get:()=>ls("gvs_mem2"),
  setPref(p){const m=ls("gvs_mem2");m.p=Object.assign(m.p||{},p);ls("gvs_mem2",m);cache.clear();},
  pushHist(it){const m=ls("gvs_mem2");m.h=(m.h||[]).filter(x=>x.txt!==it.txt);m.h.unshift(it);if(m.h.length>6)m.h.length=6;ls("gvs_mem2",m);},
  clear(){ls("gvs_mem2",null);kb.clear();}
};
function parseSpk(ln){
  const m=ln.match(SPK_B)||ln.match(SPK_P);if(!m)return null;
  const raw=m[1].trim(),k=raw.toLowerCase(),bd=m[2].trim().replace(/^["'“]+|["'”]+$/g,"");
  const ch=W.GVS.norm15&&W.GVS.norm15.CHARS[k];
  return{spk:k,gen:ch?ch.g:(MSP.test(k)?"M":"F"),lbl:ln[0]==="["?"["+raw+"]":raw,body:bd,cdr:ch?ch.dr:0,cdp:ch?ch.dp:0};
}
function dLang(t){
  if(/[\u3040-\u30ff]/.test(t))return"ja";if(/[\uac00-\ud7af]/.test(t))return"ko";
  if(/[\u0600-\u06ff]/.test(t))return"ar";if(/[\u0900-\u097f]/.test(t))return"hi";
  if(/[\u0e00-\u0e7f]/.test(t))return"th";if(/[\u0400-\u04ff]/.test(t))return"ru";
  if(/[\u4e00-\u9fff]/.test(t))return"zh";
  if(/[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i.test(t))return"vi";
  const sc={};Object.keys(LW).forEach(k=>{sc[k]=(t.match(LW[k])||[]).length;});
  sc.id=(sc.id||0)+((t.match(ID_AFX)||[]).length*0.75);
  if(W.GVS.vdb)W.GVS.vdb.scoreLang(t,sc);
  let best="id",top=sc.id||0;Object.keys(sc).forEach(k=>{if(k!=="id"&&sc[k]>=2&&sc[k]>top+1.8){top=sc[k];best=k;}});
  return best;
}
function scoreDoms(t,votes){
  let best="",top=0;
  for(let i=0;i<DM.length;i++){const m=t.match(DM[i][1]);if(m&&m.length){const pts=m.length*DM[i][2];if(votes)votes[DM[i][0]]=(votes[DM[i][0]]||0)+pts;if(pts>top){top=pts;best=DM[i][0];}}}
  if(W.GVS.vdb&&votes){const vd=W.GVS.vdb.scoreDom(t,votes);if(!best&&vd)best=vd;}
  return best;
}
function dVerb(t){
  if(/\b(menambah|menambahkan|ditambah|tambah|total|jumlah)\b/i.test(t))return"add";
  if(/\b(mengurangi|dikurangi|kurangi|kurang|selisih|sisa|dipotong)\b/i.test(t))return"sub";
  if(/\b(membagi|dibagi|bagi rata)\b/i.test(t))return"div";
  if(/\b(mengalikan|dikali|kalikan|lipat)\b/i.test(t))return"mul";return"";
}
function vW(x){return/^\d+(?:,\d+)?$/.test(x)?dec(x):x;}
function reasonCl(c,lang,st){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  const ld=scoreDoms(c,st.votes),vb=dVerb(c),eq=/=/.test(c);
  const sc=/\b(skor|score|kedudukan|menang|kemenangan|kalah|imbang|seri|gol|lawan|vs)\b/i.test(c);
  const rt=/\b(rasio|skala|perbandingan|resolusi|aspek)\b/i.test(c);
  const mt=eq||/[√∛²³≥≤≠±^]/.test(c)||/\b(hitung|dihitung|rumus|matematika|hasilnya|selisih|dikurangi|sisa|pecahan)\b/i.test(c);
  const pv=/^\s*(?:,|;)?\s*\b(tapi|tetapi|namun|sedangkan|padahal|but|however)\b/i.test(c);
  if(ld)st.dom=ld;if(sc)st.sub="skor";else if(rt)st.sub="ratio";else if((pv&&mt)||ld==="math")st.sub="math";
  if(lang==="id"){
    r(/\b(tdk|gak|ga|nggak|ngak|gk)\b/gi,/^(kamus|hukum|medis|math|berita|prosedur|sains|geografi|ekonomi|eksposisi|code)$/.test(st.dom)?"tidak":"enggak");
    r(URNG,"$1 sampai ");
    r(/\b(usia|umur|berat|tinggi|menit|detik|hari|bulan|tahun|kelas|level|nomor|bab|halaman|pukul|jam)\s+(\d+(?:,\d+)?)\s*-\s*(\d+(?:,\d+)?)\b/gi,"$1 $2 sampai $3");
    if(rt||st.sub==="ratio")r(/\b(\d+)\s*:\s*(\d+)\b/g,(_,a,b)=>trb(a)+" banding "+trb(b));
    if(/\b(rating|nilai|bintang|tahap|bagian)\b/i.test(c))r(/\b(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)\b/g,"$1 dari $2");
    r(/(\d+(?:,\d+)?)\s*%/g,(_,n)=>dec(n)+" persen");r(/±\s*(\d+(?:,\d+)?)/g,(_,n)=>"kurang lebih "+dec(n));r(/±\s*/g,"kurang lebih ");
    r(/∛\s*(\d+)/g,(_,n)=>"akar pangkat tiga dari "+trb(n));r(/√\s*(\d+)/g,(_,n)=>"akar kuadrat dari "+trb(n));
    r(/(\d+|[a-zA-Z])\s*(?:²|\^2)\b/g,(_,a)=>vW(a)+" kuadrat");r(/(\d+|[a-zA-Z])\s*(?:³|\^3)\b/g,(_,a)=>vW(a)+" pangkat tiga");
    r(/(\d+|[a-zA-Z])\s*\^\s*(\d+|[a-zA-Z])/g,(_,a,b)=>vW(a)+" pangkat "+vW(b));
    r(/\s*(?:>=|≥)\s*/g," lebih besar dari atau sama dengan ");r(/\s*(?:<=|≤)\s*/g," lebih kecil dari atau sama dengan ");
    r(/\s*(?:!=|≠)\s*/g," tidak sama dengan ");r(/\s+>\s+/g," lebih besar dari ");r(/\s+<\s+/g," lebih kecil dari ");
    r(/\b(\d+)[ \t]+(\d+)\s*\/\s*(\d+)\b/g,(_,w,a,b)=>trb(w)+" "+(a==="1"&&b==="4"?"seperempat":a==="1"&&b==="2"?"setengah":trb(a)+" per "+trb(b)));
    if(!eq)r(/\b(\d{1,2})\/(\d{1,2})\b/g,(m,a,b)=>{const ai=+a,bi=+b;return(ai>0&&bi>1&&ai<bi&&bi<=20)?(ai===1&&bi===2?"setengah":trb(ai)+" per "+trb(bi)):m;});
    for(let k=0;k<3;k++){
      r(/(\d+(?:,\d+)?)\s*\+\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+((vb==="add"||mt||st.dom==="math"||/\bpoin\b/i.test(c))?" ditambah ":" plus ")+dec(b));
      r(/(\d+(?:,\d+)?)\s*[×\*]\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+" dikali "+dec(b));
      r(/(\d+(?:,\d+)?)\s*÷\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+" dibagi "+dec(b));
      if(mt||st.dom==="math"||vb==="mul")r(/(\d+(?:,\d+)?)\s*x\s*(\d+(?:,\d+)?)/gi,(_,a,b)=>dec(a)+" dikali "+dec(b));
      if(mt||st.dom==="math"||vb==="div")r(/(\d+(?:,\d+)?)\s*[:\/]\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+" dibagi "+dec(b));
    }
    if(eq)r(/\s*=\s*(\d+(?:,\d+)?)/g,(_,n)=>" sama dengan "+dec(n));if(eq)r(/\s*=\s*/g,st.dom==="kamus"?" bersinonim dengan ":" sama dengan ");
    if(eq||vb==="sub"||(mt&&!sc&&st.sub!=="skor")){for(let k=0;k<3;k++)r(/(\d+(?:,\d+)?)\s*-\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+" dikurangi "+dec(b));}
    else if(sc||st.sub==="skor")r(/\b(\d{1,2})\s*[-:]\s*(\d{1,2})\b/g,(_,a,b)=>trb(a)+" "+trb(b));
    else if(st.dom==="math"){for(let k=0;k<3;k++)r(/(\d+(?:,\d+)?)\s*-\s*(\d+(?:,\d+)?)/g,(_,a,b)=>dec(a)+" dikurangi "+dec(b));}
    else r(/\b(\d+(?:,\d+)?)\s*-\s*(\d+(?:,\d+)?)\b/g,(_,a,b)=>dec(a)+" sampai "+dec(b));
    r(/\b(\d+),(\d+)\b/g,(_,a,b)=>dec(a+","+b));r(/(\d+)\s*[x×]\b/gi,"$1 kali");r(/([a-zA-Z0-9])\+(?!\d)/g,"$1 plus");
  }
  try{r(new RegExp("[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]","gu"),"");}catch(e){}
  return{c,f};
}
const RM={xslow:-0.3,slow:-0.2,fast:0.18,xfast:0.3};
// Pecah aman kalimat tunggal > 580 karakter di koma/spasi (anti terpotong batas server 1800 karakter)
function splitLong(s,max){
  if(s.length<=max)return[s];
  const out=[];let rest=s.trim();
  while(rest.length>max){
    let cut=rest.lastIndexOf(",",max);
    if(cut<max*0.5)cut=rest.lastIndexOf(" ",max);
    if(cut<max*0.3)cut=max;
    out.push(rest.slice(0,cut+1).trim());
    rest=rest.slice(cut+1).trim();
  }
  if(rest)out.push(rest);
  return out;
}
function mkSegs(items,gap){
  const segs=[],bSegs=[];
  items.forEach(o=>{
    o.t.split(/(⟦BR:\d+⟧|⟦PR:[a-z]+\|[^⟧]+⟧)/).filter(Boolean).forEach(pt=>{
      const bm=pt.match(/^⟦BR:(\d+)⟧$/);if(bm){if(segs.length){segs[segs.length-1].gap=+bm[1];segs[segs.length-1].brk=1;}return;}
      const pm=pt.match(/^⟦PR:([a-z]+)\|([^⟧]+)⟧$/),rawTx=(pm?pm[2]:pt).trim(),rm=pm?(RM[pm[1]]||0):0;if(!rawTx)return;
      const dr=+((o.dr||0)+rm).toFixed(2),dp=+(o.dp||0).toFixed(2),gd=o.gd||0,gp=(o.spk?Math.max(gap,210):140)+gd;
      splitLong(rawTx,580).forEach(tx=>{
        bSegs.push({t:tx,dr,dp,gap:gp,spk:o.spk||"",gen:o.gen||""});
        const ls=segs[segs.length-1];
        if(ls&&!ls.brk&&ls.spk===(o.spk||"")&&ls.dr===dr&&ls.dp===dp&&ls.gd===0&&gd===0&&(ls.t.length+tx.length)<620)ls.t+=" "+tx;
        else segs.push({t:tx,dr,dp,gap:gp,gd,brk:0,spk:o.spk||"",gen:o.gen||""});
      });
    });
  });
  return{segs,bSegs};
}
function cleanPrv(s){return s.replace(/⟦EM:[A-Z]⟧/g,"").replace(/⟦BR:(\d+)⟧/g,"[jeda $1ms]").replace(/⟦PR:[a-z]+\|([^⟧]+)⟧/g,"$1").replace(/\s+/g," ").trim();}
function analyze(raw,fixOn,antiBot,forced){
  const t0=performance.now(),mp=ls("gvs_mem2").p||{},VDB=W.GVS.vdb,CP=W.GVS.copilot;
  const ck=raw+"|"+(fixOn?1:0)+"|"+(forced||"auto")+"|"+(mp.rOff||0)+"|"+(mp.pOff||0)+"|"+(VDB?VDB.ver():0);
  if(cache.has(ck))return cache.get(ck);
  const lang=dLang(raw),kbD=ls("gvs_kb2"),EX=W.GVS.normExt,N5=W.GVS.norm5,N7=W.GVS.norm7,N11=W.GVS.norm11,N15=W.GVS.norm15;
  const lines=raw.split(/\n+/).map(x=>x.trim()).filter(Boolean),isDialog=lines.some(ln=>!!parseSpk(ln));
  const st={dom:(forced&&forced!=="auto")?forced:"",sub:"",votes:{},hw:""};
  if(raw.trim().length<=14&&!scoreDoms(raw,null)&&kbD.last)st.dom=kbD.last;
  let fixes=0;const out=[],prvLines=[],cpFixes=[];
  lines.forEach(ln=>{
    const dm=parseSpk(ln),spk=dm?dm.spk:"",gen=dm?dm.gen:"",cdr=dm?dm.cdr:0,cdp=dm?dm.cdp:0;
    let body=dm?dm.body:ln;const rawD=scoreDoms(body,st.votes);if(rawD)st.dom=rawD;
    if(fixOn){
      if(N15){const h=N15.pre15(body,lang);body=h.c;fixes+=h.f;}
      if(EX){const a=EX.applyPre(body,lang);body=a.c;fixes+=a.f;}
      if(N5){const b=N5.apply5(body,lang);body=b.c;fixes+=b.f;}
      if(N7){const g=N7.apply7(body,lang,st);body=g.c;fixes+=g.f;}
      const c=NM.normalizeBase(body,lang);body=c.c;fixes+=c.f;
    }
    const lineOut=[];
    (body.match(SENT_RE)||[body]).map(x=>x.trim()).filter(Boolean).forEach(rs=>{
      if(st.sub==="skor"&&rs.length>22&&!/^\s*\d{1,2}\s*[-:]\s*\d{1,2}/.test(rs)&&!/\b(skor|score|gol|bola|menang|kalah|imbang|seri|kedudukan|lawan|vs)\b/i.test(rs))st.sub="";
      const emo=N15?N15.detectEmo(rs):{dr:0,dp:0,gd:0};rs=rs.replace(/\s*⟦EM:[A-Z]⟧/g,"");
      const cls=rs.split(/(?=[,;])|(?=\s+\b(?:tapi|tetapi|namun|sedangkan|padahal|but|however)\b)/i);
      let b="";
      cls.forEach(cl=>{
        if(!cl)return;if(/^\s*[,;]\s*$/.test(cl)){b+=cl;return;}
        let cur=cl;
        if(fixOn){
          if(VDB){const v=VDB.applyVocab(cur);cur=v.c;fixes+=v.f;}
          if(CP){const cp=CP.fixClause(cur,lang,cpFixes);cur=cp.c;fixes+=cp.f;}
          if(N11){const h11=N11.apply11(cur,lang,rs);cur=h11.c;fixes+=h11.f;}
          if(N15){const m15=N15.apply15(cur,lang);cur=m15.c;fixes+=m15.f;}
          const rc=reasonCl(cur,lang,st);cur=rc.c;fixes+=rc.f;
        }
        b+=cur;
      });
      if(fixOn&&EX){const p3=EX.applyPost(b,lang);b=p3.c;fixes+=p3.f;}
      b=b.replace(/\?{2,}/g,"?").replace(/!{2,}/g,"!").replace(/\s+([,.;:!?])/g,"$1").replace(/\s+/g," ").trim();
      if(b){out.push({t:b,spk,gen,dr:+(cdr+(emo.dr||0)).toFixed(2),dp:+(cdp+(emo.dp||0)).toFixed(2),gd:emo.gd||0});lineOut.push(cleanPrv(b));}
    });
    if(lineOut.length)prvLines.push((dm?dm.lbl+": ":"")+lineOut.join(" "));
  });
  const top=Object.keys(st.votes).sort((a,b)=>st.votes[b]-st.votes[a])[0]||st.dom||"normal";
  const key=(forced&&forced!=="auto"&&STYLES[forced])?forced:top,cfg=STYLES[key]||STYLES.normal;
  const rO=forced&&forced!=="auto"?0:Math.max(-0.2,Math.min(0.2,+mp.rOff||0)),pO=forced&&forced!=="auto"?0:Math.max(-0.2,Math.min(0.2,+mp.pOff||0));
  const rate=+(Math.max(0.6,Math.min(1.6,cfg.rt+rO))).toFixed(2),pitch=+(Math.max(0.6,Math.min(1.6,cfg.pt+pO))).toFixed(2);
  const built=mkSegs(out,cfg.gp),previewText=isDialog?prvLines.join("\n"):prvLines.join(" ");
  const res={lang,langName:LMAP[lang]||lang.toUpperCase(),type:{name:isDialog?"Dialog Multi-Karakter":cfg.n,rate:cfg.rt,pitch:cfg.pt,style:cfg.st,key},rate,pitch,power:cfg.pw,vibra:cfg.vb,tune:cfg.tn,profile:cfg.pf,text:built.segs.map(x=>x.t).join(" "),previewText,isDialog,fixes,cpFixes,segs:built.segs,bSegs:built.bSegs,chunks:built.bSegs.map(x=>x.t),ms:(performance.now()-t0).toFixed(1),ctxDomain:key};
  if(cache.size>35)cache.clear();cache.set(ck,res);return res;
}
function fromEdited(txt,base){
  const N15=W.GVS.norm15,lines=txt.split(/\n+/).map(x=>x.trim()).filter(Boolean),items=[];let dlg=false;
  lines.forEach(ln=>{
    let body=ln.replace(/\[jeda\s+(\d+)\s*ms\]/gi,"⟦BR:$1⟧").replace(/<break\s+time=["'](\d+)ms["']\s*\/?>/gi,"⟦BR:$1⟧");
    const dm=parseSpk(body);if(dm){dlg=true;body=dm.body;}
    (body.match(SENT_RE)||[body]).map(x=>x.trim()).filter(Boolean).forEach(s=>{
      const emo=N15?N15.detectEmo(s):{dr:0,dp:0,gd:0};
      items.push({t:s,spk:dm?dm.spk:"",gen:dm?dm.gen:"",dr:(dm?dm.cdr:0)+(emo.dr||0),dp:(dm?dm.cdp:0)+(emo.dp||0),gd:emo.gd||0});
    });
  });
  const built=mkSegs(items,185);
  return Object.assign({},base,{text:built.segs.map(x=>x.t).join(" "),previewText:txt,isDialog:dlg,segs:built.segs,bSegs:built.bSegs,chunks:built.bSegs.map(x=>x.t)});
}
W.GVS.ai={LMAP,STYLES,analyze,fromEdited,mem,kb};
W.GVS._ok.ai=1;
})(window);
/* SELESAI: v6-ai.js */
