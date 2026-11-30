/* MULAI: v6-lex.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const LMAP={id:"Indonesia",en:"Inggris",zh:"China (Mandarin)",de:"Jerman",hi:"India (Hindi)",tl:"Filipina (Tagalog)",ja:"Jepang",ko:"Korea",ar:"Arab",ms:"Melayu",fr:"Prancis",es:"Spanyol",th:"Thailand",vi:"Vietnam",ru:"Rusia"};
const STYLES={auto:{n:"Otomatis AI (Ikuti Teks)"}};
[
  ["hukum","Hukum & Pemerintahan",0.95,1.00,1.09,0.16,"off",240,"mc","authoritative formal legal reader"],
  ["medis","Kesehatan & Medis",0.95,1.00,1.06,0.18,"off",235,"tutorial","calm clear medical educator"],
  ["digital","Teknologi & Digital",1.02,1.00,1.08,0.22,"off",190,"creator","modern tech presenter"],
  ["kamus","Kamus KBBI & Linguistik",0.94,1.00,1.05,0.18,"off",260,"tutorial","clear Indonesian lexicographer"],
  ["genz","Santai / Gaul Gen Z",1.06,1.00,1.08,0.26,"off",150,"creator","casual expressive Gen Z Indonesian speaker"],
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
  n=fl(Number(n));if(!isFinite(n)||n<0)return String(n);
  if(n<12)return NM[n];if(n<20)return NM[n-10]+" belas";
  if(n<100)return NM[fl(n/10)]+" puluh"+(n%10?" "+NM[n%10]:"");
  if(n<200)return"seratus"+(n%100?" "+trb(n%100):"");
  if(n<1000)return NM[fl(n/100)]+" ratus"+(n%100?" "+trb(n%100):"");
  if(n<2000)return"seribu"+(n%1000?" "+trb(n%1000):"");
  if(n<1e6)return trb(fl(n/1000))+" ribu"+(n%1000?" "+trb(n%1000):"");
  if(n<1e9)return trb(fl(n/1e6))+" juta"+(n%1e6?" "+trb(n%1e6):"");
  if(n<1e12)return trb(fl(n/1e9))+" miliar"+(n%1e9?" "+trb(n%1e9):"");
  if(n<1e15)return trb(fl(n/1e12))+" triliun"+(n%1e12?" "+trb(n%1e12):"");
  return String(n);
}
function dec(s){
  const p=String(s).trim().split(","),iv=trb(p[0].replace(/\./g,""));
  if(p.length<2||!p[1])return iv;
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
  for(let i=0;i<s.length;i++){const v=m[s[i]]||0,nx=m[s[i+1]]||0;if(!v)return 0;tot+=v<nx?-v:v;}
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
W.GVS._ok.lex=1;
})(window);
/* SELESAI: v6-lex.js */
  
