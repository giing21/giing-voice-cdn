/* === 3A: Kamus Rumpun Teks, Terbilang, Desimal, Eja & Romawi === */
(function(W){"use strict";
W.GVS=W.GVS||{};
const LMAP={id:"Indonesia",en:"Inggris",zh:"China (Mandarin)",de:"Jerman",hi:"India (Hindi)",tl:"Filipina (Tagalog)",ja:"Jepang",ko:"Korea",ar:"Arab",ms:"Melayu",fr:"Prancis",es:"Spanyol",th:"Thailand",vi:"Vietnam",ru:"Rusia"};
const STYLES={auto:{n:"Otomatis AI (Ikuti Teks)"}};
[
  ["hukum","Hukum & Pemerintahan",0.95,1.00,1.09,0.16,"off",240,"mc","authoritative formal legal reader"],
  ["medis","Kesehatan & Medis",0.95,1.00,1.06,0.18,"off",235,"tutorial","calm clear medical educator"],
  ["digital","Teknologi & Digital",1.02,1.00,1.08,0.22,"off",190,"creator","modern tech presenter"],
  ["narasi","Sastra / Narasi & Cerita",0.92,1.00,1.03,0.34,"off",280,"drama","warm expressive Indonesian storyteller"],
  ["deskripsi","Deskripsi & Observasi",0.96,1.00,1.05,0.22,"off",230,"tutorial","clear vivid descriptive narrator"],
  ["eksposisi","Eksposisi & Eksplanasi",0.98,1.00,1.06,0.20,"off",225,"mc","clear informative explainer"],
  ["prosedur","Prosedur & Tutorial",0.96,1.00,1.06,0.18,"off",240,"tutorial","clear patient step-by-step instructor"],
  ["negosiasi","Negosiasi & Persuasi",1.04,1.00,1.10,0.26,"off",175,"creator","persuasive friendly speaker"],
  ["berita","Berita, Iklan & Dokumen",1.01,1.00,1.09,0.18,"off",205,"mc","clear authoritative news anchor"],
  ["math","Matematika & Statistika",0.94,1.00,1.05,0.18,"off",260,"tutorial","clear calm math teacher"],
  ["geografi","Geografi & IPS",0.96,1.00,1.06,0.20,"off",235,"tutorial","clear geography educator"],
  ["ekonomi","Ekonomi & Keuangan",0.99,1.00,1.08,0.18,"off",215,"mc","professional financial presenter"],
  ["sains","Sains, Kimia & Praktikum",0.95,1.00,1.06,0.18,"off",245,"tutorial","clear science laboratory educator"],
  ["daerah","Bahasa & Cerita Daerah",0.93,1.00,1.04,0.30,"off",260,"drama","warm traditional regional storyteller"],
  ["bola","Komentator Bola (Hype)",1.12,1.00,1.16,0.28,"off",115,"bola","explosive football commentator"],
  ["coach","Coach / Motivator Tegas",1.02,1.00,1.15,0.22,"off",195,"coach","commanding sports coach"],
  ["creator","Konten Kreator Viral",1.08,1.00,1.12,0.26,"off",145,"creator","energetic viral content creator"],
  ["gamer","Gamer Tanpa Wajah",1.10,1.00,1.14,0.26,"off",125,"gamer","fast hype faceless gaming streamer"],
  ["mc","Pembawa Acara / Host TV",1.03,1.00,1.12,0.22,"off",185,"mc","charismatic television host MC"],
  ["drama","Drama / Dubbing Film",0.91,1.00,1.02,0.35,"off",300,"drama","emotional cinematic drama actor"],
  ["singer","Penyanyi Pop / Harmonizer",0.95,1.00,1.10,0.45,"soft",220,"singer","melodic expressive singer"],
  ["trailer","Narator Trailer Epik",0.87,0.92,1.18,0.25,"off",320,"trailer","deep epic movie trailer narrator"],
  ["code","Coding / Teknis & Data",0.95,1.00,1.06,0.16,"off",250,"tutorial","clear software engineer explainer"],
  ["normal","Narasi Alami",1.00,1.00,1.03,0.22,"off",185,"normal","natural conversational human"]
].forEach(x=>STYLES[x[0]]={n:x[1],rt:x[2],pt:x[3],pw:x[4],vb:x[5],tn:x[6],gp:x[7],pf:x[8],st:x[9]});

const NM=["nol","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan","sepuluh","sebelas"];
const BLN="Januari,Februari,Maret,April,Mei,Juni,Juli,Agustus,September,Oktober,November,Desember".split(",");
const BLN_S={jan:"Januari",feb:"Februari",mar:"Maret",apr:"April",mei:"Mei",jun:"Juni",jul:"Juli",agu:"Agustus",agt:"Agustus",sep:"September",sept:"September",okt:"Oktober",nov:"November",nop:"November",des:"Desember"};
const HRF={A:"A",B:"Be",C:"Ce",D:"De",E:"E",F:"Ef",G:"Ge",H:"Ha",I:"I",J:"Je",K:"Ka",L:"El",M:"Em",N:"En",O:"O",P:"Pe",Q:"Kiu",R:"Er",S:"Es",T:"Te",U:"U",V:"Ve",W:"We",X:"Eks",Y:"Ye",Z:"Zet"};
const fl=Math.floor;
function trb(n){
  n=fl(Number(n));if(!isFinite(n)||n < 0)return String(n);
  if(n < 12)return NM[n];if(n < 20)return NM[n-10]+" belas";
  if(n < 100)return NM[fl(n/10)]+" puluh"+(n%10?" "+NM[n%10]:"");
  if(n < 200)return"seratus"+(n%100?" "+trb(n%100):"");
  if(n < 1000)return NM[fl(n/100)]+" ratus"+(n%100?" "+trb(n%100):"");
  if(n < 2000)return"seribu"+(n%1000?" "+trb(n%1000):"");
  if(n < 1e6)return trb(fl(n/1000))+" ribu"+(n%1000?" "+trb(n%1000):"");
  if(n < 1e9)return trb(fl(n/1e6))+" juta"+(n%1e6?" "+trb(n%1e6):"");
  if(n < 1e12)return trb(fl(n/1e9))+" miliar"+(n%1e9?" "+trb(n%1e9):"");
  if(n < 1e15)return trb(fl(n/1e12))+" triliun"+(n%1e12?" "+trb(n%1e12):"");
  return String(n);
}
function dec(s){
  const p=String(s).trim().split(","),iv=trb(p[0].replace(/\./g,""));
  if(p.length < 2||!p[1])return iv;
  return iv+" koma "+p[1].split("").map(d=>NM[+d]||d).join(" ");
}
function ejaDigit(s){return String(s).replace(/\D/g,"").split("").map(d=>NM[+d]||d).join(" ");}
function ejaZero(s){
  const z=(String(s).match(/^0+/)||[""])[0],rest=String(s).slice(z.length);
  if(!rest)return Array(z.length).fill("nol").join(" ");
  return(z?Array(z.length).fill("nol").join(" ")+" ":"")+trb(rest);
}
function ejaHuruf(s){return String(s).toUpperCase().replace(/[^A-Z]/g,"").split("").map(c=>HRF[c]||c).join(" ");}
function rom(s){
  const m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let tot=0;
  for(let i=0;i < s.length;i++){const v=m[s[i]]||0,nx=m[s[i+1]]||0;if(!v)return 0;tot+=v < nx?-v:v;}
  return tot;
}
function ord(n){return n===1?"pertama":"ke"+trb(n);}
const LW={
  id:/\b(yang|dan|di|ke|dari|ini|itu|untuk|dengan|tidak|saya|kamu|kita|mereka|bisa|jika|maka|berapa|jumlah|membagi|skor|poin|hitung|kalau|sudah|belum|gimana|pasal|ayat|jalan|tagihan|bayar|lokasi|jadwal|hubungi|pelat|berpelat)\b/gi,
  en:/\b(the|and|is|are|to|of|in|that|for|with|you|this|have|from|not|can|will|your|hello|welcome|today|score|watch|how|what|why|their)\b/gi,
  de:/\b(der|die|das|und|ist|nicht|ich|sie|mit|für|auf|ein|eine|wie|hallo|danke|aber|oder|wenn|sehr)\b|[äöüß]/gi,
  tl:/\b(ang|mga|sa|na|ko|mo|siya|hindi|pero|kung|para|dahil|kumusta|salamat|po|naman|talaga|dito|iyon)\b/gi,
  fr:/\b(le|la|les|des|est|dans|pour|avec|pas|que|qui|une|bonjour|merci|vous|mais|très|nous)\b/gi,
  es:/\b(el|los|las|por|para|con|una|pero|como|hola|gracias|esta|todo|muy|donde|porque)\b|[ñ¿¡]/gi,
  ms:/\b(awak|kerana|sahaja|taknak|korang|encik|puan|macam mana|hendak|bolehkah)\b/gi
};
W.GVS.lex={LMAP,STYLES,trb,dec,ejaDigit,ejaZero,ejaHuruf,rom,ord,BLN,BLN_S,LW};
})(window);

/* === 3B: Normalisasi Bagian 2 (Mata Uang, Geografi, Sains, Dokumen, Romawi & Ribuan) === */
(function(W){"use strict";
const L=W.GVS.lex;if(!L)return;
const {trb,dec,rom,ord,BLN}=L;
const N="(\\d+(?:\\.\\d{3})*(?:,\\d+)?)";
const DIR={LU:"Lintang Utara",LS:"Lintang Selatan",BT:"Bujur Timur",BB:"Bujur Barat"};
const ZON={WIB:"Waktu Indonesia Barat",WITA:"Waktu Indonesia Tengah",WIT:"Waktu Indonesia Timur"};
const SCL={t:"triliun",triliun:"triliun",m:"miliar",miliar:"miliar",jt:"juta",juta:"juta",rb:"ribu",ribu:"ribu"};
const CUR=[
  [/\b(?:USD|\$)\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"dolar Amerika Serikat"],
  [/\b(?:EUR|€)\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"euro"],
  [/\b(?:JPY|¥)\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"yen Jepang"],
  [/\bSGD\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"dolar Singapura"],
  [/\b(?:MYR|RM)\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"ringgit Malaysia"],
  [/\bSAR\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"riyal Arab Saudi"],
  [/\b(?:GBP|£)\s*(\d+(?:\.\d{3})*(?:,\d+)?)/gi,"poundsterling"]
];
const CHEM=[
  [/\bH2SO4\b/g,"ha dua es o empat"],[/\bCaCO3\b/g,"ce a ce o tiga"],[/\bC6H12O6\b/g,"ce enam ha dua belas o enam"],
  [/\bNaCl\b/g,"en a ce el"],[/\bNaOH\b/g,"en a o ha"],[/\bHCl\b/g,"ha ce el"],
  [/\bNH3\b/g,"en ha tiga"],[/\bCH4\b/g,"ce ha empat"],[/\bH2O\b/g,"ha dua o"],
  [/\bCO2\b/g,"ce o dua"],[/\bO2\b/g,"o dua"],[/\bN2\b/g,"en dua"]
];
const DOC=[
  [/\bYth\.\s*/gi,"Yang terhormat "],[/\ba\.n\.\s*/gi,"atas nama "],[/\bu\.p\.\s*/gi,"untuk perhatian "],
  [/\bs\.d\.|\bs\/d\b/gi,"sampai dengan"],[/\bdkk\.(?!\w)|\bdkk\b/gi,"dan kawan-kawan"],
  [/\bdll\.(?!\w)|\bdll\b/gi,"dan lain-lain"],[/\bdst\.(?!\w)|\bdst\b/gi,"dan seterusnya"],
  [/\bdsb\.(?!\w)|\bdsb\b/gi,"dan sebagainya"],[/\bTbk\.(?!\w)|\bTbk\b/g,"terbuka"],
  [/\bNo\.\s*/gi,"Nomor "],[/\bHal\.\s*/gi,"halaman "],[/\bTgl\.\s*/gi,"tanggal "],[/\bThn\.\s*/gi,"tahun "],
  [/\bdr\.\s*/gi,"dokter "],[/\bDr\s+(?=[A-Z])/g,"dokter "],
  [/\bNPWP\b/g,"en pe we pe"],[/\bNIK\b/g,"en i ka"],[/\bKTP\b/g,"ka te pe"],
  [/\bAPBN\b/g,"a pe be en"],[/\bAPBD\b/g,"a pe be de"],[/\bPDB\b/g,"pe de be"],
  [/\bUMKM\b/g,"u em ka em"],[/\bPT\b/g,"pe te"],[/\bCV\b/g,"ce ve"]
];
const UNITS=[
  [new RegExp(N+"\\s*(?:s|dtk|detik)\\s*\\/\\s*km\\b","gi"),(_,n)=>dec(n)+" detik per kilometer"],
  [new RegExp(N+"\\s*(?:mnt|min|menit)\\s*\\/\\s*km\\b","gi"),(_,n)=>dec(n)+" menit per kilometer"],
  [new RegExp(N+"\\s*km\\s*\\/\\s*(?:jam|h)\\b","gi"),(_,n)=>dec(n)+" kilometer per jam"],
  [new RegExp(N+"\\s*m\\s*\\/\\s*(?:s|dtk)\\b","gi"),(_,n)=>dec(n)+" meter per detik"],
  [/\bkm\s*\/\s*jam\b/gi,"kilometer per jam"],[/\bm\s*\/\s*s\b/gi,"meter per detik"],[/\/\s*km\b/gi," per kilometer"],
  [new RegExp(N+"\\s*mdpl\\b","gi"),(_,n)=>dec(n)+" meter di atas permukaan laut"],
  [new RegExp(N+"\\s*km(?:²|\\^2)","gi"),(_,n)=>dec(n)+" kilometer persegi"],
  [new RegExp(N+"\\s*m(?:²|\\^2)","gi"),(_,n)=>dec(n)+" meter persegi"],
  [new RegExp(N+"\\s*m(?:³|\\^3)","gi"),(_,n)=>dec(n)+" meter kubik"],
  [new RegExp(N+"\\s*Mbps\\b","gi"),(_,n)=>dec(n)+" megabit per detik"],
  [new RegExp(N+"\\s*kWh\\b","gi"),(_,n)=>dec(n)+" kilowatt jam"],
  [new RegExp(N+"\\s*mm\\b","gi"),(_,n)=>dec(n)+" milimeter"],[new RegExp(N+"\\s*cm\\b","gi"),(_,n)=>dec(n)+" sentimeter"],
  [new RegExp(N+"\\s*km\\b","gi"),(_,n)=>dec(n)+" kilometer"],[new RegExp(N+"\\s*ha\\b","gi"),(_,n)=>dec(n)+" hektare"],
  [new RegExp(N+"\\s*mg\\b","gi"),(_,n)=>dec(n)+" miligram"],[new RegExp(N+"\\s*gr\\b","gi"),(_,n)=>dec(n)+" gram"],
  [new RegExp(N+"\\s*kg\\b","gi"),(_,n)=>dec(n)+" kilogram"],[new RegExp(N+"\\s*kw\\b","gi"),(_,n)=>dec(n)+" kuintal"],
  [new RegExp(N+"\\s*ml\\b","gi"),(_,n)=>dec(n)+" mililiter"],[new RegExp(N+"\\s*cc\\b","gi"),(_,n)=>dec(n)+" sentimeter kubik"],
  [new RegExp(N+"\\s*Watt\\b","gi"),(_,n)=>dec(n)+" watt"],[new RegExp(N+"\\s*Volt\\b","gi"),(_,n)=>dec(n)+" volt"],
  [new RegExp(N+"\\s*Hz\\b","gi"),(_,n)=>dec(n)+" hertz"],[new RegExp(N+"\\s*GB\\b","gi"),(_,n)=>dec(n)+" gigabita"],
  [new RegExp(N+"\\s*MB\\b","gi"),(_,n)=>dec(n)+" megabita"],[new RegExp(N+"\\s*TB\\b","gi"),(_,n)=>dec(n)+" terabita"],
  [new RegExp(N+"\\s*m\\b","g"),(_,n)=>dec(n)+" meter"],[new RegExp(N+"\\s*g\\b","g"),(_,n)=>dec(n)+" gram"],
  [new RegExp(N+"\\s*[lL]\\b","g"),(_,n)=>dec(n)+" liter"],[new RegExp(N+"\\s*W\\b","g"),(_,n)=>dec(n)+" watt"],
  [new RegExp(N+"\\s*V\\b","g"),(_,n)=>dec(n)+" volt"]
];
function normalizeBase(c,lang){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id"){
    r(/(\d+(?:[.,]\d+)?)\s*s\s*\/\s*km\b/gi,"$1 seconds per kilometer");
    r(/°\s?C\b/gi," degrees celsius");r(/°\s?F\b/gi," degrees fahrenheit");
    r(/->|→/g," to ");r(/<-|←/g," from ");return{c,f};
  }
  r(/\bRp\.?\s*(\d+(?:\.\d{3})*(?:,\d+)?)\s*(T|triliun|M|miliar|jt|juta|rb|ribu)\b/gi,(_,n,u)=>dec(n)+" "+SCL[u.toLowerCase()]+" rupiah");
  r(/\bRp\.?\s*(\d+(?:\.\d{3})*)(?:,(\d{1,2}))?(?!\d)/gi,(_,n,sn)=>trb(n.replace(/\./g,""))+" rupiah"+(sn&&Number(sn)?" "+trb(sn)+" sen":""));
  CUR.forEach(x=>r(x[0],(_,n)=>dec(n)+" "+x[1]));
  r(/(\d+)\s*°\s*(\d+)\s*['’′]\s*(\d+)\s*["”″]?\s*(LU|LS|BT|BB)\b/g,(_,d,m,s,dr)=>trb(d)+" derajat "+trb(m)+" menit "+trb(s)+" detik "+DIR[dr]);
  r(/(\d+)\s*°\s*(\d+)\s*['’′]\s*(LU|LS|BT|BB)\b/g,(_,d,m,dr)=>trb(d)+" derajat "+trb(m)+" menit "+DIR[dr]);
  r(/\b(LU|LS|BT|BB)\b/g,(_,dr)=>DIR[dr]);
  r(/\bskala\s+(\d+(?:\.\d{3})*)\s*:\s*(\d+(?:\.\d{3})*)\b/gi,(_,a,b)=>"skala "+trb(a.replace(/\./g,""))+" banding "+trb(b.replace(/\./g,"")));
  r(new RegExp(N+"\\s*°\\s*C\\b","gi"),(_,n)=>dec(n)+" derajat Celcius");
  r(new RegExp(N+"\\s*°\\s*F\\b","gi"),(_,n)=>dec(n)+" derajat Fahrenheit");
  r(/(?:\b(?:pukul|jam)\s+)?\b(\d{1,2})[:.](\d{2})\s*(WIB|WITA|WIT)\b/g,(_,h,m,z)=>"pukul "+trb(h)+(Number(m)?" lewat "+trb(m)+" menit":"")+" "+ZON[z]);
  r(/\b(\d{1,2})\s*[-/]\s*(\d{1,2})\s*[-/]\s*(\d{4})\b/g,(m,d,bl,y)=>{const bi=Number(bl),di=Number(d);return(bi>=1&&bi<=12&&di>=1&&di<=31)?trb(di)+" "+BLN[bi-1]+" "+trb(y):m;});
  r(/\b(tanggal|tgl\.?)\s+(\d{1,2})\s*[-/]\s*(\d{1,2})\b/gi,(_,k,d,bl)=>{const bi=Number(bl);return"tanggal "+trb(d)+" "+(BLN[bi-1]||("bulan "+bl));});
  r(/\b(Bab|Kelas|Pasal|Bagian|Jilid|Semester|Tingkat|Tahap|Sesi|Juara|Edisi|Volume)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+trb(v):m;});
  r(/\b(Abad|Perang Dunia|Raja(?:\s+[A-Z][a-z]+){0,2}|Sultan(?:\s+[A-Z][a-z]+){0,2}|Paus(?:\s+[A-Z][a-z]+){0,2}|Kaisar(?:\s+[A-Z][a-z]+){0,2}|Hamengkubuwono|Generasi|Revolusi Industri)\s+([IVXLCDM]+)\b/gi,(m,k,rn)=>{if(rn!==rn.toUpperCase())return m;const v=rom(rn);return v?k+" "+ord(v):m;});
  CHEM.forEach(x=>r(x[0],x[1]));DOC.forEach(x=>r(x[0],x[1]));UNITS.forEach(x=>r(x[0],x[1]));
  r(/\b(\d{1,3}(?:\.\d{3})+)(,\d+)?\b/g,(_,a,b)=>dec(a+(b||"")));
  r(/\bdi\s+(hitung|tambah|kurang|bagi|kali|dapatkan|dapat|ambil|beli|jual|buat|tonton|mainkan|pakai|kirim|tulis|baca|lihat|cek|pilih|ubah|ganti|simpan|hapus|kasih|kasi|beri|berikan|bawa|taruh|ajak|potong|masukkan)\b/gi,"di$1");
  r(/\b([a-z]{3,})\s+nya\b/gi,"$1nya");r(/\bpoints?\b/gi,"poin");r(/\bscores?\b/gi,"skor");
  r(/\byg\b/gi,"yang");r(/\bdgn\b/gi,"dengan");r(/\bbgt\b/gi,"banget");r(/\bkrn\b/gi,"karena");
  r(/\b(sdh|udh)\b/gi,"sudah");r(/\bblm\b/gi,"belum");r(/\butk\b/gi,"untuk");r(/\bdr\b/g,"dari");
  r(/\bjd\b/gi,"jadi");r(/\btp\b/gi,"tapi");r(/\bsm\b/gi,"sama");r(/\bgmn\b/gi,"gimana");
  r(/\bknp\b/gi,"kenapa");r(/\bkm\b/g,"kamu");r(/\bWA\b/g,"WhatsApp");r(/\bIG\b/g,"Instagram");
  r(/\bYT\b/g,"YouTube");r(/\bHP\b/g,"hape");r(/\s&\s/g," dan ");
  r(/->|→/g," menuju ");r(/<-|←/g," kembali ke ");r(/↗|📈/g," grafik naik, ");r(/↘|📉/g," grafik turun, ");
  r(/✅|✔|✓/g," benar, ");r(/❌|✖|✗/g," salah, ");
  return{c,f};
}
W.GVS.norm={normalizeBase};
})(window);

/* === 3C: Normalisasi Bagian 3 (Hukum, Internet/Domain, Alamat/Medis, Serapan & Prosody) === */
(function(W){"use strict";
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
  r(/\bUUD\s+(\d{4})\b/g,(_,y)=>"Undang-Undang Dasar "+trb(y));
  r(/\bUUD\b/g,"Undang-Undang Dasar");
  r(/\bUU\s+No\.?\s*(\d+)\s+Tahun\s+(\d{4})\b/gi,(_,n,y)=>"Undang-Undang Nomor "+trb(n)+" Tahun "+trb(y));
  r(/\bUU\b/g,"Undang-Undang");
  r(/\bPasal\s+(\d+)\s+Ayat\s*\((\d+)\)/gi,(_,p,a)=>"Pasal "+trb(p)+" Ayat "+trb(a));
  r(/\bAyat\s*\((\d+)\)/gi,(_,a)=>"Ayat "+trb(a));
  r(/\bPasal\s+(\d+)\b/gi,(_,p)=>"Pasal "+trb(p));
  r(/\bPP\b/g,"Peraturan Pemerintah");r(/\bPerpres\b/gi,"Peraturan Presiden");r(/\bPerda\b/gi,"Peraturan Daerah");
  r(/\bKUHPer\b/g,"ka u ha per");r(/\bKUHP\b/g,"ka u ha pe");r(/\bSK\b/g,"es ka");
  r(/\bRT\.?\s*(\d+)\s*(?:\/|\s+)\s*RW\.?\s*(\d+)\b/gi,(_,a,b)=>"er te "+ejaZero(a)+" er we "+ejaZero(b));
  r(/\bRT\.?\s*(\d+)\b/g,(_,a)=>"er te "+ejaZero(a));r(/\bRW\.?\s*(\d+)\b/g,(_,a)=>"er we "+ejaZero(a));
  r(/\bKel\.\s*/gi,"Kelurahan ");r(/\bKec\.\s*/gi,"Kecamatan ");r(/\bKab\.\s*/gi,"Kabupaten ");r(/\bProv\.\s*/gi,"Provinsi ");
  r(/\b(\d+)\s*\/\s*(\d+)\s*mmHg\b/gi,(_,a,b)=>trb(a)+" per "+trb(b)+" milimeter air raksa");
  r(/\bmmHg\b/gi,"milimeter air raksa");
  r(/(\d+(?:,\d+)?)\s*mg\s*\/\s*dL\b/gi,(_,n)=>dec(n)+" miligram per desiliter");
  r(/\bmg\s*\/\s*dL\b/gi,"miligram per desiliter");
  r(/\b(\d+)\s*[x×]\s*(\d+)\s*(sehari|hari|minggu|bulan|kapsul|tablet|sendok)\b/gi,(_,a,b,u)=>trb(a)+" kali "+trb(b)+" "+u);
  r(/\bJl\.\s*/gi,"Jalan ");r(/\bGg\.\s*/gi,"Gang ");r(/\bGd\.\s*/gi,"Gedung ");
  r(/\bKm\.\s*(\d+)\b/gi,(_,n)=>"Kilometer "+trb(n));
  r(/\bLt\.?\s*(\d+)\b/gi,(_,n)=>"Lantai "+trb(n));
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
  r(/([a-zA-Z])\s*:\s*/g,"$1: ");
  r(/,\s*,+/g,",");r(/,\s*([.!?])/g,"$1");
  r(/\s+([,.;:!?])/g,"$1");
  return{c:c.replace(/\s+/g," ").trim(),f};
}
W.GVS.normExt={applyPre,applyPost};
})(window);
    
