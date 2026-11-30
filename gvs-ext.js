/* === 3E: Bagian 5 & 6 (Telepon, Pelat TNKB, Tanggal, Jam & Romawi) === */
(function(W){"use strict";
W.GVS=W.GVS||{};
const L=W.GVS.lex;if(!L)return;
const {trb,ejaDigit,ejaHuruf,rom,ord,BLN,BLN_S}=L;
const ZON={WIB:"Waktu Indonesia Barat",WITA:"Waktu Indonesia Tengah",WIT:"Waktu Indonesia Timur"};
const TNKB=new Set("A,B,D,E,F,G,H,K,L,M,N,P,R,S,T,W,Z,AA,AB,AD,AE,AG,BA,BB,BD,BE,BG,BH,BK,BL,BM,BN,BP,CC,CD,DA,DB,DC,DD,DE,DG,DH,DK,DL,DM,DN,DP,DR,DS,DT,DW,EA,EB,ED,KB,KH,KT,KU,PA,PB".split(","));
const NON_SERI=new Set("WIB,WITA,WIT,USD,EUR,JPY,SGD,MYR,SAR,GBP,IDR,KM,CM,MM,KG,MG,ML,GB,MB,TB,HZ,KW,RP,LS,LU,BT,BB".split(","));

function apply5(c,lang){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id")return{c,f};
  r(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/g,(m,d,bl,y)=>{
    const di=+d,bi=+bl;return(di>=1&&di<=31&&bi>=1&&bi<=12)?trb(di)+" "+BLN[bi-1]+" "+trb(+y):m;
  });
  r(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Agt|Sep|Sept|Okt|Nov|Nop|Des)\.?\s+(\d{4})\b/gi,(_,d,bl,y)=>{
    const nm=BLN_S[bl.toLowerCase()];return nm?(trb(+d)+" "+nm+" "+trb(+y)):_;
  });
  r(/\b(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})\b/gi,(_,d,bl,y)=>trb(+d)+" "+bl+" "+trb(+y));
  function fmtJam(h,m,z){
    const hi=+h,mi=+m,tj=hi===0?"nol nol":trb(hi);
    let out="pukul "+tj+(mi>0?" lewat "+trb(mi)+" menit":"");
    if(z&&ZON[z])out+=" "+ZON[z];
    return out;
  }
  r(/(?:\b(?:pukul|jam)\s+)?\b([01]?\d|2[0-3])[.:]([0-5]\d)\s*(WIB|WITA|WIT)\b/g,(_,h,m,z)=>fmtJam(h,m,z));
  r(/\b(?:pukul|jam)\s+([01]?\d|2[0-3])[.:]([0-5]\d)\b/gi,(_,h,m)=>fmtJam(h,m,""));
  r(/\(?(0\d{2,3})\)?[-\s]+(\d{3,4})[-\s]+(\d{3,5})\b/g,(_,a,b,d)=>ejaDigit(a)+", "+ejaDigit(b)+", "+ejaDigit(d));
  r(/\+62[-\s]*(\d{2,4})(?:[-\s]+(\d{3,4}))?(?:[-\s]+(\d{3,5}))?\b/g,(m,a,b,d)=>{
    if(!b&&a.length>=9)return"plus enam dua, "+[a.slice(0,3),a.slice(3,7),a.slice(7)].filter(Boolean).map(ejaDigit).join(", ");
    return"plus enam dua, "+[a,b,d].filter(Boolean).map(ejaDigit).join(", ");
  });
  r(/\b(08\d{8,11})\b/g,(_,num)=>[num.slice(0,4),num.slice(4,8),num.slice(8)].filter(Boolean).map(ejaDigit).join(", "));
  r(/\b(140\d{2}|1500\d{3})\b/g,(_,num)=>ejaDigit(num));
  r(/\b(darurat|polisi|ambulans|pemadam|call\s*center|hotline|hubungi|telepon)\s+(110|112|113|118|119)\b/gi,(_,k,n)=>k+" "+ejaDigit(n));
  r(/\b(110|112|113|118|119)\s*\((darurat\vert{}polisi\vert{}ambulans\vert{}pemadam)\)/gi,(_,n,k)=>ejaDigit(n)+" ("+k+")");
  r(/\b([A-Z]{1,2})\s+(\d{1,4})\s+([A-Z]{1,3})\b/g,(m,wil,no,seri)=>{
    if(!TNKB.has(wil)||NON_SERI.has(seri))return m;
    return ejaHuruf(wil)+", "+ejaDigit(no)+", "+ejaHuruf(seri);
  });
  r(/\b(Bab|Kelas|Pasal|Jilid|Bagian|Semester|Tingkat|Tahap|Sesi|Volume|Edisi)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{
    if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+trb(v):m;
  });
  r(/\b(Abad|Perang Dunia|Raja(?:\s+[A-Z][a-z]+){0,2}|Sultan(?:\s+[A-Z][a-z]+){0,2}|Hamengkubuwono)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{
    if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+ord(v):m;
  });
  return{c,f};
}
W.GVS.norm5={apply5};
})(window);

/* === 3F: Bagian 7-10 (KBBI, Tipografi, Logika Lanjutan & SSML) === */
(function(W){"use strict";
const L=W.GVS.lex;if(!L)return;
const {trb,dec,ejaDigit,ejaHuruf}=L;
if(L.STYLES&&!L.STYLES.kamus){
  L.STYLES.kamus={n:"Kamus KBBI & Linguistik",rt:0.94,pt:1.00,pw:1.05,vb:0.18,tn:"off",gp:260,pf:"tutorial",st:"clear Indonesian lexicographer"};
}
const TLD=/\.(com|id|in|net|org|io|co|go|ac|or|my|sg|uk|us|de|jp|xyz|site|online|shop|store|app|dev|ai|me|tv|gg|cc|ly|to|info|biz|web|mobi|mobie|vercel|js|py|css|html|php|mp3|wav|mp4|jpg|png|pdf|txt|zip|json)$/i;
const DOM_K=/\b(?:mobie|vercel|github|blogspot|wordpress|tiktok|shopee|google|youtube)\b/i;
const KLS=[
  [/\(n\)/g,"nomina,"],[/\(v\)/g,"verba,"],[/\(a\)/g,"adjektiva,"],[/\(adv\)/g,"adverbia,"],
  [/\(pron\)/g,"pronomina,"],[/\(num\)/g,"numeralia,"],[/\(p\)/g,"partikel,"],
  [/\(ark\)/g,"arkais,"],[/\(cak\)/g,"ragam cakapan,"],[/\(ki\)/g,"makna kiasan,"],[/\(kp\)/g,"kependekan,"]
];
const MATH7=[
  [/≈/g," kira-kira sama dengan "],[/≡/g," identik dengan "],[/∞/g," tak terhingga "],
  [/∑/g," sigma "],[/∫/g," integral "],[/[∆Δ]/g," delta "],[/π/g," pi "],
  [/θ/g," teta "],[/α/g," alfa "],[/β/g," beta "],[/γ/g," gama "],
  [/[µμ]/g," mikro "],[/∈/g," elemen dari "],[/∉/g," bukan elemen dari "],
  [/∪/g," gabungan "],[/∩/g," irisan "],[/⊂/g," himpunan bagian dari "],
  [/∅/g," himpunan kosong "],[/∀/g," untuk semua "],[/∃/g," terdapat "],
  [/∴/g," oleh karena itu "],[/∵/g," karena "]
];
const TYPO=[
  [/©/g," hak cipta "],[/®/g," merek terdaftar "],[/™/g," merek dagang "],
  [/§/g," tanda pasal "],[/¶/g," tanda paragraf "],[/\\/g," garis miring terbalik "],[/\|/g," garis tegak "]
];
function spellMix(s){
  return s.trim().split(/\s+/).map(w=>w.split("").map(c=>/\d/.test(c)?ejaDigit(c):/[a-zA-Z]/.test(c)?ejaHuruf(c):"").filter(Boolean).join(" ")).join(", ");
}
function apply7(c,lang,st){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  r(/<say-as[^>]*interpret-as=["']characters["'][^>]*>([^<]+)<\/say-as>/gi,(_,x)=>spellMix(x));
  r(/<break[^>]*time=["'](\d+(?:\.\d+)?)(ms|s)["'][^>]*\/?>/gi,(_,n,u)=>" ⟦BR:"+Math.round(u==="s"?+n*1000:+n)+"⟧ ");
  r(/\[jeda\s+(\d+)\s*ms\]/gi," ⟦BR:$1⟧ ");
  r(/<prosody[^>]*rate=["'](x-slow|slow|fast|x-fast)["'][^>]*>([^<]+)<\/prosody>/gi,(_,rt,tx)=>" ⟦PR:"+rt.replace("-","")+"|"+tx.trim()+"⟧ ");
  r(/<\/?(?:emphasis|prosody|speak|say-as)[^>]*>/gi,"");
  if(lang!=="id")return{c,f};
  const hwM=c.match(/\bEntri\s*:\s*["'“]?([a-zA-Z.]+)["'”]?/i)||c.match(/^([a-z]{1,6}(?:\.[a-z]{1,6})+)\s*\(/i)||c.match(/^([a-zA-Z]+)\s*\((?:n\vert{}v\vert{}a\vert{}adv\vert{}pron\vert{}num\vert{}p\vert{}ark\vert{}cak\vert{}ki\vert{}kp)\)/i);
  if(hwM&&st)st.hw=hwM[1].replace(/\./g,"").toLowerCase();
  const isKbbi=!!(hwM||/\b(kbbi|entri|sinonim|antonim|akhiran|awalan|apitan)\b|\((?:n\vert{}v\vert{}a\vert{}adv\vert{}pron\vert{}num\vert{}p\vert{}ark\vert{}cak\vert{}ki\vert{}kp)\)|~/i.test(c));
  r(/\b([a-z]{1,6}(?:\.[a-z]{1,6})+)\b/g,m=>(TLD.test(m)||DOM_K.test(m))?m:m.replace(/\./g,""));
  r(/\b(ke|pe|per|ber|se)-(?:\.\.\.|…)-(an|kan|i|nya)\b/gi,"apitan $1 $2");
  r(/\b(me|mem|men|meng|meny|di|ter|ber|pe|per)-(kan|an|i)\b/gi,"awalan $1 akhiran $2");
  r(/\b(ber|me|mem|men|meng|meny|di|ter|pe|pem|pen|peng|peny|per|se|ke)-(?=\s|[,.;:!?]|$)/gi,"awalan $1");
  r(/(^|[\s("'])-(an|kan|i|nya|lah|kah|tah|pun|wan|wati|man|is|isme|isasi)\b/gi,"$1akhiran $2");
  if(st&&st.hw)r(/~/g,st.hw);
  else{r(/~\s*(\d+(?:,\d+)?)/g,(_,n)=>"kira-kira "+dec(n));r(/~/g," tanda gelombang ");}
  if(isKbbi)r(/\s*(?:->|→)\s*/g," lihat ");
  else r(/\s*(?:->|→)\s*(?=(?:data|lihat|bab|halaman|pasal|tabel|grafik|sumber)\b)/gi," lihat ");
  r(/\(ə\)/g,", e pepet,");r(/ə/g,"e");r(/\(ɛ\)/g,", e taling terbuka,");r(/ɛ/g,"e");
  KLS.forEach(x=>r(x[0],x[1]));
  r(/(\d+)\s*[–—]\s*(\d+)/g,(_,a,b)=>trb(+a)+" sampai "+trb(+b));
  r(/[—–]/g,", ");
  r(/(\d+(?:,\d+)?)\s*Ω/g,(_,n)=>dec(n)+" ohm");r(/Ω/g," omega ");
  r(/(\d+(?:,\d+)?)\s*°(?!\s*[CF\d'’′])/g,(_,n)=>dec(n)+" derajat");
  MATH7.forEach(x=>r(x[0],x[1]));TYPO.forEach(x=>r(x[0],x[1]));
  r(/\[([^\]]+)\]/g,(m,x)=>/^jeda\s/i.test(x)?m:", "+x+", ");
  return{c,f};
}
W.GVS.norm7={apply7};
})(window);

/* === 3G: Bagian 11-13 (Homograf "e" & Slang Gen Z) === */
(function(W){"use strict";
const L=W.GVS.lex;
if(L&&L.STYLES&&!L.STYLES.genz){
  L.STYLES.genz={n:"Santai / Gaul Gen Z",rt:1.06,pt:1.00,pw:1.08,vb:0.26,tn:"off",gp:150,pf:"creator",st:"casual expressive Gen Z Indonesian speaker"};
}
function cap(m,r){return m[0]===m[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r;}
const HOMO=[
  {re:/\bteras\b/gi,t:/\b(rumah|depan|duduk|kursi|halaman|kopi|santai|ngopi|pagar|sore|lantai)\b/gi,p:/\b(pejabat|menteri|kementerian|kayu|inti|pegawai|pimpinan|negara)\b/gi,r:"téras"},
  {re:/\bserang\b/gi,t:/\b(kota|kabupaten|banten|jalan|tol|cilegon|warga|menuju|wilayah|daerah|provinsi)\b/gi,p:/\b(musuh|pasukan|perang|lawan|penyakit|jantung|balik|benteng|serbu|mulai)\b/gi,r:"sérang"},
  {re:/\bapel\b/gi,t:/\b(buah|jus|makan|merah|hijau|malang|manis|pohon|beli|potong|kilogram|segar|rasa)\b/gi,p:/\b(pagi|sore|upacara|bendera|lapangan|siaga|pasukan|wajib|siswa|pegawai|ikut|mengikuti)\b/gi,r:"apél"},
  {re:/\bmental\b/gi,t:/\b(kesehatan|jiwa|kuat|down|psikologi|psikologis|gangguan|tempe|sakit|lelah|burnout|stabil|juara|batin|watak)\b/gi,p:/\b(jatuh|bola|tabrakan|jauh|terpental|kaca|tembok|nabrak|terlempar|memantul)\b/gi,r:"méntal"},
  {re:/\bsedan\b/gi,t:/\b(mobil|parkir|jalan|mewah|hitam|putih|merah|sopir|mesin|kendarai|mengendarai|pelat|pintu)\b/gi,p:/\b(tangis|isak|menangis|sedih|air mata|terisak|pilu|terdengar)\b/gi,r:"sédan"},
  {re:/\bper\b/gi,t:/\b(pegas|kasur|besi|patah|motor|suspensi|elastis|shock|sokbreker|spiral|rusak|empuk)\b/gi,p:/\b(orang|hari|bulan|tahun|kilogram|kilometer|liter|jam|persen|detik|menit|meter|desiliter|kg|km|buah)\b/gi,r:"pér"},
  {re:/\bbebek\b/gi,t:/\b(goreng|bakar|ternak|telur|berenang|sawah|potong|unggas|itik|kandang|nasi|sambal|madura)\b/gi,p:/\b(rujak|tumbuk|ulek|bumbu|pedas|cobek)\b/gi,r:"bébék"}
];
const SLANG=[
  [/\bspill\s+the\s+tea\b/gi,"spil de ti"],[/\bwhich\s+is\b/gi,"wic is"],
  [/\bred\s+flag\b/gi,"red flek"],[/\bgreen\s+flag\b/gi,"grin flek"],[/\bb\s+aja\b/gi,"biasa aja"],
  [/\b(?:a?w+k+w+k+\w*|a?w+o+k+w+o+k+\w*)\b/gi,"ha ha ha"],
  [/\b(?:ha){3,}\w*\b/gi,"ha ha ha"],[/\bhaha\b/gi,"ha ha"],[/\b(?:he){2,}\b/gi,"he he"],
  [/\bdg\b/gi,"dengan"],[/\butuk\b/gi,"untuk"],[/\bklo\b/gi,"kalau"],[/\bgpp\b/gi,"gak papa"],
  [/\bcmn\b/gi,"cuman"],[/\bskrg\b/gi,"sekarang"],[/\bbsk\b/gi,"besok"],[/\bkmrn\b/gi,"kemarin"],
  [/\borg\b/gi,"orang"],[/\bmhs\b/gi,"mahasiswa"],[/\botw\b/gi,"o te we"],[/\bbtw\b/gi,"bai de wei"],
  [/\bfyi\b/gi,"ef wai ai"],[/\btbh\b/gi,"ti bi eic"],[/\bimh?o\b/gi,"ai em o"],[/\bidk\b/gi,"ai don no"],
  [/\bcod\b/gi,"ce o de"],[/\btf\b/gi,"te ef"],[/\bfyp\b/gi,"ef ye pe"],[/\bpov\b/gi,"pe o ve"],
  [/\bootd\b/gi,"o o te de"],[/\bgws\b/gi,"ge we es"],[/\bhbd\b/gi,"ha be de"],[/\btbl\b/gi,"te be el"],
  [/\bkbl\b/gi,"ka be el"],[/\bygy\b/gi,"ye ge ye"],[/\bytta\b/gi,"ye te te a"],
  [/\birt\b/gi,"i er te"],[/\bwfh\b/gi,"we ef ha"],[/\bwfo\b/gi,"we ef o"],
  [/\bliteral(?:ly)?\b/gi,"literli"],[/\bghosting\b/gi,"gosting"],[/\bhealing\b/gi,"hiling"],
  [/\boverthinking\b/gi,"overtingking"],[/\brelate\b/gi,"rilet"],[/\bcringe\b/gi,"krinj"],
  [/\bflexing\b/gi,"fleksing"],[/\bsalty\b/gi,"salti"],[/\bsavage\b/gi,"sevej"],
  [/\bvibes\b/gi,"vaibs"],[/\bvibe\b/gi,"vaib"],[/\beffort\b/gi,"efort"],[/\bbestie\b/gi,"besti"],
  [/\bcircle\b/gi,"sirkel"],[/\btoxic\b/gi,"toksik"],[/\bburnout\b/gi,"bern-aut"],[/\bslay\b/gi,"slei"],
  [/\brizz\b/gi,"riz"],[/\byapping\b/gi,"yeping"],[/\bgatekeep\b/gi,"getkip"],[/\bspill\b/gi,"spil"],
  [/\blowkey\b/gi,"loki"],[/\bhighkey\b/gi,"haiki"],[/\blho\b/gi,"lo"],[/\bnjir\b/gi,"anjir"]
];
function scoreHomo(item,txt){
  let ts=(txt.match(item.t)||[]).length,ps=(txt.match(item.p)||[]).length;
  if(item.r==="méntal"){
    if(/\bkena\s+mental\b/i.test(txt))ts+=2;
    if(/\bmental\s+(?:kena|mengenai)\b/i.test(txt))ps+=2;
  }
  return ts-ps;
}
function apply11(c,lang,fullSent){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id")return{c,f};
  HOMO.forEach(it=>{
    if(!it.re.test(c))return;it.re.lastIndex=0;
    let diff=scoreHomo(it,c);
    if(diff===0&&fullSent)diff=scoreHomo(it,fullSent);
    if(diff>0)r(it.re,m=>cap(m,it.r));
  });
  r(/(\d+\s*)?\bkl\b/gi,(m,d)=>d?m:"kalau");
  r(/(\d+\s*)?\bdl\b/gi,(m,d)=>d?m:"dulu");
  r(/(\d+\s*)?\bdm\b/gi,(m,d)=>d?m:"de em");
  SLANG.forEach(x=>r(x[0],x[1]));
  return{c,f};
}
W.GVS.norm11={apply11};
})(window);

/* === 3H: Bagian 15 & 16 (Merek, Gaming, Daerah, Emosi & Karakter) === */
(function(W){"use strict";
const CHARS={
  host:{v:"id-ID-ArdiNeural",g:"M",dr:0.03,dp:0},
  narator:{v:"id-ID-GadisNeural",g:"F",dr:0,dp:0},
  tamu:{v:"id-ID-ArdiNeural",g:"M",dr:-0.04,dp:-0.16},
  sistem:{v:"id-ID-GadisNeural",g:"F",dr:0.09,dp:0.08}
};
const VALID_DBL=new Set("www,saat,maaf,taat,manfaat,jemaat,syafaat,jumat,koordinator,zoologi".split(","));
const ACRONYM=/^(WIB|WITA|WIT|USD|EUR|JPY|SGD|MYR|SAR|GBP|IDR|KTP|NIK|NPWP|APBN|APBD|PDB|UMKM|UUD|KUHP|RSUD|BPJS|QRIS|GPS|PIN|OTP|PUBG|AFK|GGWP|BTW|FYI|TBH|IMO|IDK|COD|FYP|POV|OOTD|GWS|HBD|TBL|KBL|YGY|YTTA|IRT|WFH|WFO|BPS|AI|DNA|CPU|GPU|FPS|RAM|ROM|HDMI|USB|SIM|LED|LCD|OLED|AMOLED)$/;
const BRAND_GAME=[
  [/\bH\s*&\s*M\b/gi,"eic en em"],[/\bXiaomi\b/gi,"siaomi"],[/\bAcer\b/gi,"eser"],
  [/\biPhone\b/gi,"aifon"],[/\bMacBook\b/gi,"mekbuk"],[/\biPad\b/gi,"aiped"],
  [/\bNike\b/gi,"naiki"],[/\bUniqlo\b/gi,"yuniklo"],[/\bShopee\b/gi,"sopi"],
  [/\bGrab\b/gi,"greb"],[/\bWhatsApp\b/gi,"wotsap"],[/\bYouTube\b/gi,"yutub"],
  [/\bSpotify\b/gi,"spotifai"],[/\bNetflix\b/gi,"netfliks"],[/\bMitsubishi\b/gi,"mitsubisi"],
  [/\bPorsche\b/gi,"porse"],[/\bLamborghini\b/gi,"lamborgini"],
  [/\bMobile\s+Legends\b/gi,"mobail lejens"],[/\bGenshin\s+Impact\b/gi,"gensin impak"],
  [/\bPush\s+rank\b/gi,"pus reng"],[/\bPro\s+player\b/gi,"pro pleyer"],[/\bTop\s+up\b/gi,"top ap"],
  [/\bPUBG\b/gi,"pab-ji"],[/\bValorant\b/gi,"valoran"],[/\bMinecraft\b/gi,"mainkraf"],
  [/\bRoblox\b/gi,"robloks"],[/\bBuff\b/gi,"baf"],[/\bGacha\b/gi,"gaca"],
  [/\bRank\b/gi,"reng"],[/\bNoob\b/gi,"nub"],[/\bAFK\b/gi,"a ef ka"],
  [/\bGGWP\b/gi,"ge ge we pe"],[/\bGG\b/gi,"ge ge"],[/\bLag\b/gi,"lek"],
  [/\bBug\b/gi,"bag"],[/\bCheater\b/gi,"citer"],[/\bCheat\b/gi,"cit"]
];
function cleanRepeat(t){
  let f=0;
  const out=t.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+|\b[a-zA-Z0-9-]+\.[a-zA-Z0-9.-]+\b|\b[a-zA-Z]{3,}\b/g,w=>{
    if(/[:@\/.]/.test(w))return w;
    const lw=w.toLowerCase();
    if(VALID_DBL.has(lw)||/^[IVXLCDM]+$/.test(w))return w;
    if(/^ma{3,}f$/i.test(w)){f++;return w[0]==="M
    
