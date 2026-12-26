// Runs inside live/kantor.html on phantomgen3.com/live. Draws the 3D office in the visitor's browser for the state
// the parent page sends (memindai, kawal, tutup). Read-only: no data is sent anywhere.
for(let i=0;i<600&&!window.KANTOR;i++)await new Promise(r=>setTimeout(r,100));
const K=window.KANTOR;if(!K)throw new Error('no office');
K.auto=false;window.__LIVE=()=>{};
const Q=new URLSearchParams(location.search),HP=Q.get('hp')==='1';K.fs=HP?14:20;
{const s=document.createElement('style');s.textContent='html,body{background:#07110d!important}#s{transform:none!important;left:0!important;top:0!important;width:100%!important;height:100%!important;background:#07110d!important}#gl,#lab{top:0!important;width:100%!important;height:100%!important}#top,#f,#m{display:none!important}';document.head.appendChild(s)}
const LIGHTS=[];K.S.traverse(o=>{if(o.isLight)LIGHTS.push([o,o.intensity])});const BG=K.S.background.clone(),EXP=K.R.toneMappingExposure,ENV=K.S.environmentIntensity;
function night(on){for(const[o,i]of LIGHTS)o.intensity=on?(o.isPointLight?i*.85:o.isDirectionalLight?i*.05:i*.14):i;K.S.background.copy(BG);if(on)K.S.background.set('#050a08');K.R.toneMappingExposure=on?.55:EXP;K.S.environmentIntensity=on?.06:ENV;K.scrOn=!on}
const t=(d,h)=>HP?h:d;
const ST={
 memindai:{crew:[['hunter','hunter','type',1,{txt:t('Memindai pasar, cari peluang','Memindai pasar,\ncari peluang')}],['risk','risk','ngopi',0],['analis','analis','ngopi',0],['ceo','ceo','ngopi',0],['berita','berita','type',1],['profit','sofa1','ngopi',0],['renung','chat','ngopi',0]],
  cam:t({x:1.35,y:.5,z:-4.25,d:10,az:24,el:40},{x:.4,y:.55,z:-3.95,d:9.2,az:30,el:33})},
 kawal:{crew:[['profit','vault','jaga',1,{txt:t('Posisi dikawal, SL terpasang','Posisi dikawal,\nSL terpasang')}],['risk','v_profit','',1,{txt:'Risiko tetap kujaga',dx:HP?-30:-40}],['hunter','hunter','type',1],['analis','analis','type',1],['berita','berita','type',1],['ceo','ceo','ngopi',0],['renung','sofa1','ngopi',0]],
  face:[['risk','profit']],cam:t({x:3.3,y:.5,z:.8,d:8,az:30,el:44},{x:3.35,y:.5,z:.9,d:8.4,az:30,el:46})},
 menimbang:{crew:[['hunter','hunter','type',1,{txt:t('Di zona, tunggu konfirmasi MSS','Di zona, tunggu\nkonfirmasi MSS')}],['ceo','v_hunter','',1,{txt:t('AI Agent menimbang setup','AI Agent\nmenimbang setup'),dx:HP?-20:-60}],['risk','risk','type',1],['analis','analis','type',1],['berita','berita','type',1],['profit','sofa1','ngopi',0],['renung','chat','ngopi',0]],
  face:[['ceo','hunter']],cam:t({x:.6,y:.5,z:-3.75,d:8.2,az:26,el:38},{x:-.2,y:.5,z:-3.7,d:8.6,az:30,el:40})},
 berita:{crew:[['berita','berita','type',1,{tag:'PERISAI BERITA',txt:t('Berita besar, entry ditahan','Berita besar,\nentry ditahan'),col:'#c98a17',bg:'#fff4dc',ink:'#3a2a08'}],['hunter','hunter','type',1],['risk','risk','type',1],['analis','analis','type',1],['ceo','ceo','ngopi',0],['profit','sofa1','ngopi',0],['renung','sofa2','ngopi',0]],
  cam:t({x:1.35,y:.5,z:4.75,d:8,az:16,el:30},{x:1.35,y:.5,z:4.75,d:8.6,az:16,el:33})},
 tutup:{night:1,crew:[['renung','sofa1','ngopi',0],['risk','sofa2','ngopi',0,{txt:'Pasar tutup'}],['profit','sofa3','ngopi',0],['analis','chat','ngopi',0],['berita','bar','ngopi',0],['ceo','tv1','nonton',0],['hunter','ps1','main',0]],
  hide:['hunter','ceo'],cam:t({x:-3.2,y:.5,z:4.85,d:9.6,az:20,el:31},{x:-3.4,y:.5,z:4.9,d:10.4,az:20,el:34})}};
let cur='',SH=[],si=0,ht=0,boot=true;
const OV={x:0,y:0,z:0,d:HP?30:23,az:24,el:62};
const P={...OV},F={...OV},G={...OV};let gt=1,gd=3;
function aim(s,d){Object.assign(F,{...P});Object.assign(G,s);gt=0;gd=d||3.2;ht=0}
function close(k,az,el,d){const c=K.A[k];return c?{x:c.x,y:.75,z:c.z,d:(d||4.6)*(HP?1.12:1),az,el:el||26}:null}
function shots(n){const st=ST[n]||ST.memindai,b=st.cam,on=st.crew.filter(r=>r[4]||r[3]).map(r=>r[0]).filter(k=>!(st.hide||[]).includes(k));
 const a=on.filter(k=>(st.crew.find(r=>r[0]===k)||[])[4]),rest=on.filter(k=>!a.includes(k)),L=[b];
 if(a[0])L.push(close(a[0],b.az-28,24));if(a[1])L.push(close(a[1],b.az+32,28));else if(rest[0])L.push(close(rest[0],b.az+35,30,5.4));
 if(n==='tutup'){L.length=1;L.push({...b,d:b.d*.72,az:b.az-22,el:26},{...b,d:b.d*.8,az:b.az+18,el:36})}
 L.push({...b,d:b.d+2.5,el:b.el+8,az:b.az+12});return L.filter(Boolean)}
function go(n,say){const st=ST[n]||ST.memindai;night(!!st.night);K.hide=st.hide||null;
 for(const s of Object.values(K.SPOT)){s.by=null;s.off=0}
 for(const c of Object.values(K.A)){c.say=null;c.path=null;c.next=null;c.work=false;c.face=null;c.until=1e9}
 let first=true;for(const[k,id,act,work,b]of st.crew){K.place(k,id,act);const c=K.A[k];c.work=!!work;c.actT=1;if(b){c.say=Object.assign({until:1e9},b,say&&first?{txt:say}:{});first=false}}
 for(const[a,b]of st.face||[]){K.A[a].face=K.A[b];K.A[a].faceT=1e9}
 for(let i=0;i<110;i++)K.pose(1/30);cur=n;SH=shots(n);si=0;if(!boot)aim(SH[0],3.6)}
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.kantor&&(e.data.kantor!==cur||e.data.say))go(e.data.kantor,e.data.say)});
go(location.hash.slice(1)||'memindai');setTimeout(()=>{boot=false;aim(SH[0],4)},3000);
let last=0,tt=0,sent=false;
function loop(now){requestAnimationFrame(loop);if(document.hidden)return;const dt=(now-last)/1000;if(dt<.05)return;last=now;const d=Math.min(dt,.2);tt+=d;K.pose(d);
 if(gt<1){gt=Math.min(1,gt+d/gd);const e=gt<.5?4*gt*gt*gt:1-Math.pow(-2*gt+2,3)/2;for(const q of['x','y','z','d','az','el'])P[q]=F[q]+(G[q]-F[q])*e}
 else if(!boot){ht+=d;P.az+=d*1.6;P.d=Math.max(P.d-d*.06,2.8);if(ht>7.5&&SH.length>1){si=(si+1)%SH.length;aim(SH[si],3.4)}}
 else P.az+=d*2;
 const a=P.az*Math.PI/180,l=P.el*Math.PI/180;K.cam3.position.set(P.x+P.d*Math.cos(l)*Math.sin(a),P.y+P.d*Math.sin(l),P.z+P.d*Math.cos(l)*Math.cos(a));K.cam3.lookAt(P.x,P.y,P.z);K.cam3.updateMatrixWorld();
 K.draw();if(!sent){sent=true;parent.postMessage({kantorReady:1},location.origin)}}
requestAnimationFrame(loop);
