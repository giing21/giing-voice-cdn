/* MULAI: v6-n2.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const L=W.GVS.lex;if(!L)return;
const {trb,dec,ejaZero,ejaHuruf}=L;

function parseDom(d){
  return d.replace(/\.mobie\.in\b/gi," dot mo bi e dot in")
    .replace(/\bgiing\b/gi,"ge i ing")
    .replace(/\.co\.id\b/gi," dot ko dot ai di")
    .replace(/\.go\.id\b/gi," dot go dot ai di")
    .replace(/\.ac\.id\b/gi," dot a ce dot ai di")
    .replace(/\.or\.id\b/gi," dot o er dot ai di")
    .replace(/\.vercel\.app\b/gi," dot versel dot ap")
    .replace(/\.com\b/gi," dot kom").replace(/\.id\b/gi," dot ai di")
    .replace(/\.in\b/gi," dot in").replace(/\.net\b/gi," dot net")
    .replace(/\.org\b/gi," dot org").replace(/\.app\b/gi," dot ap")
    .replace(/\./g," dot ").replace(/_/g," garis bawah ").replace(/-/g," tanda hubung ");
}
function parseUrl(u){
  let s=u.replace(/^https:\/\//i,"ha te te pe es titik dua garis miring dua kali ")
    .replace(/^http:\/\//i,"ha te te pe titik dua garis miring dua kali ")
    .replace(/\bwww\./i,"we we we dot ");
  s=parseDom(s).replace(/\//g," garis miring ").replace(/\?/g," tanda tanya ").replace(/=/g," sama dengan ").replace(/&/g," dan ");
  return s.replace(/\s+/g," ").trim();
}
const BARE_DOM=/(^|[\s("'])([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.(?:co\.id|go\.id|ac\.id|or\.id|web\.id|my\.id|sch\.id|mobie\.in|vercel\.app|com|id|in|net|org|io|app|xyz|site|online|shop|store|ai|me|tv|gg|dev))\b/gi;
const LOAN=[
  [/\bdownloads?\b/gi,"daunlod"],[/\buploads?\b/gi,"aplod"],[/\bupdates?\b/gi,"apdet"],
  [/\bonline\b/gi,"onlain"],[/\boffline\b/gi,"oflain"],[/\blinks?\b/gi,"ling"],
  [/\bfiles?\b/gi,"fail"],[/\be-?mails?\b/gi,"imel"],[/\bcash\b/gi,"kes"],
  [/\brefunds?\b/gi,"rifan"],[/\bvouchers?\b/gi,"vocer"],[/\bchecklists?\b/gi,"ceklis"]
];
function applyPre(c,lang){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id"){r(/\bAI\b/g,"e ai");r(/\bWi-?Fi\b/gi,"wai fai");return{c,f};}
  r(/(?:https?:\/\/|www\.)[^\s,;)]+/gi,m=>{const tr=(m.match(/[.!?:]+$/)||[""])[0];return parseUrl(tr?m.slice(0,-tr.length):m)+tr;});
  r(/\b([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g,(_,u,d)=>u.replace(/\./g," dot ").replace(/_/g," garis bawah ").replace(/-/g," tanda hubung ")+" at "+parseDom(d));
  r(BARE_DOM,(_,sp,dom)=>sp+parseDom(dom));
  r(/(^|\s)@([a-zA-Z0-9._-]+)/g,(_,sp,u)=>sp+"at "+u.replace(/\./g," dot ").replace(/_/g," garis bawah ").replace(/-/g," tanda hubung "));
  r(/(^|\s)#([a-zA-Z][a-zA-Z0-9_]*)/g,(_,sp,h)=>sp+"tagar "+h.replace(/_/g," "));
  r(/\bUUD\s+(\d{4})\b/g,(_,y)=>"Undang-Undang Dasar "+trb(y));r(/\bUUD\b/g,"Undang-Undang Dasar");
  r(/\bUU\s+No\.?\s*(\d+)\s+Tahun\s+(\d{4})\b/gi,(_,n,y)=>"Undang-Undang Nomor "+trb(n)+" Tahun "+trb(y));r(/\bUU\b/g,"Undang-Undang");
  r(/\bPasal\s+(\d+)\s+Ayat\s*\((\d+)\)/gi,(_,p,a)=>"Pasal "+trb(p)+" Ayat "+trb(a));
  r(/\bAyat\s*\((\d+)\)/gi,(_,a)=>"Ayat "+trb(a));r(/\bPasal\s+(\d+)\b/gi,(_,p)=>"Pasal "+trb(p));
  r(/\bPP\b/g,"Peraturan Pemerintah");r(/\bPerpres\b/gi,"Peraturan Presiden");r(/\bPerda\b/gi,"Peraturan Daerah");
  r(/\bKUHPer\b/g,"ka u ha per");r(/\bKUHP\b/g,"ka u ha pe");r(/\bSK\b/g,"es ka");
  r(/\bRT\.?\s*(\d+)\s*(?:\/|\s+)\s*RW\.?\s*(\d+)\b/gi,(_,a,b)=>"er te "+ejaZero(a)+" er we "+ejaZero(b));
  r(/\bRT\.?\s*(\d+)\b/g,(_,a)=>"er te "+ejaZero(a));r(/\bRW\.?\s*(\d+)\b/g,(_,a)=>"er we "+ejaZero(a));
  r(/\bKel\.\s*/gi,"Kelurahan ");r(/\bKec\.\s*/gi,"Kecamatan ");r(/\bKab\.\s*/gi,"Kabupaten ");r(/\bProv\.\s*/gi,"Provinsi ");
  r(/\b(\d+)\s*\/\s*(\d+)\s*mmHg\b/gi,(_,a,b)=>trb(a)+" per "+trb(b)+" milimeter air raksa");r(/\bmmHg\b/gi,"milimeter air raksa");
  r(/(\d+(?:,\d+)?)\s*mg\s*\/\s*dL\b/gi,(_,n)=>dec(n)+" miligram per desiliter");r(/\bmg\s*\/\s*dL\b/gi,"miligram per desiliter");
  r(/\b(\d+)\s*[x×]\s*(\d+)\s*(sehari|hari|minggu|bulan|kapsul|tablet|sendok)\b/gi,(_,a,b,u)=>trb(a)+" kali "+trb(b)+" "+u);
  r(/\bJl\.\s*/gi,"Jalan ");r(/\bGg\.\s*/gi,"Gang ");r(/\bGd\.\s*/gi,"Gedung ");
  r(/\bKm\.\s*(\d+)\b/gi,(_,n)=>"Kilometer "+trb(n));r(/\bLt\.?\s*(\d+)\b/gi,(_,n)=>"Lantai "+trb(n));
  r(/\bBlok\s+([A-Za-z])\s*[- ]?\s*(\d+)\b/gi,(_,h,n)=>"Blok "+ejaHuruf(h)+" "+trb(n));
  r(/\bNo\.?\s*(\d+)\s*([A-Z])\b/g,(_,n,h)=>"Nomor "+trb(n)+" "+h);
  r(/\bRSUD\b/g,"er es u de");r(/\bBPJS\b/g,"be pe je es");r(/\bPuskesmas\b/gi,"puskesmas");
  return{c,f};
}
function applyPost(c,lang){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang==="id"){
    r(/\bWi-?Fi\b/gi,"wai fai");r(/\bGPS\b/g,"je pe es");r(/\bPIN\b/g,"pin");
    r(/\bOTP\b/g,"o te pe");r(/\bQRIS\b/gi,"kris");r(/\bAI\b/g,"a i");
    LOAN.forEach(x=>r(x[0],x[1]));
    r(/([a-zA-Z])\s*\/\s*([a-zA-Z])/g,"$1 garis miring $2");
    r(/([a-zA-Z0-9])_([a-zA-Z0-9])/g,"$1 garis bawah $2");
  }
  r(/\(([^)]+)\)/g,", $1, ");
  // Fix #1: Lewati token internal ⟦BR:...⟧ & ⟦PR:...⟧ agar tombol +Jeda tidak rusak spasi
  r(/(⟦(?:BR|PR):)|([a-zA-Z])\s*:\s*/g,(m,tk,ch)=>tk?tk:(ch+": "));
  r(/,\s*,+/g,",");r(/,\s*([.!?])/g,"$1");r(/\s+([,.;:!?])/g,"$1");
  return{c:c.replace(/\s+/g," ").trim(),f};
}
W.GVS.normExt={applyPre,applyPost};
W.GVS._ok.n2=1;
})(window);
/* SELESAI: v6-n2.js */
