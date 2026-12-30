(function(){
  var B=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var $=function(id){return document.getElementById(id);};
  function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='cls')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}(kids||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c);});return e;}
  function num(v,d,plus){if(v==null||isNaN(v))return '–';return (v>0&&plus?'+':v<0?'−':'')+Math.abs(v).toFixed(d);}
  function wib(s){var d=new Date(s);return new Date(d.getTime()+7*3600e3);}
  function fmt(s){var d=wib(s);var p=function(n){return (n<10?'0':'')+n;};return p(d.getUTCDate())+' '+B[d.getUTCMonth()]+' '+p(d.getUTCHours())+':'+p(d.getUTCMinutes());}
  function kind(o){o=String(o||'');if(o.indexOf('WIN')===0)return 'win';if(o.indexOf('BE')===0)return 'be';return 'loss';}
  var LABEL={WIN_TP2:'Menang TP2',WIN_TP1_FULL:'Menang TP1',BE_TP1_RUNNER_AT_ENTRY:'TP1 + BE',LOSS:'Kalah'};
  /* 15 Des 2026: pips per trade = jarak harga yang ditempuh (TP1/TP2/SL dari entry); hasil akhir = % saldo pada risiko standar 2% (R x 2). */
  function hp(t){var sg=t.side==='BUY'?1:-1,o=t.outcome,e=t.entry;if(o==='BE_TP1_RUNNER_AT_ENTRY'){if(t.tp1!=null&&e!=null)return sg*(t.tp1-e)/0.1;return t.sl_pips!=null?+t.sl_pips:+t.pips;}if(o==='BE_AT_ENTRY')return 0;if(t.exit!=null&&e!=null)return sg*(t.exit-e)/0.1;return +t.pips;}
  function hpl(t){var o=t.outcome,v=num(hp(t),1,true)+' pips';return o==='BE_TP1_RUNNER_AT_ENTRY'?'TP1 '+v:o==='WIN_TP2'?'TP2 '+v:o==='LOSS'?'SL '+v:o==='BE_AT_ENTRY'?'0 pips':v;}
  function pc(r){return num((+r||0)*2,1,true)+'%';}
  var C=function(e,t){(window.phantomCount||function(a,b){a.textContent=b;})(e,t);};
  var data=null,unit='r',strat='ALL',res={},shown=10;

  function tiles(s){
    var T=[[num(s.total_pct,1,true)+'%','Total hasil','% saldo, risiko 2% per trade'],[num(s.total_pips,1,true),'Total pips','gerak harga, ditimbang lot'],
      [s.trades!=null?String(s.trades):'–','Total trade',(s.wins||0)+' menang · '+(s.losses||0)+' kalah · '+(s.be||0)+' BE'],
      [s.win_rate!=null?Math.round(s.win_rate)+'%':'–','Win rate','BE (sudah TP1) dihitung menang'],
      [num(s.profit_factor,2),'Profit factor','total untung ÷ total rugi (R)'],
      [num(s.avg_win_pips,1,true),'Rata-rata menang','pips per trade menang'],
      [num(s.avg_loss_pips,1,true),'Rata-rata kalah','pips per trade kalah'],
      [num(s.expectancy_pips,1,true),'Expectancy','pips rata-rata per trade'],[num(s.exp_pct,1,true)+'%','Expectancy','% saldo rata-rata per trade'],
      [num(s.max_dd_pips,1),'Drawdown terdalam','pips, dari puncak kurva'],[num(s.dd_pct,1)+'%','Drawdown terdalam','% saldo, dari puncak kurva'],
      [s.avg_duration_min!=null?Math.round(s.avg_duration_min)+' mnt':'–','Rata-rata durasi','entry sampai close'],
      [s.max_loss_streak!=null?String(s.max_loss_streak):'–','Loss beruntun terpanjang','jumlah trade']];
    var box=$('tiles');box.textContent='';
    T.forEach(function(t){var v=el('p',{cls:'v'});box.appendChild(el('div',{cls:'tile'},[v,el('p',{cls:'l',text:t[1]}),el('p',{cls:'s',text:t[2]})]));C(v,t[0]);});
  }

  function niceStep(span,target){var raw=span/target,m=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/m;return (f<=1?1:f<=2?2:f<=5?5:10)*m;}
  function curve(){
    var c=(data.curve||[]),box=$('curve');box.textContent='';
    if(!c.length){box.appendChild(el('p',{cls:'muted',text:'Belum ada trade yang tutup.'}));return;}
    var key=unit,suf=unit==='r'?'R':unit==='pct'?'%':'';
    var pts=[0].concat(c.map(function(p){return +p[key]||0;}));
    var lo=Math.min.apply(null,pts),hi=Math.max.apply(null,pts);if(hi===lo){hi+=1;lo-=1;}
    var st=niceStep(hi-lo,5);lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
    var sm=box.clientWidth<640,F=sm?2:1,W=sm?640:1100,H=sm?460:340,X0=sm?120:78,X1=W-20,Y0=H-(sm?72:42),Y1=sm?60:40;
    var xs=function(i){return X0+(X1-X0)*i/(pts.length-1);},ys=function(v){return Y0-(v-lo)/(hi-lo)*(Y0-Y1);};
    var NS='http://www.w3.org/2000/svg';
    function s(tag,a,txt){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e;}
    var svg=s('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Kurva '+(unit==='r'?'R':unit==='pct'?'% saldo':'pips')+' kumulatif dari '+(pts.length-1)+' trade, sekarang '+num(pts[pts.length-1],unit==='r'?2:1,true)+suf,style:'display:block;width:100%;height:auto;font-family:inherit'});
    for(var v=lo;v<=hi+1e-9;v+=st){var y=ys(v),z=Math.abs(v)<1e-9;
      svg.appendChild(s('line',{x1:X0,y1:y,x2:X1,y2:y,stroke:z?'#b9bdc9':'#eceef4','stroke-dasharray':z?'5 5':''}));
      svg.appendChild(s('text',{x:X0-12*F,y:y+5*F,'text-anchor':'end','font-size':14*F,fill:'#5d6472'},(v>0?'+':v<0?'−':'')+Math.abs(+v.toFixed(2))+suf));}
    var seen={};
    var byMonth=c.length>40;c.forEach(function(p,i){var d=wib(p.t),k=byMonth?(d.getUTCFullYear()+'-'+d.getUTCMonth()):(d.getUTCFullYear()+'-'+d.getUTCMonth()+'-'+d.getUTCDate());if(seen[k])return;seen[k]=1;var x=xs(i+1);
      svg.appendChild(s('line',{x1:x,y1:Y1,x2:x,y2:Y0,stroke:'#f3f4f8'}));
      svg.appendChild(s('text',{x:x,y:Y0+28*F,'text-anchor':'middle','font-size':14*F,fill:'#5d6472'},byMonth?B[d.getUTCMonth()]:(d.getUTCDate()+' '+B[d.getUTCMonth()])));});
    var nu=0;c.forEach(function(p){if(p.uji)nu++;});
    if(nu>0){svg.appendChild(s('rect',{x:xs(0),y:Y1,width:Math.max(0,xs(nu)-xs(0)),height:Y0-Y1,fill:'#fff3e0',opacity:.75}));
      svg.appendChild(s('text',{x:xs(0)+10*F,y:Y0-10*F,'font-size':13*F,'font-weight':700,fill:'#8a5600'},'UJI LAB'));
      if(nu<c.length){var narrow=(X1-xs(nu))<80*F;svg.appendChild(s('text',{x:narrow?X1-4:xs(nu)+10*F,y:Y0-10*F,'text-anchor':narrow?'end':'start','font-size':13*F,'font-weight':700,fill:'#3046bd'},'LIVE'));}}
    var line=pts.map(function(v,i){return xs(i).toFixed(1)+','+ys(v).toFixed(1);}).join(' ');
    var base=ys(Math.max(lo,Math.min(hi,0)));
    svg.appendChild(s('polygon',{points:xs(0)+','+base+' '+line+' '+xs(pts.length-1)+','+base,fill:'#d9f3e6',opacity:.7}));
    var pl=s('polyline',{points:line,fill:'none',stroke:'#0b8a55','stroke-width':3*F,'stroke-linejoin':'round',pathLength:1000,'stroke-dasharray':1000,'stroke-dashoffset':1000,style:'transition:stroke-dashoffset 1.6s ease'});svg.appendChild(pl);
    setTimeout(function(){var ob=new IntersectionObserver(function(en){if(en[0].isIntersecting){ob.disconnect();pl.setAttribute('stroke-dashoffset',0);}},{threshold:.2});ob.observe(box);},30);
    if(pts.length<=60)pts.forEach(function(v,i){if(i)svg.appendChild(s('circle',{cx:xs(i),cy:ys(v),r:4*F,fill:'#fff',stroke:'#0b8a55','stroke-width':2*F}));});
    var pk=0;pts.forEach(function(v,i){if(v>pts[pk])pk=i;});
    var dg=unit==='r'?2:1;
    if(pk>0&&pk<pts.length-1&&xs(pts.length-1)-xs(pk)>170*F){svg.appendChild(s('circle',{cx:xs(pk),cy:ys(pts[pk]),r:6*F,fill:'#0b8a55'}));var pa=xs(pk)>X1-110*F?'end':(xs(pk)<X0+110*F?'start':'middle');svg.appendChild(s('text',{x:xs(pk),y:ys(pts[pk])-14*F,'text-anchor':pa,'font-size':14*F,'font-weight':700,fill:'#15171c'},'puncak '+num(pts[pk],dg,true)+suf));}
    var L=pts.length-1;svg.appendChild(s('circle',{cx:xs(L),cy:ys(pts[L]),r:7*F,fill:'#15171c'}));
    var below=L>0&&pts[L-1]>pts[L];svg.appendChild(s('text',{x:xs(L)-12*F,y:ys(pts[L])+(below?28*F:-14*F),'text-anchor':'end','font-size':15*F,'font-weight':800,fill:'#15171c'},'sekarang '+num(pts[L],dg,true)+suf));
    svg.appendChild(s('text',{x:X0-60*(F-1),y:16*F,'text-anchor':'start','font-size':13*F,'font-weight':700,fill:'#5d6472'},unit==='r'?'R kumulatif':unit==='pct'?'% saldo kumulatif':'pips kumulatif'));
    box.appendChild(svg);
  }

  var KCOL={entry:'#15171c',tp1:'#0b8a55',be:'#a87808',win:'#0b8a55',loss:'#d13438'};
  function card(t){
    var k=kind(t.outcome),cls=(+t.r||0)>=0?'pos':'neg';
    var d=el('details',{cls:'trade'});
    d.appendChild(el('summary',null,[
      el('span',{cls:'when',text:fmt(t.entry_time)}),el('span',{cls:'strat',text:t.name||'Zone Strike'}),el('span',{cls:'side',text:t.side}),
      el('span',{cls:'px',text:(+t.entry).toFixed(2)+' → '+(t.exit!=null?(+t.exit).toFixed(2):'–')}),
      el('span',{cls:'res'},[el('span',{cls:'badge b-'+k,text:LABEL[t.outcome]||(k==='win'?'Menang':k==='be'?'BE':'Kalah')}),t.uji?el('span',{cls:'badge b-uji',text:'UJI LAB'}):null]),
      el('b',{cls:'pips '+cls,text:hpl(t)}),el('b',{cls:'rr '+cls,title:'Hasil akhir, % saldo (risiko 2%)',text:pc(t.r)}),
      el('span',{cls:'more'},[el('span',{cls:'o',text:'Detail ▾'}),el('span',{cls:'c',text:'Tutup ▴'})])]));
    var left=el('div',{style:'flex:1 1 380px;display:flex;flex-direction:column;gap:16px'});
    if(t.uji)left.appendChild(el('p',{cls:'uji-note',text:'Uji lab: aturan AI Agent live dijalankan pada data harga historis (simulasi, bukan trade akun).'}));
    if(t.reason)left.appendChild(el('div',{style:'display:flex;flex-direction:column;gap:6px'},[el('h4',{text:'ALASAN ENTRY'}),el('p',{text:String(t.reason).replace(/\s*\((?:F\d+[\s,/dan]*)+\)/g,'')})]));
    if(t.result_text)left.appendChild(el('div',{style:'display:flex;flex-direction:column;gap:6px'},[el('h4',{text:'HASIL'}),el('p',{text:t.result_text})]));
    if(t.macro&&t.macro.length){var ul=el('ul',{cls:'mac'});t.macro.forEach(function(m){ul.appendChild(el('li',{text:m}));});
      left.appendChild(el('div',{style:'display:flex;flex-direction:column;gap:8px'},[el('div',{style:'display:flex;flex-wrap:wrap;gap:10px;align-items:center'},[el('h4',{text:'KONTEKS MAKRO'}),
        t.macro_aligned==null?null:el('span',{cls:'badge '+(t.macro_aligned?'b-win':'b-be'),text:t.macro_aligned?'MAKRO SEARAH':'MAKRO TIDAK SEARAH'})]),ul]));}
    var right=el('div',{style:'flex:1 1 320px;display:flex;flex-direction:column;gap:16px'});
    var lv=[['Entry',(+t.entry).toFixed(2)],['Stop loss',(+t.sl).toFixed(2)+(t.sl_pips!=null?' · '+(+t.sl_pips).toFixed(1)+' pips':'')],
      ['TP1 (1R)',t.tp1!=null?(+t.tp1).toFixed(2):'–'],['TP2 likuiditas',t.tp2!=null?(+t.tp2).toFixed(2)+(t.tp2_r!=null?' · '+(+t.tp2_r).toFixed(2)+'R':''):'–'],
      ['Exit',t.exit!=null?(+t.exit).toFixed(2):'–'],['Risiko',t.risk_pct!=null?(+t.risk_pct).toFixed(2)+'% equity':'–'],
      ['Hasil akhir',pc(t.r)+' saldo · '+num(t.r,2,true)+'R'],['Pips ditimbang lot',num(t.pips,1,true)+' pips'],['Skor sinyal',t.score!=null?t.score+'/100':'–'],['Durasi',t.duration_min!=null?t.duration_min+' menit':'–']];
    var g=el('div',{cls:'lv'});lv.forEach(function(x){g.appendChild(el('div',null,[el('span',{text:x[0]}),el('b',{text:x[1]})]));});right.appendChild(g);
    if(t.timeline&&t.timeline.length){var ol=el('ol',{cls:'tl'});t.timeline.forEach(function(e){var dot=el('i');dot.style.background=KCOL[e.k]||'#15171c';
      ol.appendChild(el('li',null,[dot,el('div',null,[el('small',{text:fmt(e.t)+' WIB'}),el('b',{text:e.text})])]));});
      right.appendChild(el('div',{style:'display:flex;flex-direction:column;gap:10px'},[el('h4',{text:'PERJALANAN POSISI'}),ol]));}
    d.appendChild(el('div',{cls:'body'},[left,right]));
    return d;
  }
  function list(){
    var any=res.win||res.loss||res.be;
    var rows=(data.trades||[]).filter(function(t){return (strat==='ALL'||t.strategy===strat)&&(!any||res[kind(t.outcome)]);});
    var box=$('list');box.textContent='';
    rows.slice(0,shown).forEach(function(t,i){var c=card(t);if(i===0&&shown===10)c.open=true;box.appendChild(c);});
    $('empty').style.display=rows.length?'none':'block';
    $('moreBtn').style.display=rows.length>shown?'inline-flex':'none';
  }
  document.querySelectorAll('[data-unit]').forEach(function(b){b.addEventListener('click',function(){unit=b.getAttribute('data-unit');
    document.querySelectorAll('[data-unit]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});if(data)curve();});});
  document.querySelectorAll('[data-strat]').forEach(function(b){b.addEventListener('click',function(){strat=b.getAttribute('data-strat');shown=10;
    document.querySelectorAll('[data-strat]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});if(data)list();});});
  document.querySelectorAll('[data-res]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-res');res[k]=!res[k];shown=10;
    b.setAttribute('aria-pressed',String(!!res[k]));if(data)list();});});
  var lastSm=null;window.addEventListener('resize',function(){var sm=$('curve').clientWidth<640;if(data&&sm!==lastSm){lastSm=sm;curve();}});
  $('moreBtn').addEventListener('click',function(){shown+=10;list();});

  function stats(tr){
    var n=tr.length,cq=0,pq=0,dq=0,w=0,l=0,be=0,tp=0,tr_=0,gwR=0,glR=0,wp=[],lp=[],cum=0,pk=0,dd=0,run=0,mx=0,dur=[];
    tr.slice().sort(function(a,b){return a.entry_time<b.entry_time?-1:1;}).forEach(function(t){var k=kind(t.outcome);
      if(k==='win')w++;else if(k==='be')be++;else l++;
      tp+=+t.pips||0;tr_+=+t.r||0;if(t.r>0)gwR+=t.r;else glR-=t.r;
      if(k==='loss'){lp.push(+t.pips);run++;mx=Math.max(mx,run);}else{wp.push(+t.pips);run=0;}
      cum+=+t.pips||0;pk=Math.max(pk,cum);dd=Math.max(dd,pk-cum);cq+=(+t.r||0)*2;pq=Math.max(pq,cq);dq=Math.max(dq,pq-cq);if(t.duration_min!=null)dur.push(+t.duration_min);});
    var avg=function(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null;};
    return {trades:n,wins:w,losses:l,be:be,win_rate:n?(w+be)/n*100:null,total_pips:tp,total_pct:tr_*2,exp_pct:n?tr_*2/n:null,dd_pct:dq,total_r:tr_,profit_factor:glR?gwR/glR:null,
      avg_win_pips:avg(wp),avg_loss_pips:avg(lp),expectancy_pips:n?tp/n:null,max_dd_pips:dd,avg_duration_min:avg(dur),max_loss_streak:mx};
  }
  function dlabel(d){return d.getUTCDate()+' '+B[d.getUTCMonth()]+' '+d.getUTCFullYear();}
  Promise.all([
    fetch('/audit.json?_='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}),
    fetch('/audit_uji.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():{trades:[]};}).catch(function(){return {trades:[]};})
  ]).then(function(res2){
    var a=res2[0],u=res2[1]||{trades:[]};
    var since=u.live_from?new Date(u.live_from):(a.since?new Date(a.since.length<=16?a.since+':00+07:00':a.since):null);
    var uji=(u.trades||[]).filter(function(t){return !since||new Date(t.entry_time)<since;});
    var live=(a.trades||[]).filter(function(t){return !since||!uji.length||new Date(t.entry_time)>=since;});
    var all=uji.concat(live).sort(function(x,y){return new Date(y.entry_time)-new Date(x.entry_time);});
    var asc=all.slice().reverse(),cp=0,cr=0;
    data={trades:all,curve:asc.map(function(t){cp+=+t.pips||0;cr+=+t.r||0;return {t:t.closed_time||t.entry_time,pips:+cp.toFixed(1),pct:+(cr*2).toFixed(1),r:+cr.toFixed(2),uji:!!t.uji};})};
    var s=stats(all);
    C($('h-r'),num(s.total_r*2,1,true)+'%');C($('h-wr'),s.win_rate!=null?Math.round(s.win_rate)+'%':'–');
    C($('h-n'),String(s.trades));C($('h-pf'),num(s.profit_factor,2));
    var first=all.length?wib(asc[0].entry_time):null;
    var txt=first?('Sejak '+dlabel(first)):'';
    if(uji.length&&since){var sd=new Date(since.getTime()+7*3600e3),ld=new Date(sd.getTime()-864e5);
      txt+=' · uji lab s/d '+ld.getUTCDate()+' '+B[ld.getUTCMonth()]+', live sejak '+sd.getUTCDate()+' '+B[sd.getUTCMonth()];}
    $('since').textContent=txt||'Belum ada data';
    $('open').textContent=uji.length+' trade uji lab + '+live.length+' trade live · posisi berjalan: '+(a.open_positions||0);
    tiles(s);curve();list();
  }).catch(function(){$('since').textContent='Data live belum bisa dimuat. Coba muat ulang halaman.';});
})();
