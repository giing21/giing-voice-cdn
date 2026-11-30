/* MULAI: v6-n3.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const L=W.GVS.lex;if(!L)return;
const {trb,dec,ejaDigit,ejaHuruf,rom,ord,BLN,BLN_S}=L;
const ZON={WIB:"Waktu Indonesia Barat",WITA:"Waktu Indonesia Tengah",WIT:"Waktu Indonesia Timur"};
const TNKB=new Set("A,B,D,E,F,G,H,K,L,M,N,P,R,S,T,W,Z,AA,AB,AD,AE,AG,BA,BB,BD,BE,BG,BH,BK,BL,BM,BN,BP,CC,CD,DA,DB,DC,DD,DE,DG,DH,DK,DL,DM,DN,DP,DR,DS,DT,DW,EA,EB,ED,KB,KH,KT,KU,PA,PB".split(","));
const NON_SERI=new Set("WIB,WITA,WIT,USD,EUR,JPY,SGD,MYR,SAR,GBP,IDR,KM,CM,MM,KG,MG,ML,GB,MB,TB,HZ,KW,RP,LS,LU,BT,BB".split(","));

function apply5(c,lang){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id")return{c,f};
  r(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/g,(m,d,bl,y)=>{const di=+d,bi=+bl;return(di>=1&&di<=31&&bi>=1&&bi<=12)?trb(di)+" "+BLN[bi-1]+" "+trb(+y):m;});
  r(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Agt|Sep|Sept|Okt|Nov|Nop|Des)\.?\s+(\d{4})\b/gi,(_,d,bl,y)=>{const nm=BLN_S[bl.toLowerCase()];return nm?(trb(+d)+" "+nm+" "+trb(+y)):_;});
  r(/\b(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})\b/gi,(_,d,bl,y)=>trb(+d)+" "+bl+" "+trb(+y));
  const fmtJ=(h,m,z)=>"pukul "+(+h===0?"nol nol":trb(+h))+(+m>0?" lewat "+trb(+m)+" menit":"")+(z&&ZON[z]?" "+ZON[z]:"");
  r(/(?:\b(?:pukul|jam)\s+)?\b([01]?\d|2[0-3])[.:]([0-5]\d)\s*(WIB|WITA|WIT)\b/g,(_,h,m,z)=>fmtJ(h,m,z));
  r(/\b(?:pukul|jam)\s+([01]?\d|2[0-3])[.:]([0-5]\d)\b/gi,(_,h,m)=>fmtJ(h,m,""));
  r(/\(?(0\d{2,3})\)?[-\s]+(\d{3,4})[-\s]+(\d{3,5})\b/g,(_,a,b,d)=>ejaDigit(a)+", "+ejaDigit(b)+", "+ejaDigit(d));
  r(/\+62[-\s]*(\d{2,4})(?:[-\s]+(\d{3,4}))?(?:[-\s]+(\d{3,5}))?\b/g,(m,a,b,d)=>{
    if(!b&&a.length>=9)return"plus enam dua, "+[a.slice(0,3),a.slice(3,7),a.slice(7)].filter(Boolean).map(ejaDigit).join(", ");
    return"plus enam dua, "+[a,b,d].filter(Boolean).map(ejaDigit).join(", ");
  });
  r(/\b(08\d{8,11})\b/g,(_,num)=>[num.slice(0,4),num.slice(4,8),num.slice(8)].filter(Boolean).map(ejaDigit).join(", "));
  r(/\b(140\d{2}|1500\d{3})\b/g,(_,num)=>ejaDigit(num));
  r(/\b(darurat|polisi|ambulans|pemadam|call\s*center|hotline|hubungi|telepon)\s+(110|112|113|118|119)\b/gi,(_,k,n)=>k+" "+ejaDigit(n));
  r(/\b(110|112|113|118|119)\s*\((darurat|polisi|ambulans|pemadam)\)/gi,(_,n,k)=>ejaDigit(n)+" ("+k+")");
  r(/\b([A-Z]{1,2})\s+(\d{1,4})\s+([A-Z]{1,3})\b/g,(m,wil,no,seri)=>(!TNKB.has(wil)||NON_SERI.has(seri))?m:ejaHuruf(wil)+", "+ejaDigit(no)+", "+ejaHuruf(seri));
  r(/\b(Bab|Kelas|Pasal|Jilid|Bagian|Semester|Tingkat|Tahap|Sesi|Volume|Edisi)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+trb(v):m;});
  r(/\b(Abad|Perang Dunia|Raja(?:\s+[A-Z][a-z]+){0,2}|Sultan(?:\s+[A-Z][a-z]+){0,2}|Hamengkubuwono)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+ord(v):m;});
  return{c,f};
}
const TLD=/\.(com|id|in|net|org|io|co|go|ac|or|my|sg|uk|us|de|jp|xyz|site|online|shop|store|app|dev|ai|me|tv|gg|cc|ly|to|info|biz|web|mobi|mobie|vercel|js|py|css|html|php|mp3|wav|mp4|jpg|png|pdf|txt|zip|json)$/i;
const DOM_K=/\b(?:mobie|vercel|github|blogspot|wordpress|tiktok|shopee|google|youtube)\b/i;
const KLS=[[/\(n\)/g,"nomina,"],[/\(v\)/g,"verba,"],[/\(a\)/g,"adjektiva,"],[/\(adv\)/g,"adverbia,"],[/\(pron\)/g,"pronomina,"],[/\(num\)/g,"numeralia,"],[/\(p\)/g,"partikel,"],[/\(ark\)/g,"arkais,"],[/\(cak\)/g,"ragam cakapan,"],[/\(ki\)/g,"makna kiasan,"],[/\(kp\)/g,"kependekan,"]];
const MATH7=[[/≈/g," kira-kira sama dengan "],[/≡/g," identik dengan "],[/∞/g," tak terhingga "],[/∑/g," sigma "],[/∫/g," integral "],[/[∆Δ]/g," delta "],[/π/g," pi "],[/θ/g," teta "],[/α/g," alfa "],[/β/g," beta "],[/γ/g," gama "],[/[µμ]/g," mikro "],[/∈/g," elemen dari "],[/∉/g," bukan elemen dari "],[/∪/g," gabungan "],[/∩/g," irisan "],[/⊂/g," himpunan bagian dari "],[/∅/g," himpunan kosong "],[/∀/g," untuk semua "],[/∃/g," terdapat "],[/∴/g," oleh karena itu "],[/∵/g," karena "]];
const TYPO=[[/©/g," hak cipta "],[/®/g," merek terdaftar "],[/™/g," merek dagang "],[/§/g," tanda pasal "],[/¶/g," tanda paragraf "],[/\\/g," garis miring terbalik "],[/\|/g," garis tegak "]];
function spellMix(s){return s.trim().split(/\s+/).map(w=>w.split("").map(c=>/\d/.test(c)?ejaDigit(c):/[a-zA-Z]/.test(c)?ejaHuruf(c):"").filter(Boolean).join(" ")).join(", ");}
function apply7(c,lang,st){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  r(/<say-as[^>]*interpret-as=["']characters["'][^>]*>([^<]+)<\/say-as>/gi,(_,x)=>spellMix(x));
  r(/<break[^>]*time=["'](\d+(?:\.\d+)?)(ms|s)["'][^>]*\/?>/gi,(_,n,u)=>" ⟦BR:"+Math.round(u==="s"?+n*1000:+n)+"⟧ ");
  r(/\[jeda\s+(\d+)\s*ms\]/gi," ⟦BR:$1⟧ ");
  r(/<prosody[^>]*rate=["'](x-slow|slow|fast|x-fast)["'][^>]*>([^<]+)<\/prosody>/gi,(_,rt,tx)=>" ⟦PR:"+rt.replace("-","")+"|"+tx.trim()+"⟧ ");
  r(/<\/?(?:emphasis|prosody|speak|say-as)[^>]*>/gi,"");
  if(lang!=="id")return{c,f};
  const hwM=c.match(/\bEntri\s*:\s*["'“]?([a-zA-Z.]+)["'”]?/i)||c.match(/^([a-z]{1,6}(?:\.[a-z]{1,6})+)\s*\(/i)||c.match(/^([a-zA-Z]+)\s*\((?:n|v|a|adv|pron|num|p|ark|cak|ki|kp)\)/i);
  if(hwM&&st)st.hw=hwM[1].replace(/\./g,"").toLowerCase();
  const isKbbi=!!(hwM||/\b(kbbi|entri|sinonim|antonim|akhiran|awalan|apitan)\b|\((?:n|v|a|adv|pron|num|p|ark|cak|ki|kp)\)|~/i.test(c));
  r(/\b([a-z]{1,6}(?:\.[a-z]{1,6})+)\b/g,m=>(TLD.test(m)||DOM_K.test(m))?m:m.replace(/\./g,""));
  r(/\b(ke|pe|per|ber|se)-(?:\.\.\.|…)-(an|kan|i|nya)\b/gi,"apitan $1 $2");
  r(/\b(me|mem|men|meng|meny|di|ter|ber|pe|per)-(kan|an|i)\b/gi,"awalan $1 akhiran $2");
  r(/\b(ber|me|mem|men|meng|meny|di|ter|pe|pem|pen|peng|peny|per|se|ke)-(?=\s|[,.;:!?]|$)/gi,"awalan $1");
  r(/(^|[\s("'])-(an|kan|i|nya|lah|kah|tah|pun|wan|wati|man|is|isme|isasi)\b/gi,"$1akhiran $2");
  if(st&&st.hw)r(/~/g,st.hw);else{r(/~\s*(\d+(?:,\d+)?)/g,(_,n)=>"kira-kira "+dec(n));r(/~/g," tanda gelombang ");}
  if(isKbbi)r(/\s*(?:->|→)\s*/g," lihat ");else r(/\s*(?:->|→)\s*(?=(?:data|lihat|bab|halaman|pasal|tabel|grafik|sumber)\b)/gi," lihat ");
  r(/\(ə\)/g,", e pepet,");r(/ə/g,"e");r(/\(ɛ\)/g,", e taling terbuka,");r(/ɛ/g,"e");
  KLS.forEach(x=>r(x[0],x[1]));r(/(\d+)\s*[–—]\s*(\d+)/g,(_,a,b)=>trb(+a)+" sampai "+trb(+b));r(/[—–]/g,", ");
  r(/(\d+(?:,\d+)?)\s*Ω/g,(_,n)=>dec(n)+" ohm");r(/Ω/g," omega ");r(/(\d+(?:,\d+)?)\s*°(?!\s*[CF\d'’′])/g,(_,n)=>dec(n)+" derajat");
  MATH7.forEach(x=>r(x[0],x[1]));TYPO.forEach(x=>r(x[0],x[1]));
  r(/\[([^\]]+)\]/g,(m,x)=>/^jeda\s/i.test(x)?m:", "+x+", ");
  return{c,f};
}
W.GVS.norm5={apply5};W.GVS.norm7={apply7};
W.GVS._ok.n3=1;
})(window);
/* SELESAI: v6-n3.js */
