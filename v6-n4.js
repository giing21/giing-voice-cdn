/* MULAI: v6-n4.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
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
  [/\bspill\s+the\s+tea\b/gi,"spil de ti"],[/\bwhich\s+is\b/gi,"wic is"],[/\bred\s+flag\b/gi,"red flek"],[/\bgreen\s+flag\b/gi,"grin flek"],[/\bb\s+aja\b/gi,"biasa aja"],
  [/\b(?:a?w+k+w+k+\w*|a?w+o+k+w+o+k+\w*)\b/gi,"ha ha ha"],[/\b(?:ha){3,}\w*\b/gi,"ha ha ha"],[/\bhaha\b/gi,"ha ha"],[/\b(?:he){2,}\b/gi,"he he"],
  [/\bdg\b/gi,"dengan"],[/\butuk\b/gi,"untuk"],[/\bklo\b/gi,"kalau"],[/\bgpp\b/gi,"gak papa"],[/\bcmn\b/gi,"cuman"],[/\bskrg\b/gi,"sekarang"],
  [/\bbsk\b/gi,"besok"],[/\bkmrn\b/gi,"kemarin"],[/\borg\b/gi,"orang"],[/\bmhs\b/gi,"mahasiswa"],[/\botw\b/gi,"o te we"],[/\bbtw\b/gi,"bai de wei"],
  [/\bfyi\b/gi,"ef wai ai"],[/\btbh\b/gi,"ti bi eic"],[/\bimh?o\b/gi,"ai em o"],[/\bidk\b/gi,"ai don no"],[/\bcod\b/gi,"ce o de"],[/\btf\b/gi,"te ef"],
  [/\bfyp\b/gi,"ef ye pe"],[/\bpov\b/gi,"pe o ve"],[/\bootd\b/gi,"o o te de"],[/\bgws\b/gi,"ge we es"],[/\bhbd\b/gi,"ha be de"],[/\btbl\b/gi,"te be el"],
  [/\bkbl\b/gi,"ka be el"],[/\bygy\b/gi,"ye ge ye"],[/\bytta\b/gi,"ye te te a"],[/\birt\b/gi,"i er te"],[/\bwfh\b/gi,"we ef ha"],[/\bwfo\b/gi,"we ef o"],
  [/\bliteral(?:ly)?\b/gi,"literli"],[/\bghosting\b/gi,"gosting"],[/\bhealing\b/gi,"hiling"],[/\boverthinking\b/gi,"overtingking"],[/\brelate\b/gi,"rilet"],
  [/\bcringe\b/gi,"krinj"],[/\bflexing\b/gi,"fleksing"],[/\bsalty\b/gi,"salti"],[/\bsavage\b/gi,"sevej"],[/\bvibes\b/gi,"vaibs"],[/\bvibe\b/gi,"vaib"],
  [/\beffort\b/gi,"efort"],[/\bbestie\b/gi,"besti"],[/\bcircle\b/gi,"sirkel"],[/\btoxic\b/gi,"toksik"],[/\bburnout\b/gi,"bern-aut"],[/\bslay\b/gi,"slei"],
  [/\brizz\b/gi,"riz"],[/\byapping\b/gi,"yeping"],[/\bgatekeep\b/gi,"getkip"],[/\bspill\b/gi,"spil"],[/\blowkey\b/gi,"loki"],[/\bhighkey\b/gi,"haiki"],[/\blho\b/gi,"lo"],[/\bnjir\b/gi,"anjir"]
];
function scoreHomo(it,txt){
  let ts=(txt.match(it.t)||[]).length,ps=(txt.match(it.p)||[]).length;
  if(it.r==="méntal"){if(/\bkena\s+mental\b/i.test(txt))ts+=2;if(/\bmental\s+(?:kena|mengenai)\b/i.test(txt))ps+=2;}
  return ts-ps;
}
function apply11(c,lang,fullSent){
  let f=0;const r=(re,fn)=>{const b=c;c=c.replace(re,fn);if(b!==c)f++;};
  if(lang!=="id")return{c,f};
  HOMO.forEach(it=>{if(!it.re.test(c))return;it.re.lastIndex=0;let diff=scoreHomo(it,c);if(diff===0&&fullSent)diff=scoreHomo(it,fullSent);if(diff>0)r(it.re,m=>cap(m,it.r));});
  r(/(\d+\s*)?\bkl\b/gi,(m,d)=>d?m:"kalau");r(/(\d+\s*)?\bdl\b/gi,(m,d)=>d?m:"dulu");r(/(\d+\s*)?\bdm\b/gi,(m,d)=>d?m:"de em");
  SLANG.forEach(x=>r(x[0],x[1]));return{c,f};
}
const CHARS={host:{v:"id-ID-ArdiNeural",g:"M",dr:0.03,dp:0},narator:{v:"id-ID-GadisNeural",g:"F",dr:0,dp:0},tamu:{v:"id-ID-ArdiNeural",g:"M",dr:-0.04,dp:-0.16},sistem:{v:"id-ID-GadisNeural",g:"F",dr:0.09,dp:0.08}};
const VALID_DBL=new Set("www,saat,maaf,taat,manfaat,jemaat,syafaat,jumat,koordinator,zoologi".split(","));
const ACRONYM=/^(WIB|WITA|WIT|USD|EUR|JPY|SGD|MYR|SAR|GBP|IDR|KTP|NIK|NPWP|APBN|APBD|PDB|UMKM|UUD|KUHP|RSUD|BPJS|QRIS|GPS|PIN|OTP|PUBG|AFK|GGWP|BTW|FYI|TBH|IMO|IDK|COD|FYP|POV|OOTD|GWS|HBD|TBL|KBL|YGY|YTTA|IRT|WFH|WFO|BPS|AI|DNA|CPU|GPU|FPS|RAM|ROM|HDMI|USB|SIM|LED|LCD|OLED|AMOLED)$/;
const BRAND_GAME=[
  [/\bH\s*&\s*M\b/gi,"eic en em"],[/\bXiaomi\b/gi,"siaomi"],[/\bAcer\b/gi,"eser"],[/\biPhone\b/gi,"aifon"],[/\bMacBook\b/gi,"mekbuk"],[/\biPad\b/gi,"aiped"],
  [/\bNike\b/gi,"naiki"],[/\bUniqlo\b/gi,"yuniklo"],[/\bShopee\b/gi,"sopi"],[/\bGrab\b/gi,"greb"],[/\bWhatsApp\b/gi,"wotsap"],[/\bYouTube\b/gi,"yutub"],
  [/\bSpotify\b/gi,"spotifai"],[/\bNetflix\b/gi,"netfliks"],[/\bMitsubishi\b/gi,"mitsubisi"],[/\bPorsche\b/gi,"porse"],[/\bLamborghini\b/gi,"lamborgini"],
  [/\bMobile\s+Legends\b/gi,"mobail lejens"],[/\bGenshin\s+Impact\b/gi,"gensin impak"],[/\bPush\s+rank\b/gi,"pus reng"],[/\bPro\s+player\b/gi,"pro pleyer"],
  [/\bTop\s+up\b/gi,"top ap"],[/\bPUBG\b/gi,"pab-ji"],[/\bValorant\b/gi,"valoran"],[/\bMinecraft\b/gi,"mainkraf"],[/\bRoblox\b/gi,"robloks"],
  [/\bBuff\b/gi,"baf"],[/\bGacha\b/gi,"gaca"],[/\bRank\b/gi,"reng"],[/\bNoob\b/gi,"nub"],[/\bAFK\b/gi,"a ef ka"],[/\bGGWP\b/gi,"ge ge we pe"],
  [/\bGG\b/gi,"ge ge"],[/\bLag\b/gi,"lek"],[/\bBug\b/gi,"bag"],[/\bCheater\b/gi,"citer"],[/\bCheat\b/gi,"cit"]
];
function cleanRepeat(t){
  let f=0;
  const out=t.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+|\b[a-zA-Z0-9-]+\.[a-zA-Z0-9.-]+\b|\b[a-zA-Z]{3,}\b/g,w=>{
    if(/[:@\/.]/.test(w))return w;
    const lw=w.toLowerCase();
    if(VALID_DBL.has(lw)||/^[IVXLCDM]+$/.test(w))return w;
    if(/^ma{3,}f$/i.test(w)){f++;return w[0]==="M"?"Maaf":"maaf";}
    if(/^sa{3,}t$/i.test(w)){f++;return w[0]==="S"?"Saat":"saat";}
    if(/^ta{3,}t$/i.test(w)){f++;return w[0]==="T"?"Taat":"taat";}
    const nw=w.replace(/([a-zA-Z])\1{2,}/g,"$1");if(nw!==w)f++;return nw;
  });
  return{c:out,f};
}
function tagEmoRaw(body){
  return body.replace(/(?:[^.!?\n]|\.(?=[a-zA-Z0-9]))+(?:[!?]+|\.{3}|…|\.)?/g,seg=>{
    const clean=seg.replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/g,"");
    const caps=(clean.match(/\b[A-Z]{3,}\b/g)||[]).filter(w=>!ACRONYM.test(w)&&!/^[IVXLCDM]+$/.test(w));
    if(caps.length<2)return seg;
    const out=seg.replace(/([!?]+|\.{3}|…|\.)\s*$/," ⟦EM:H⟧$1");
    return out===seg?(seg+" ⟦EM:H⟧"):out;
  });
}
function detectEmo(s){
  const caps=(s.match(/\b[A-Z]{3,}\b/g)||[]).filter(w=>!ACRONYM.test(w)&&!/^[IVXLCDM]+$/.test(w));
  if(/⟦EM:H⟧/.test(s)||caps.length>=2||/!!/.test(s))return{e:"bersemangat",dr:0.09,dp:0,gd:0};
  if(/\.{3}|…/.test(s))return{e:"dramatis_sedih",dr:-0.12,dp:0,gd:180};
  return{e:"netral",dr:0,dp:0,gd:0};
}
function pre15(c,lang){let f=0;c=tagEmoRaw(c);if(lang==="id"){const b=c;c=c.replace(/\bH\s*&\s*M\b/gi,"eic en em");if(b!==c)f++;}const cr=cleanRepeat(c);return{c:cr.c,f:f+cr.f};}
function apply15(c,lang){let f=0;if(lang!=="id")return{c,f};BRAND_GAME.forEach(x=>{const b=c;c=c.replace(x[0],x[1]);if(b!==c)f++;});return{c,f};}
W.GVS.norm11={apply11};W.GVS.norm15={CHARS,cleanRepeat,detectEmo,pre15,apply15};
W.GVS._ok.n4=1;
})(window);
/* SELESAI: v6-n4.js */
  
