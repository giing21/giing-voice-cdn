/* MULAI: v6-n1.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const L=W.GVS.lex;if(!L)return;
const {trb,dec,BLN}=L;
const N="(\\d+(?:\\.\\d{3})*(?:,\\d+)?)";
const DIR={LU:"Lintang Utara",LS:"Lintang Selatan",BT:"Bujur Timur",BB:"Bujur Barat"};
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
  [/\bNaCl\b/g,"en a ce el"],[/\bNaOH\b/g,"en a o ha"],[/\bHCl\b/g,"ha ce el"],[/\bNH3\b/g,"en ha tiga"],
  [/\bCH4\b/g,"ce ha empat"],[/\bH2O\b/g,"ha dua o"],[/\bCO2\b/g,"ce o dua"],[/\bO2\b/g,"o dua"],[/\bN2\b/g,"en dua"]
];
const DOC=[
  [/\bYth\.\s*/gi,"Yang terhormat "],[/\ba\.n\.\s*/gi,"atas nama "],[/\bu\.p\.\s*/gi,"untuk perhatian "],
  [/\bs\.d\.|\bs\/d\b/gi,"sampai dengan"],[/\bdkk\.(?!\w)|\bdkk\b/gi,"dan kawan-kawan"],
  [/\bdll\.(?!\w)|\bdll\b/gi,"dan lain-lain"],[/\bdst\.(?!\w)|\bdst\b/gi,"dan seterusnya"],
  [/\bdsb\.(?!\w)|\bdsb\b/gi,"dan sebagainya"],[/\bTbk\.(?!\w)|\bTbk\b/g,"terbuka"],
  [/\bNo\.\s*/gi,"Nomor "],[/\bHal\.\s*/gi,"halaman "],[/\bTgl\.\s*/gi,"tanggal "],[/\bThn\.\s*/gi,"tahun "],
  [/\bdr\.\s*/gi,"dokter "],[/\bDr\s+(?=[A-Z])/g,"dokter "],[/\bNPWP\b/g,"en pe we pe"],
  [/\bNIK\b/g,"en i ka"],[/\bKTP\b/g,"ka te pe"],[/\bAPBN\b/g,"a pe be en"],[/\bAPBD\b/g,"a pe be de"],
  [/\bPDB\b/g,"pe de be"],[/\bUMKM\b/g,"u em ka em"],[/\bPT\b/g,"pe te"],[/\bCV\b/g,"ce ve"]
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
  if(lang!=="id"){r(/(\d+(?:[.,]\d+)?)\s*s\s*\/\s*km\b/gi,"$1 seconds per kilometer");r(/°\s?C\b/gi," degrees celsius");r(/°\s?F\b/gi," degrees fahrenheit");r(/->|→/g," to ");r(/<-|←/g," from ");return{c,f};}
  // Fix #2: Tangkap rentang jam (08.00 - 21.00) & desimal 0.xxx (0.125 kg) sebelum aturan ribuan
  const fmtJ=(h,m)=>"pukul "+(+h===0?"nol nol":trb(+h))+(+m>0?" lewat "+trb(+m)+" menit":"");
  r(/\b([01]?\d|2[0-3])\.([0-5]\d)\s*(?:-|–|—|sampai(?:\s+dengan)?|s\.d\.|s\/d)\s*([01]?\d|2[0-3])\.([0-5]\d)\b/gi,(_,h1,m1,h2,m2)=>fmtJ(h1,m1)+" sampai "+fmtJ(h2,m2));
  r(/(^|[^a-zA-Z\d.])0\.(\d{1,6})(?![.\d])/g,"$10,$2");
  r(/(^|[^a-zA-Z\d.])(\d+)\.(\d{1,2})(?![.\d])/g,(m,p,a,b)=>(a.length===2&&a[0]==="0"&&b.length===2)?m:(p+a+","+b));
  r(/\bRp\.?\s*(\d+(?:\.\d{3})*(?:,\d+)?)\s*(T|triliun|M|miliar|jt|juta|rb|ribu)\b/gi,(_,n,u)=>dec(n)+" "+SCL[u.toLowerCase()]+" rupiah");
  r(/\bRp\.?\s*(\d+(?:\.\d{3})*)(?:,(\d{1,2}))?(?!\d)/gi,(_,n,sn)=>trb(n.replace(/\./g,""))+" rupiah"+(sn&&Number(sn)?" "+trb(sn)+" sen":""));
  CUR.forEach(x=>r(x[0],(_,n)=>dec(n)+" "+x[1]));
  r(/(\d+)\s*°\s*(\d+)\s*['’′]\s*(\d+)\s*["”″]?\s*(LU|LS|BT|BB)\b/g,(_,d,m,s,dr)=>trb(d)+" derajat "+trb(m)+" menit "+trb(s)+" detik "+DIR[dr]);
  r(/(\d+)\s*°\s*(\d+)\s*['’′]\s*(LU|LS|BT|BB)\b/g,(_,d,m,dr)=>trb(d)+" derajat "+trb(m)+" menit "+DIR[dr]);
  r(/\b(LU|LS|BT|BB)\b/g,(_,dr)=>DIR[dr]);
  r(/\bskala\s+(\d+(?:\.\d{3})*)\s*:\s*(\d+(?:\.\d{3})*)\b/gi,(_,a,b)=>"skala "+trb(a.replace(/\./g,""))+" banding "+trb(b.replace(/\./g,"")));
  r(new RegExp(N+"\\s*°\\s*C\\b","gi"),(_,n)=>dec(n)+" derajat Celcius");
  r(new RegExp(N+"\\s*°\\s*F\\b","gi"),(_,n)=>dec(n)+" derajat Fahrenheit");
  r(/\b(tanggal|tgl\.?)\s+(\d{1,2})\s*[-/]\s*(\d{1,2})\b/gi,(_,k,d,bl)=>{const bi=Number(bl);return"tanggal "+trb(d)+" "+(BLN[bi-1]||("bulan "+bl));});
  CHEM.forEach(x=>r(x[0],x[1]));DOC.forEach(x=>r(x[0],x[1]));UNITS.forEach(x=>r(x[0],x[1]));
  r(/\b([1-9]\d{0,2}(?:\.\d{3})+)(,\d+)?\b/g,(_,a,b)=>dec(a+(b||"")));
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
W.GVS._ok.n1=1;
})(window);
/* SELESAI: v6-n1.js */
