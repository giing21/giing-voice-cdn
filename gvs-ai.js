/* === 3I: Database Kosakata Auto-Belajar + Memori Copilot (W.GVS.vdb) === */
(function(W){"use strict";
W.GVS=W.GVS||{};
const KEY="gvs_vdb1",MAX_W=600;
const STOP=new Set("yang,dan,di,ke,dari,ini,itu,untuk,dengan,tidak,saya,kamu,kita,mereka,bisa,pada,juga,atau,karena,sudah,belum,ada,akan,jadi,kalau,tapi,sama,lebih,sangat,oleh,dalam,sebagai,adalah,buat,bikin,lagi,mau,aja,aku,gue,gua,dia,nya,apa,siapa,kapan,dimana,kenapa,gimana,bagaimana,semua,banyak,sedikit,hari,waktu,tahun,bulan,orang,kata,teks,suara,the,and,is,are,to,of,in,for,with,you,this,that,have,from,not,can,will".split(","));
let _ver=1,_rules=null,_validCache=null;

function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"{}");return d&&d.w?d:{w:{}};}catch(e){return{w:{}};}}
function save(d){
  const ks=Object.keys(d.w);
  if(ks.length>MAX_W){
    ks.sort((a,b)=>((d.w[b].s?100:0)+(d.w[b].c||0))-((d.w[a].s?100:0)+(d.w[a].c||0)))
      .slice(MAX_W).forEach(k=>delete d.w[k]);
  }
  try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}
  _ver++;_rules=null;_validCache=null;
}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function getRules(){
  if(_rules)return _rules;
  const d=load();
  _rules=Object.keys(d.w).filter(k=>d.w[k]&&d.w[k].s&&!d.w[k].ctx)
    .sort((a,b)=>b.length-a.length)
    .map(k=>[new RegExp("\\b"+esc(k)+"\\b","gi"),d.w[k].s]);
  return _rules;
}
function getValidWords(){
  if(_validCache)return _validCache;
  const d=load(),out=[];
  Object.keys(d.w).forEach(k=>{
    const it=d.w[k];
    if(!it)return;
    if(!it.s&&k.length>=3&&/^[a-z]+$/.test(k))out.push(k);
    if(it.s&&/^[a-z]{3,}$/.test(it.s))out.push(it.s);
  });
  _validCache=Array.from(new Set(out));
  return _validCache;
}
function hasWord(w){const d=load();return !!(d.w[w]&&!d.w[w].s&&(d.w[w].c||0)>=2);}
function applyVocab(c){
  const rs=getRules();if(!rs.length)return{c,f:0};
  let f=0;
  for(let i=0;i<rs.length;i++){const b=c;c=c.replace(rs[i][0],rs[i][1]);if(b!==c)f++;}
  return{c,f};
}
function scoreDom(t,votes){
  const d=load(),ws=t.toLowerCase().match(/[a-z]{3,}/g)||[];
  let best="",top=0;
  ws.forEach(w=>{
    const it=d.w[w];
    if(it&&it.d&&it.d!=="normal"&&(it.c||0)>=2){
      votes[it.d]=(votes[it.d]||0)+0.8;
      if(votes[it.d]>top){top=votes[it.d];best=it.d;}
    }
  });
  return best;
}
function scoreLang(t,sc){
  const d=load(),ws=t.toLowerCase().match(/[a-z]{3,}/g)||[];
  ws.forEach(w=>{const it=d.w[w];if(it&&it.l&&(it.c||0)>=2)sc[it.l]=(sc[it.l]||0)+0.6;});
}
function learnDiff(autoTxt,edTxt,d,dom,lang){
  let taught=0;if(!autoTxt||!edTxt||autoTxt.trim()===edTxt.trim())return 0;
  const aL=autoTxt.split(/\n+/),bL=edTxt.split(/\n+/);
  for(let li=0;li<Math.min(aL.length,bL.length);li++){
    const a=aL[li].trim().split(/\s+/),b=bL[li].trim().split(/\s+/);
    let p=0,q=0;
    while(p<a.length&&p<b.length&&a[p].toLowerCase()===b[p].toLowerCase())p++;
    while(q<a.length-p&&q<b.length-p&&a[a.length-1-q].toLowerCase()===b[b.length-1-q].toLowerCase())q++;
    const aM=a.slice(p,a.length-q),bM=b.slice(p,b.length-q);
    if(aM.length>=1&&aM.length<=2&&bM.length>=1&&bM.length<=5){
      const src=aM.join(" ").replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g,"").toLowerCase();
      const tgt=bM.join(" ").replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g,"");
      if(src.length>=2&&/[a-z]/.test(src)&&tgt&&src!==tgt.toLowerCase()){
        const prev=d.w[src]||{c:0,d:dom||"normal",l:lang||"id",s:""};
        prev.c=(prev.c||0)+2;prev.s=tgt;prev.ctx=0;if(dom)prev.d=dom;if(lang)prev.l=lang;
        d.w[src]=prev;taught++;
      }
    }
  }
  return taught;
}
function learn(raw,autoPrv,edPrv,dom,lang,cpFixes){
  if(!raw||!raw.trim())return{added:0,taught:0,cpSaved:0};
  const d=load();let added=0,taught=0,cpSaved=0;
  if(edPrv)taught=learnDiff(autoPrv,edPrv,d,dom,lang);
  // Auto-save hasil deteksi AI Copilot (misal hrus->harus, kureng->kurang, btuh->butuh) ke database memori
  if(cpFixes&&cpFixes.length){
    cpFixes.forEach(cf=>{
      if(!cf||!cf.src||!cf.to)return;
      const k=cf.src.toLowerCase(),t=cf.to.toLowerCase();
      if(cf.saveRule){
        const ex=d.w[k];
        if(!ex||!ex.s){d.w[k]={c:(ex?ex.c:0)+2,d:dom||"normal",l:lang||"id",s:cf.to,cp:1};cpSaved++;}
        else ex.c=(ex.c||0)+1;
      }
      if(!STOP.has(t)&&!d.w[t]){d.w[t]={c:2,d:dom||"normal",l:lang||"id",s:""};added++;}
    });
  }
  const prvSet=new Set((autoPrv||"").toLowerCase().match(/[a-z]{3,24}/g)||[]);
  const rawW=raw.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/g,"").toLowerCase().match(/\b[a-z]{3,24}\b/g)||[];
  rawW.slice(0,80).forEach(w=>{
    if(STOP.has(w)||/^([a-z])\1+$/.test(w))return;
    if(prvSet.size&&!prvSet.has(w))return;
    const ex=d.w[w];
    if(!ex){d.w[w]={c:1,d:dom||"normal",l:lang||"id",s:""};added++;}
    else{ex.c=(ex.c||0)+1;if(dom&&dom!=="normal"&&ex.d==="normal")ex.d=dom;}
  });
  if(added||taught||cpSaved||rawW.length)save(d);
  refreshUI();
  return{added,taught,cpSaved};
}
function addManual(word,say,dom,lang){
  const k=String(word||"").trim().toLowerCase(),s=String(say||"").trim();
  if(k.length<2)return false;
  const d=load(),ex=d.w[k]||{c:1,d:dom||"normal",l:lang||"id",s:""};
  ex.c=Math.max(2,(ex.c||0)+1);ex.s=s;ex.ctx=0;if(dom)ex.d=dom;if(lang)ex.l=lang;
  d.w[k]=ex;save(d);refreshUI();return true;
}
function stats(){
  const d=load(),ks=Object.keys(d.w);
  return{total:ks.length,custom:ks.filter(k=>d.w[k]&&d.w[k].s).length};
}
function clear(){try{localStorage.removeItem(KEY);}catch(e){}_ver++;_rules=null;_validCache=null;refreshUI();}
function exportJSON(){
  const b=new Blob([JSON.stringify(load(),null,2)],{type:"application/json"});
  const u=URL.createObjectURL(b),a=document.createElement("a");
  a.href=u;a.download="kamus-ai-giing.json";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},500);
}
function refreshUI(){
  const el=document.getElementById("gv-vdb-st");
  if(!el)return;const s=stats();
  el.textContent="Memori AI Copilot: "+s.total+" kata ("+s.custom+" koreksi tersimpan)";
}
function mountUI(onUpdate){
  const box=document.getElementById("gv-prv-box");
  if(!box||document.getElementById("gv-vdb-bar"))return refreshUI();
  const d=document.createElement("div");d.id="gv-vdb-bar";
  d.style.cssText="margin-top:7px;padding-top:7px;border-top:1px dashed #7dd3fc;font-size:11px";
  d.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px"><strong id="gv-vdb-st" style="color:#0369a1">Memori AI Copilot: 0 kata</strong><div><button type="button" id="gv-vdb-exp" style="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;border-radius:5px;padding:2px 7px;font-size:10px;font-weight:700;cursor:pointer;margin-right:4px">Ekspor</button><button type="button" id="gv-vdb-clr" class="gv-mbtn">Hapus</button></div></div>'+
    '<div style="display:flex;gap:5px;flex-wrap:wrap"><input id="gv-vdb-w" class="gv-in" style="flex:1;min-width:95px;padding:5px 7px" placeholder="Kata (mis. hrus / kincan)"><input id="gv-vdb-s" class="gv-in" style="flex:1;min-width:110px;padding:5px 7px" placeholder="Perbaikan (mis. harus)"><button type="button" id="gv-vdb-add" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer">+Simpan</button></div>';
  box.appendChild(d);
  document.getElementById("gv-vdb-add").onclick=()=>{
    const w=document.getElementById("gv-vdb-w"),s=document.getElementById("gv-vdb-s");
    if(addManual(w.value,s.value)){w.value="";s.value="";if(onUpdate)onUpdate("Kosakata disimpan ke Memori AI!");}
  };
  document.getElementById("gv-vdb-exp").onclick=exportJSON;
  document.getElementById("gv-vdb-clr").onclick=()=>{clear();if(onUpdate)onUpdate("Memori AI dikosongkan.");};
  refreshUI();
}
W.GVS.vdb={applyVocab,scoreDom,scoreLang,learn,addManual,stats,clear,mountUI,getValidWords,hasWord,ver:()=>_ver};
})(window);

/* === 3J: Mesin AI Copilot Koreksi Typo, Hilang Vokal & Konteks (W.GVS.copilot) === */
(function(W){"use strict";
// 1. Kata typo ambigu (dipilih otomatis berdasarkan konteks kalimat!)
const CTX_MAP={
  mlas:{re:/\b(wajah|muka|tatapan|ekspresi|kasihan|sedih|suara|nangis|menangis|memelas|kucing|mata|meminta|ngemis|iba)\b/i,y:"melas",n:"malas"},
  mls:{re:/\b(wajah|muka|tatapan|ekspresi|kasihan|sedih|suara|nangis|menangis|memelas|kucing|mata|meminta|ngemis|iba)\b/i,y:"melas",n:"malas"},
  bkn:{re:/\b(jangan|mau|sedang|lagi|cara|tutorial|bisa|pengen|sudah|udah|konten|video|kue|kopi|ribut|masalah|pusing|kacau|malu|capek|kaget|rusak|senang|sedih|marah)\b/i,y:"bikin",n:"bukan"},
  blg:{re:/\b(bolong|bocor|lubang|ban|celana|baju|gigi)\b/i,y:"bolong",n:"bilang"},
  blng:{re:/\b(bolong|bocor|lubang|ban|celana|baju|gigi)\b/i,y:"bolong",n:"bilang"},
  sng:{re:/\b(siang|panas|terik|makan|tidur|hari)\b/i,y:"siang",n:"senang"}
};
// 2. Kamus koreksi cepat kata hilang vokal & typo sehari-hari Indonesia
const TYPO_MAP={
  hrus:"harus",hrs:"harus",hrusnya:"harusnya",kureng:"kurang",krng:"kurang",krg:"kurang",
  btuh:"butuh",bth:"butuh",bngt:"banget",bgtt:"banget",bgtu:"begitu",gtu:"begitu",
  bsa:"bisa",bwa:"bawa",byk:"banyak",bnyk:"banyak",cma:"cuma",cpt:"cepat",cpet:"cepat",
  dkt:"dekat",dpt:"dapat",dgr:"dengar",dnger:"dengar",dtg:"datang",dtng:"datang",
  gmna:"gimana",gimna:"gimana",hri:"hari",jgn:"jangan",jln:"jalan",jwb:"jawab",
  kbr:"kabar",kcl:"kecil",klau:"kalau",kmarin:"kemarin",knpa:"kenapa",krja:"kerja",krj:"kerja",
  ksh:"kasih",ksih:"kasih",ktmu:"ketemu",ktm:"ketemu",kyk:"kayak",kyak:"kayak",
  lgi:"lagi",lht:"lihat",liat:"lihat",lma:"lama",lpa:"lupa",mkn:"makan",mkan:"makan",
  mlm:"malam",mna:"mana",mngkin:"mungkin",mgkn:"mungkin",mungkni:"mungkin",msh:"masih",msih:"masih",
  mslh:"masalah",nnti:"nanti",ntar:"nanti",ntr:"nanti",ngrti:"mengerti",orng:"orang",
  pcr:"pacar",pgi:"pagi",pkai:"pakai",pke:"pakai",plg:"pulang",plng:"pulang",
  pgn:"pengen",pngen:"pengen",prgi:"pergi",prg:"pergi",prlu:"perlu",prl:"perlu",prnh:"pernah",
  psn:"pesan",psti:"pasti",pnya:"punya",pny:"punya",rmh:"rumah",sbr:"sabar",sdg:"sedang",sdng:"sedang",
  sdkt:"sedikit",skg:"sekarang",skt:"sakit",slh:"salah",sll:"selalu",sllu:"selalu",
  smg:"semoga",smga:"semoga",smua:"semua",smw:"semua",sndiri:"sendiri",sndri:"sendiri",
  sngat:"sangat",sgt:"sangat",sntai:"santai",sprti:"seperti",spti:"seperti",ssah:"susah",ssh:"susah",
  stuju:"setuju",syang:"sayang",syg:"sayang",tkt:"takut",tlg:"tolong",tlng:"tolong",
  tmn:"teman",temen:"teman",tmpat:"tempat",tmpt:"tempat",tnya:"tanya",tpi:"tapi",
  trnyata:"ternyata",trnyt:"ternyata",trs:"terus",trus:"terus",ttg:"tentang",ttp:"tetap",
  untk:"untuk",wkt:"waktu",wktu:"waktu",ykn:"yakin",bnr:"benar",bener:"benar",
  gmpng:"gampang",mnding:"mending",psing:"pusing",lpr:"lapar",cpk:"capek",kngn:"kangen",
  sneng:"senang",karna:"karena",krna:"karena",sebelom:"sebelum",sblm:"sebelum",
  smngt:"semangat",smngat:"semangat",bljr:"belajar",bljar:"belajar",bntu:"bantu",
  pntr:"pintar",pnter:"pintar",trmksh:"terima kasih",mksh:"makasih",mksih:"makasih",
  bsok:"besok",dlu:"dulu",sma:"sama",dri:"dari",tidk:"tidak",tdak:"tidak",enggka:"enggak",
  bnyak:"banyak",skrang:"sekarang",sekarnag:"sekarang",sgtu:"segitu",gitu:"begitu",bgt:"banget"
};
// 3. Kamus inti kata baku Indonesia (target algoritma Skeleton Konsonan & Fuzzy Jarak-1)
const CORE="harus,malas,melas,kurang,butuh,belajar,bantu,bangun,kerja,makan,minum,tidur,jalan,pulang,pergi,datang,masuk,keluar,duduk,berdiri,lihat,dengar,bicara,bilang,tanya,jawab,pikir,paham,mengerti,ingat,lupa,coba,mulai,selesai,berhenti,lanjut,tunggu,cari,ketemu,ambil,kasih,beri,terima,kirim,simpan,hapus,ubah,ganti,pasang,buka,tutup,beli,jual,bayar,pesan,hitung,tambah,bagi,kali,cepat,lambat,besar,kecil,tinggi,rendah,panjang,pendek,dekat,jauh,lama,baru,mudah,gampang,susah,sulit,benar,salah,bagus,jelek,baik,buruk,indah,cantik,keren,hebat,kuat,lemah,sehat,sakit,senang,gembira,sedih,marah,takut,berani,sabar,capek,lelah,lapar,haus,kenyang,panas,dingin,hangat,segar,bersih,kotor,terang,gelap,ramai,sepi,tenang,santai,sibuk,penting,perlu,wajib,boleh,bisa,mampu,ingin,pengen,mau,suka,cinta,sayang,benci,percaya,yakin,ragu,pasti,mungkin,hampir,selalu,sering,kadang,jarang,pernah,belum,sudah,sedang,masih,akan,telah,hanya,cuma,saja,semua,banyak,sedikit,beberapa,sendiri,bersama,teman,sahabat,keluarga,orang,anak,ayah,ibu,kakak,adik,rumah,kamar,kantor,sekolah,kampus,pasar,toko,warung,kota,desa,negara,dunia,waktu,hari,pagi,siang,sore,malam,minggu,bulan,tahun,kemarin,besok,sekarang,nanti,tadi,dulu,kapan,dimana,siapa,kenapa,mengapa,bagaimana,gimana,berapa,kalau,jika,karena,sebab,tetapi,namun,sedangkan,padahal,meskipun,walaupun,supaya,agar,untuk,dengan,tanpa,tentang,seperti,kayak,antara,sampai,hingga,sejak,selama,sebelum,sesudah,setelah,ketika,saat,masalah,solusi,hasil,proses,cara,langkah,aturan,data,info,berita,cerita,kisah,judul,naskah,suara,musik,lagu,video,foto,gambar,warna,layar,aplikasi,sistem,mesin,server,jaringan,sinyal,baterai,harga,promo,diskon,gratis,murah,mahal,uang,duit,saldo,modal,untung,rugi,stok,barang,produk,paket,antar,jemput,motor,mobil,kereta,pesawat,ikan,koki,akuarium,filter,pompa,pakan,bola,futsal,pemain,pelatih,latihan,pertandingan,menang,kalah,juara,target,fokus,semangat,sukses,berhasil,gagal,aman,lancar,stabil,jernih,halus,tajam,tebal,tipis,ringan,berat,penuh,kosong,awal,akhir,tengah,depan,belakang,atas,bawah,kanan,kiri,luar,dalam,selamat,maaf,tolong,mohon,silakan,harap,semoga,ternyata,memang,sebenarnya,langsung,segera,terus,tetap,kembali,ulang,lebih,paling,sangat,banget,terlalu,cukup,lumayan,biasa,khusus,utama,lengkap,jelas,tepat,cocok,sesuai,pintar,cerdas,pintar,bukan,bikin,bolong,jangan,tempat,punya,pakai".split(",");
const SAFE=new Set((CORE.join(",")+",dot,ing,kris,daunlod,aplod,apdet,onlain,oflain,fail,imel,vocer,ceklis,hiling,rilet,krinj,vaib,vaibs,efort,besti,sirkel,toksik,slei,yeping,getkip,spil,loki,haiki,siaomi,eser,aifon,mekbuk,aiped,naiki,yuniklo,sopi,greb,wotsap,yutub,spotifai,netfliks,mitsubisi,porse,lamborgini,mobail,lejens,valoran,gensin,impak,mainkraf,robloks,gaca,reng,nub,pleyer,citer,cit,salfok,gercep,mager,gabut,baper,bucin,japri,mantul,kudet,halu,pansos,mabar,monggo,punten,mangga,kumaha,kagak,emang,nyokap,bokap,gue,gua,gak,nggak,enggak,dong,sih,kok,aja,deh,nih,tuh,yuk,nah,wah,lah,lho,bang,mas,mbak,bro,sis,guys,min,gan,bos,pak,tante,link,file,email,cash,refund,voucher,online,offline,update,upload,download,healing,literally,ghosting,overthinking,relate,cringe,flexing,salty,savage,vibe,vibes,effort,bestie,circle,toxic,burnout,fomo,jomo,slay,rizz,delulu,skibidi,sigma,yapping,gatekeep,spill,lowkey,highkey,xiaomi,huawei,asus,lenovo,acer,iphone,macbook,ipad,android,samsung,nike,adidas,uniqlo,shopee,tokopedia,gojek,grab,whatsapp,instagram,tiktok,youtube,spotify,netflix,hyundai,mitsubishi,porsche,lamborghini,pubg,valorant,genshin,minecraft,roblox,nerf,buff,gacha,rank,noob,skin,afk,ggwp,lag,bug,cheat,cheater,zonk,skip,audio,voice,studio,edge,gemini,piper,kokoro,mastering,review,unboxing,subscribe,like,komen,share,live,stream,cloud,cache,reset,stop,play,render,auto,manual,mode,game,gaming,hero,meta,build,mvp,clutch,kill,combo,push,fps,gpu,cpu,ram,rom,wifi,qris,bpjs,rsud,ktp,nik,npwp,umkm,apbn,apbd,pdb,uud,kuhp,kuhper,perpres,perda,mdpl,wib,wita,wit,pace,kilometer,kilogram,sentimeter,milimeter,miligram,mililiter,rupiah,persen,derajat,celcius,fahrenheit,teras,serang,apel,mental,sedan,per,bebek,rujak,kayu,pejabat,menteri,banten,upacara,kasur,pegas,goreng,bakar").split(","));

const SKEL={};
function skel(w){return w.replace(/[aiueo]/g,"");}
CORE.forEach(w=>{const s=skel(w);if(s.length>=2){(SKEL[s]=SKEL[s]||[]).push(w);}});
function isSubseq(a,b){let i=0,j=0;while(i<a.length&&j<b.length){if(a[i]===b[j])i++;j++;}return i===a.length;}
function dlDist(a,b){
  const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 9;
  const dp=Array.from({length:m+1},()=>new Uint8Array(n+1));
  for(let i=0;i<=m;i++)dp[i][0]=i;for(let j=0;j<=n;j++)dp[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
    const c=a[i-1]===b[j-1]?0:1;
    dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+c);
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])dp[i][j]=Math.min(dp[i][j],dp[i-2][j-2]+1);
  }
  return dp[m][n];
}
function keepCase(orig,rep){return orig[0]===orig[0].toUpperCase()?rep[0].toUpperCase()+rep.slice(1):rep;}
function resolveWord(w,fullSent){
  if(!w||w.length<3||w.length>14)return null;
  const lw=w.toLowerCase(),isAllLow=(w===lw);
  if(CTX_MAP[lw]){const o=CTX_MAP[lw];return{to:keepCase(w,o.re.test(fullSent||"")?o.y:o.n),saveRule:false};}
  if(TYPO_MAP[lw])return{to:keepCase(w,TYPO_MAP[lw]),saveRule:true};
  if(!isAllLow)return null; // Lindungi nama orang, kota & akronim kapital
  if(SAFE.has(lw)||(W.GVS.vdb&&W.GVS.vdb.hasWord(lw)))return null;
  // Prediktif 1: Skeleton Konsonan (hilang vokal seperti bljar->belajar, bntu->bantu, smngat->semangat)
  const vCnt=(lw.match(/[aiueo]/g)||[]).length,sk=skel(lw);
  if(vCnt/lw.length<=0.34&&sk.length>=2){
    const pool=(SKEL[sk]||[]).concat(W.GVS.vdb?W.GVS.vdb.getValidWords().filter(x=>skel(x)===sk):[]);
    const cand=pool.find(x=>x[0]===lw[0]&&x.length>lw.length&&x.length<=lw.length+3&&isSubseq(lw,x));
    if(cand)return{to:cand,saveRule:true};
  }
  // Prediktif 2: Fuzzy Damerau-Levenshtein jarak 1 (typo 1 huruf/tertukar, panjang >= 5)
  if(lw.length>=5&&!/^(meng|meny|mem|men|ber|ter|per|di)/.test(lw)){
    const dict=CORE.concat(W.GVS.vdb?W.GVS.vdb.getValidWords():[]);
    let best="",hits=0;
    for(let i=0;i<dict.length;i++){
      const c=dict[i];
      if(c[0]!==lw[0]||Math.abs(c.length-lw.length)>1)continue;
      if(dlDist(lw,c)===1&&(c[c.length-1]===lw[lw.length-1]||lw.length>=6)){best=c;hits++;if(hits>1)break;}
    }
    if(hits===1&&best)return{to:best,saveRule:true};
  }
  return null;
}
function fixClause(cl,lang,fullSent,logArr){
  if(lang!=="id")return{c:cl,f:0};
  let f=0;
  const out=cl.replace(/\b[a-zA-Z]{3,14}\b/g,w=>{
    const r=resolveWord(w,fullSent);
    if(!r||r.to.toLowerCase()===w.toLowerCase())return w;
    f++;
    if(logArr)logArr.push({src:w.toLowerCase(),to:r.to.toLowerCase(),saveRule:r.saveRule});
    return r.to;
  });
  return{c:out,f};
}
W.GVS.copilot={fixClause,resolveWord};
})(window);

/* === 3D: Mesin Penalaran Utama Skor Berbobot, Copilot, Klausa & Multi-Karakter === */
(function(W){"use strict";
const L=W.GVS.lex,NM=W.GVS.norm;if(!L||!NM)return;
const {trb,dec}=L,cache=new Map();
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
  learn(t,dom){
    const d=ls("gvs_kb2");d.w=d.w||{};d.last=dom||d.last||"normal";
    (t.toLowerCase().match(/[a-z]{3,}/g)||[]).slice(0,40).forEach(w=>{d.w[w]=(d.w[w]||0)+1;});
    const ks=Object.keys(d.w);if(ks.length>120)ks.sort((a,b)=>d.w[b]-d.w[a]).slice(120).forEach(k=>delete d.w[k]);
    ls("gvs_kb2",d);
  },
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
  const sc={};Object.keys(L.LW).forEach(k=>{sc[k]=(t.match(L.LW[k])||[]).length;});
  sc.id=(sc.id||0)+((t.match(ID_AFX)||[]).length*0.75);
  if(W.GVS.vdb)W.GVS.vdb.scoreLang(t,sc);
  let best="id",top=sc.id||0;
  Object.keys(sc).forEach(k=>{if(k!=="id"&&sc[k]>=2&&sc[k]>top+1.8){top=sc[k];best=k;}});
  return best;
}
function scoreDoms(t,votes){
  let best="",top=0;
  for(let i=0;i<DM.length;i++){
    const m=t.match(DM[i][1]);
    if(m&&m.length){
      const pts=m.length*DM[i][2];
      if(votes)votes[DM[i][0]]=(votes[DM[i][0]]||0)+pts;
      if(pts>top){top=pts;best=DM[i][0];}
    }
  }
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
  if(ld)st.dom=ld;
  if(sc)st.sub="skor";else if(rt)st.sub="ratio";else if((pv&&mt)||ld==="math")st.sub="math";
  if(lang==="id"){
    r(/\b(tdk|gak|ga|nggak|ngak|gk)\b/gi,/^(kamus|hukum|medis|math|berita|prosedur|sains|geografi|ekonomi|eksposisi|code)$/.test(st.dom)?"tidak":"enggak");
    r(URNG,"$1 sampai ");
    r(/\b(usia|umur|berat|tinggi|menit|detik|hari|bulan|tahun|kelas|level|nomor|bab|halaman|pukul|jam)\s+(\d+(?:,\d+)?)\s*-\s*(\d+(?:,\d+)?)\b/gi,"$1 $2 sampai $3");
    if(rt||st.sub==="ratio")r(/\b(\d+)\s*:\s*(\d+)\b/g,(_,a,b)=>trb(a)+" banding "+trb(b));
    if(/\b(rating|nilai|bintang|tahap|bagian)\b/i.test(c))r(/\b(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)\b/g,"$1 dari $2");
    r(/(\d+(?:,\d+)?)\s*%/g,(_,n)=>dec(n)+" persen");
    r(/±\s*(\d+(?:,\d+)?)/g,(_,n)=>"kurang lebih "+dec(n));r(/±\s*/g,"kurang lebih ");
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
  try{r(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,"");}catch(e){}
  return{c,f};
}
const RM={xslow:-0.3,slow:-0.2,fast:0.18,xfast:0.3};
function mkSegs(items,gap){
  const segs=[],bSegs=[];
  items.forEach(o=>{
    o.t.split(/(⟦BR:\d+⟧|⟦PR:[a-z]+\|[^⟧]+⟧)/).filter(Boolean).forEach(pt=>{
      const bm=pt.match(/^⟦BR:(\d+)⟧$/);if(bm){if(segs.length){segs[segs.length-1].gap=+bm[1];segs[segs.length-1].brk=1;}return;}
      const pm=pt.match(/^⟦PR:([a-z]+)\|([^⟧]+)⟧$/),tx=(pm?pm[2]:pt).trim(),rm=pm?(RM[pm[1]]||0):0;if(!tx)return;
      const dr=+((o.dr||0)+rm).toFixed(2),dp=+(o.dp||0).toFixed(2),gd=o.gd||0,gp=(o.spk?Math.max(gap,210):140)+gd;
      bSegs.push({t:tx,dr,dp,gap:gp,spk:o.spk||"",gen:o.gen||""});
      const ls=segs[segs.length-1];
      if(ls&&!ls.brk&&ls.spk===(o.spk||"")&&ls.dr===dr&&ls.dp===dp&&ls.gd===0&&gd===0&&(ls.t.length+tx.length)<650)ls.t+=" "+tx;
      else segs.push({t:tx,dr,dp,gap:gp,gd,brk:0,spk:o.spk||"",gen:o.gen||""});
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
    let body=dm?dm.body:ln;
    const rawD=scoreDoms(body,st.votes);if(rawD)st.dom=rawD;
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
      const emo=N15?N15.detectEmo(rs):{dr:0,dp:0,gd:0};
      rs=rs.replace(/\s*⟦EM:[A-Z]⟧/g,"");
      const cls=rs.split(/(?=[,;])|(?=\s+\b(?:tapi|tetapi|namun|sedangkan|padahal|but|however)\b)/i);
      let b="";
      cls.forEach(cl=>{
        if(!cl)return;if(/^\s*[,;]\s*$/.test(cl)){b+=cl;return;}
        let cur=cl;
        if(fixOn&&VDB){const v=VDB.applyVocab(cur);cur=v.c;fixes+=v.f;}
        if(fixOn&&CP){const cp=CP.fixClause(cur,lang,rs,cpFixes);cur=cp.c;fixes+=cp.f;}
        if(fixOn&&N11){const h=N11.apply11(cur,lang,rs);cur=h.c;fixes+=h.f;}
        if(fixOn&&N15){const m=N15.apply15(cur,lang);cur=m.c;fixes+=m.f;}
        const r=fixOn?reasonCl(cur,lang,st):{c:cur,f:0};fixes+=r.f;b+=r.c;
      });
      if(fixOn&&EX){const p3=EX.applyPost(b,lang);b=p3.c;fixes+=p3.f;}
      b=b.replace(/\?{2,}/g,"?").replace(/!{2,}/g,"!").replace(/\s+([,.;:!?])/g,"$1").replace(/\s+/g," ").trim();
      if(b){out.push({t:b,spk,gen,dr:+(cdr+(emo.dr||0)).toFixed(2),dp:+(cdp+(emo.dp||0)).toFixed(2),gd:emo.gd||0});lineOut.push(cleanPrv(b));}
    });
    if(lineOut.length)prvLines.push((dm?dm.lbl+": ":"")+lineOut.join(" "));
  });
  const top=Object.keys(st.votes).sort((a,b)=>st.votes[b]-st.votes[a])[0]||st.dom||"normal";
  const key=(forced&&forced!=="auto"&&L.STYLES[forced])?forced:top,cfg=L.STYLES[key]||L.STYLES.normal;
  const rO=forced&&forced!=="auto"?0:Math.max(-0.2,Math.min(0.2,+mp.rOff||0)),pO=forced&&forced!=="auto"?0:Math.max(-0.2,Math.min(0.2,+mp.pOff||0));
  const rate=+(Math.max(0.6,Math.min(1.6,cfg.rt+rO))).toFixed(2),pitch=+(Math.max(0.6,Math.min(1.6,cfg.pt+pO))).toFixed(2);
  const built=mkSegs(out,cfg.gp),previewText=isDialog?prvLines.join("\n"):prvLines.join(" ");
  const res={lang,langName:L.LMAP[lang]||lang.toUpperCase(),type:{name:isDialog?"Dialog Multi-Karakter":cfg.n,rate:cfg.rt,pitch:cfg.pt,style:cfg.st,key},rate,pitch,power:cfg.pw,vibra:cfg.vb,tune:cfg.tn,profile:cfg.pf,text:built.segs.map(x=>x.t).join(" "),previewText,isDialog,fixes,cpFixes,segs:built.segs,bSegs:built.bSegs,chunks:built.bSegs.map(x=>x.t),ms:(performance.now()-t0).toFixed(1),ctxDomain:key};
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
W.GVS.ai={LMAP:L.LMAP,STYLES:L.STYLES,analyze,fromEdited,mem,kb};
})(window);
