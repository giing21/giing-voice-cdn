/* MULAI: v6-cp.js */
(function(W){"use strict";
W.GVS=W.GVS||{};W.GVS._ok=W.GVS._ok||{};
const CTX_MAP={
  mlas:{re:/\b(wajah|muka|tatapan|ekspresi|kasihan|sedih|suara|nangis|menangis|memelas|kucing|mata|meminta|ngemis|iba)\b/i,y:"melas",n:"malas"},
  mls:{re:/\b(wajah|muka|tatapan|ekspresi|kasihan|sedih|suara|nangis|menangis|memelas|kucing|mata|meminta|ngemis|iba)\b/i,y:"melas",n:"malas"},
  bkn:{re:/\b(jangan|mau|sedang|lagi|cara|tutorial|bisa|pengen|sudah|udah|konten|video|kue|kopi|ribut|masalah|pusing|kacau|malu|capek|kaget|rusak|senang|sedih|marah|takut)\b/i,y:"bikin",n:"bukan"},
  blg:{re:/\b(bolong|bocor|lubang|ban|celana|baju|gigi)\b/i,y:"bolong",n:"bilang"},
  blng:{re:/\b(bolong|bocor|lubang|ban|celana|baju|gigi)\b/i,y:"bolong",n:"bilang"},
  sng:{re:/\b(siang|panas|terik|makan|tidur|hari)\b/i,y:"siang",n:"senang"}
};
const TYPO_MAP={
  hrus:"harus",hrs:"harus",hrusnya:"harusnya",kureng:"kurang",krng:"kurang",krg:"kurang",btuh:"butuh",bth:"butuh",bngt:"banget",bgtt:"banget",
  bgtu:"begitu",gtu:"begitu",bsa:"bisa",bwa:"bawa",byk:"banyak",bnyk:"banyak",cma:"cuma",cpt:"cepat",cpet:"cepat",dkt:"dekat",dpt:"dapat",
  dgr:"dengar",dnger:"dengar",dtg:"datang",dtng:"datang",gmna:"gimana",gimna:"gimana",hri:"hari",jgn:"jangan",jln:"jalan",jwb:"jawab",
  kbr:"kabar",kcl:"kecil",klau:"kalau",kmarin:"kemarin",knpa:"kenapa",krja:"kerja",krj:"kerja",ksh:"kasih",ksih:"kasih",ktmu:"ketemu",
  ktm:"ketemu",kyk:"kayak",kyak:"kayak",lgi:"lagi",lht:"lihat",liat:"lihat",lma:"lama",lpa:"lupa",mkn:"makan",mkan:"makan",mlm:"malam",
  mna:"mana",mngkin:"mungkin",mgkn:"mungkin",mungkni:"mungkin",msh:"masih",msih:"masih",mslh:"masalah",nnti:"nanti",ntar:"nanti",ntr:"nanti",
  ngrti:"mengerti",orng:"orang",pcr:"pacar",pgi:"pagi",pkai:"pakai",pke:"pakai",plg:"pulang",plng:"pulang",pgn:"pengen",pngen:"pengen",
  prgi:"pergi",prg:"pergi",prlu:"perlu",prl:"perlu",prnh:"pernah",psn:"pesan",psti:"pasti",pnya:"punya",pny:"punya",rmh:"rumah",sbr:"sabar",
  sdg:"sedang",sdng:"sedang",sdkt:"sedikit",skg:"sekarang",skt:"sakit",slh:"salah",sll:"selalu",sllu:"selalu",smg:"semoga",smga:"semoga",
  smua:"semua",smw:"semua",sndiri:"sendiri",sndri:"sendiri",sngat:"sangat",sgt:"sangat",sntai:"santai",sprti:"seperti",spti:"seperti",
  ssah:"susah",ssh:"susah",stuju:"setuju",syang:"sayang",syg:"sayang",tkt:"takut",tlg:"tolong",tlng:"tolong",tmn:"teman",temen:"teman",
  tmpat:"tempat",tmpt:"tempat",tnya:"tanya",tpi:"tapi",trnyata:"ternyata",trnyt:"ternyata",trs:"terus",trus:"terus",ttg:"tentang",ttp:"tetap",
  untk:"untuk",wkt:"waktu",wktu:"waktu",ykn:"yakin",bnr:"benar",bener:"benar",gmpng:"gampang",mnding:"mending",psing:"pusing",lpr:"lapar",
  cpk:"capek",kngn:"kangen",sneng:"senang",karna:"karena",krna:"karena",sebelom:"sebelum",sblm:"sebelum",smngt:"semangat",smngat:"semangat",
  bljr:"belajar",bljar:"belajar",bntu:"bantu",pntr:"pintar",pnter:"pintar",trmksh:"terima kasih",mksh:"makasih",mksih:"makasih",
  bsok:"besok",dlu:"dulu",sma:"sama",dri:"dari",tidk:"tidak",tdak:"tidak",enggka:"enggak",bnyak:"banyak",skrang:"sekarang",sekarnag:"sekarang",sgtu:"segitu",gitu:"begitu",bgt:"banget"
};
const CORE="harus,malas,melas,kurang,butuh,belajar,bantu,bangun,kerja,makan,minum,tidur,jalan,pulang,pergi,datang,masuk,keluar,duduk,berdiri,lihat,dengar,bicara,bilang,tanya,jawab,pikir,paham,mengerti,ingat,lupa,coba,mulai,selesai,berhenti,lanjut,tunggu,cari,ketemu,ambil,kasih,beri,terima,kirim,simpan,hapus,ubah,ganti,pasang,buka,tutup,beli,jual,bayar,pesan,hitung,tambah,bagi,kali,cepat,lambat,besar,kecil,tinggi,rendah,panjang,pendek,dekat,jauh,lama,baru,mudah,gampang,susah,sulit,benar,salah,bagus,jelek,baik,buruk,indah,cantik,keren,hebat,kuat,lemah,sehat,sakit,senang,gembira,sedih,marah,takut,berani,sabar,capek,lelah,lapar,haus,kenyang,panas,dingin,hangat,segar,bersih,kotor,terang,gelap,ramai,sepi,tenang,santai,sibuk,penting,perlu,wajib,boleh,bisa,mampu,ingin,pengen,mau,suka,cinta,sayang,benci,percaya,yakin,ragu,pasti,mungkin,hampir,selalu,sering,kadang,jarang,pernah,belum,sudah,sedang,masih,akan,telah,hanya,cuma,saja,semua,banyak,sedikit,beberapa,sendiri,bersama,teman,sahabat,keluarga,orang,anak,ayah,ibu,kakak,adik,rumah,kamar,kantor,sekolah,kampus,pasar,toko,warung,kota,desa,negara,dunia,waktu,hari,pagi,siang,sore,malam,minggu,bulan,tahun,kemarin,besok,sekarang,nanti,tadi,dulu,kapan,dimana,siapa,kenapa,mengapa,bagaimana,gimana,berapa,kalau,jika,karena,sebab,tetapi,namun,sedangkan,padahal,meskipun,walaupun,supaya,agar,untuk,dengan,tanpa,tentang,seperti,kayak,antara,sampai,hingga,sejak,selama,sebelum,sesudah,setelah,ketika,saat,masalah,solusi,hasil,proses,cara,langkah,aturan,data,info,berita,cerita,kisah,judul,naskah,suara,musik,lagu,video,foto,gambar,warna,layar,aplikasi,sistem,mesin,server,jaringan,sinyal,baterai,harga,promo,diskon,gratis,murah,mahal,uang,duit,saldo,modal,untung,rugi,stok,barang,produk,paket,antar,jemput,motor,mobil,kereta,pesawat,ikan,koki,akuarium,filter,pompa,pakan,bola,futsal,pemain,pelatih,latihan,pertandingan,menang,kalah,juara,target,fokus,semangat,sukses,berhasil,gagal,aman,lancar,stabil,jernih,halus,tajam,tebal,tipis,ringan,berat,penuh,kosong,awal,akhir,tengah,depan,belakang,atas,bawah,kanan,kiri,luar,dalam,selamat,maaf,tolong,mohon,silakan,harap,semoga,ternyata,memang,sebenarnya,langsung,segera,terus,tetap,kembali,ulang,lebih,paling,sangat,banget,terlalu,cukup,lumayan,biasa,khusus,utama,lengkap,jelas,tepat,cocok,sesuai,pintar,cerdas,bukan,bikin,bolong,jangan,tempat,punya,pakai".split(",");
const SAFE=new Set((CORE.join(",")+",dot,ing,kris,daunlod,aplod,apdet,onlain,oflain,fail,imel,vocer,ceklis,hiling,rilet,krinj,vaib,vaibs,efort,besti,sirkel,toksik,slei,yeping,getkip,spil,loki,haiki,siaomi,eser,aifon,mekbuk,aiped,naiki,yuniklo,sopi,greb,wotsap,yutub,spotifai,netfliks,mitsubisi,porse,lamborgini,mobail,lejens,valoran,gensin,impak,mainkraf,robloks,gaca,reng,nub,pleyer,citer,cit,salfok,gercep,mager,gabut,baper,bucin,japri,mantul,kudet,halu,pansos,mabar,monggo,punten,mangga,kumaha,kagak,emang,nyokap,bokap,gue,gua,gak,nggak,enggak,dong,sih,kok,aja,deh,nih,tuh,yuk,nah,wah,lah,lho,bang,mas,mbak,bro,sis,guys,min,gan,bos,pak,tante,link,file,email,cash,refund,voucher,online,offline,update,upload,download,healing,literally,ghosting,overthinking,relate,cringe,flexing,salty,savage,vibe,vibes,effort,bestie,circle,toxic,burnout,fomo,jomo,slay,rizz,delulu,skibidi,sigma,yapping,gatekeep,spill,lowkey,highkey,xiaomi,huawei,asus,lenovo,acer,iphone,macbook,ipad,android,samsung,nike,adidas,uniqlo,shopee,tokopedia,gojek,grab,whatsapp,instagram,tiktok,youtube,spotify,netflix,hyundai,mitsubishi,porsche,lamborghini,pubg,valorant,genshin,minecraft,roblox,nerf,buff,gacha,rank,noob,skin,afk,ggwp,lag,bug,cheat,cheater,zonk,skip,audio,voice,studio,edge,gemini,piper,kokoro,mastering,review,unboxing,subscribe,like,komen,share,live,stream,cloud,cache,reset,stop,play,render,auto,manual,mode,game,gaming,hero,meta,build,mvp,clutch,kill,combo,push,fps,gpu,cpu,ram,rom,wifi,qris,bpjs,rsud,ktp,nik,npwp,umkm,apbn,apbd,pdb,uud,kuhp,kuhper,perpres,perda,mdpl,wib,wita,wit,pace,kilometer,kilogram,sentimeter,milimeter,miligram,mililiter,rupiah,persen,derajat,celcius,fahrenheit,teras,serang,apel,mental,sedan,per,bebek,rujak,kayu,pejabat,menteri,banten,upacara,kasur,pegas,goreng,bakar").split(","));
const SKEL={};const skel=w=>w.replace(/[aiueo]/g,"");
CORE.forEach(w=>{const s=skel(w);if(s.length>=2)(SKEL[s]=SKEL[s]||[]).push(w);});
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
function resolveWord(w,clauseTxt){
  if(!w||w.length<3||w.length>14)return null;
  const lw=w.toLowerCase(),isAllLow=(w===lw),isAllUp=(w===w.toUpperCase()&&/[A-Z]/.test(w)),VDB=W.GVS.vdb;
  const ltrs=(clauseTxt||"").replace(/[^a-zA-Z]/g,""),isShout=ltrs.length>=6&&ltrs===ltrs.toUpperCase();
  // Lindungi akronim kapital penuh (SMA, MLM, PCR, dll.) jika kalimat bukan berkapital semua
  if(isAllUp&&!isShout)return null;
  if(CTX_MAP[lw]){const o=CTX_MAP[lw];return{to:keepCase(w,o.re.test(clauseTxt||"")?o.y:o.n),saveRule:false};}
  if(TYPO_MAP[lw])return{to:keepCase(w,TYPO_MAP[lw]),saveRule:!isAllUp};
  if(!isAllLow||SAFE.has(lw)||(VDB&&VDB.hasWord(lw)))return null;
  const vCnt=(lw.match(/[aiueo]/g)||[]).length,sk=skel(lw);
  if(vCnt/lw.length<=0.34&&sk.length>=2){
    const pool=(SKEL[sk]||[]).concat(VDB?VDB.getValidWords().filter(x=>skel(x)===sk):[]);
    const cand=pool.find(x=>x[0]===lw[0]&&x.length>lw.length&&x.length<=lw.length+3&&isSubseq(lw,x));
    if(cand)return{to:cand,saveRule:true};
  }
  if(lw.length>=5&&!/^(meng|meny|mem|men|ber|ter|per|di)/.test(lw)){
    const dict=CORE.concat(VDB?VDB.getValidWords():[]);let best="",hits=0;
    for(let i=0;i<dict.length;i++){
      const c=dict[i];if(c[0]!==lw[0]||Math.abs(c.length-lw.length)>1)continue;
      if(dlDist(lw,c)===1&&(c[c.length-1]===lw[lw.length-1]||lw.length>=6)){best=c;hits++;if(hits>1)break;}
    }
    if(hits===1&&best)return{to:best,saveRule:true};
  }
  return null;
}
function fixClause(cl,lang,logArr){
  if(lang!=="id")return{c:cl,f:0};
  let f=0;
  const out=cl.replace(/\b[a-zA-Z]{3,14}\b/g,w=>{
    const r=resolveWord(w,cl);if(!r||r.to.toLowerCase()===w.toLowerCase())return w;
    f++;if(logArr)logArr.push({src:w.toLowerCase(),to:r.to.toLowerCase(),saveRule:r.saveRule});
    return r.to;
  });
  return{c:out,f};
}
W.GVS.copilot={fixClause,resolveWord};
W.GVS._ok.cp=1;
})(window);
/* SELESAI: v6-cp.js */
