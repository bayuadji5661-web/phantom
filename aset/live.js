{
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const LIBUR=['12-25','01-01'];  // pasar emas tutup sehari penuh (tanggal New York)
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(2,'0');
const wib=ms=>new Date(ms+7*36e5);
const fNY=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'});
function ny(ms){const o={};for(const p of fNY.formatToParts(new Date(ms)))o[p.type]=p.value;return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),m:(+o.hour)*60+(+o.minute),md:o.month+'-'+o.day}}
// emas (XAUUSD): buka Minggu 18:00 New York, tutup Jumat 17:00, jeda harian 17:00-18:00 (= 05:00-06:00 WIB saat musim dingin)
function tutup(ms){const n=ny(ms);if(LIBUR.includes(n.md)&&n.m<1080)return true;if(n.d===6)return true;if(n.d===0&&n.m<1080)return true;if(n.d===5&&n.m>=1020)return true;return n.m>=1020&&n.m<1080}
function berubah(ms,arah){let t=ms-ms%6e4;const s=tutup(t);for(let i=0;i<6000;i++){t+=arah*6e4;if(tutup(t)!==s)return arah>0?t:t+6e4}return null}
const jamW=ms=>{const w=wib(ms);return pad(w.getUTCHours())+':'+pad(w.getUTCMinutes())+' WIB'};
const hariW=ms=>HARI[wib(ms).getUTCDay()];
let A=null,F=null,state='',hp=matchMedia('(max-width:700px)').matches,siap=false;
const v=$('v'),img=$('foto'),fr=document.createElement('iframe');
const gerak=!matchMedia('(prefers-reduced-motion: reduce)').matches&&(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
function foto(s){const src='/live/v_'+(hp?'hp_':'d_')+s+'.jpg';if(img.getAttribute('src')!==src)img.src=src}
function kirim(s,say){if(siap)fr.contentWindow.postMessage({kantor:s,say},location.origin)}
function hitung(now){if(!A||!Array.isArray(A.trades))return['–','–'];const w=wib(now),hariIni=berubah(now,-1),
  sen=Date.UTC(w.getUTCFullYear(),w.getUTCMonth(),w.getUTCDate()-((w.getUTCDay()+6)%7))-7*36e5;let a=0,b=0;
 for(const t of A.trades){if(t.uji||!t.closed_time)continue;const c=Date.parse(t.closed_time);if(hariIni&&c>=hariIni)a++;if(c>=sen)b++}return[String(a),String(b)]}
function tampil(){const now=Date.now(),w=wib(now);$('jamlive').textContent=HARI[w.getUTCDay()]+', '+w.getUTCDate()+' '+BLN[w.getUTCMonth()]+' '+w.getUTCFullYear()+' · '+jamW(now);
 const fz=F&&F.v===1&&now-Date.parse(F.updated_at)<25*6e4&&now-Date.parse(F.updated_at)>-5*6e4?F:null,tt=fz?fz.state==='tutup':tutup(now),pos=fz?fz.posisi:A&&typeof A.open_positions==='number'?A.open_positions:null,s=fz?fz.state:tt?'tutup':pos>0?'kawal':'memindai';
 let say='';if(tt){const b=berubah(now,1);say=b?'Pasar tutup, kembali '+(b-now>20*36e5?hariW(b)+' ':'')+jamW(b):'Pasar tutup';
  $('chip').textContent='PASAR TUTUP';$('status').textContent='Kru AI Agent istirahat';$('l1').textContent='Pasar buka lagi';$('n1').textContent=b?(b-now>20*36e5?hariW(b)+' ':'')+jamW(b):'–'}
 else{const a=tutup(now)?null:berubah(now,-1);$('l1').textContent='Bekerja sejak';$('n1').textContent=a?jamW(a):'06:00 WIB';
  const CH={kawal:'MENGAWAL POSISI',menimbang:'MENIMBANG SETUP',berita:'PERISAI BERITA',memindai:'MEMINDAI'},DF={kawal:'Posisi dikawal, SL terpasang',memindai:'Memindai pasar, menunggu zona M15 berikutnya'};$('chip').textContent=CH[s]||'MEMINDAI';$('status').textContent=fz?fz.status:DF[s]||DF.memindai;if(s==='kawal'&&fz)say=fz.status}
 const[x]=hitung(now);$('n2').textContent=x;$('n3').textContent=fz?String(fz.setup):tt?'0':'–';document.body.classList.toggle('amber',s==='berita');$('n4').textContent=pos==null?'–':String(pos);
 document.body.classList.toggle('tutup',tt);if(s!==state||say!==window.__say){foto(s);state=s;window.__say=say;kirim(s,say)}}
async function data(){try{let q=null;try{q=await fetch('https://raw.githubusercontent.com/bayuadji5661-web/phantom/live-state/situs_live.json?m='+Math.floor(Date.now()/6e4))}catch(e){}if(!q||!q.ok)q=await fetch('https://api.github.com/repos/bayuadji5661-web/phantom/contents/situs_live.json?ref=live-state',{headers:{Accept:'application/vnd.github.raw+json'}});if(q.ok)F=await q.json()}catch(e){}try{const r=await fetch('/audit.json?t='+Math.floor(Date.now()/6e4),{cache:'no-store'});if(r.ok)A=await r.json()}catch(e){}tampil()}
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.kantorReady){siap=true;kirim(state,window.__say);v.classList.add('siap')}});
tampil();data();setInterval(tampil,15e3);setInterval(data,6e4);
if(gerak){fr.title='Kantor AI Agent 3D';fr.src='/live/kantor.html?vw='+(hp?376:1152)+'&vh='+(hp?470:568)+'&pr='+Math.min(devicePixelRatio||1,hp?2:1.5)+(hp?'&hp=1':'')+'#'+state;fr.loading='lazy';v.appendChild(fr)}
}
