(function(){'use strict';
var $=function(i){return document.getElementById(i)},diam=matchMedia('(prefers-reduced-motion: reduce)').matches;
// jam WIB + menu + garis gulir
function jam(){$('jam').textContent=new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'}).format(new Date()).replace('.',':')+' WIB'}jam();setInterval(jam,15000);
var bg=$('bg'),nv=$('nv');function menu(o){bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Tutup menu':'Buka menu');nv.classList.toggle('o',o)}
bg.onclick=function(){menu(bg.getAttribute('aria-expanded')!=='true')};nv.onclick=function(e){if(e.target.closest('a'))menu(false)};
addEventListener('scroll',function(){var h=document.documentElement;$('pr').style.transform='scaleX('+Math.min(1,h.scrollTop/(h.scrollHeight-innerHeight||1))+')'},{passive:true});
// muncul saat digulir
var io=null,rv=[].slice.call(document.querySelectorAll('.rv'));
if('IntersectionObserver' in window){io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(e){io.observe(e)})}else rv.forEach(function(e){e.classList.add('in')});
function hitungTeks(el,txt){var m=String(txt).match(/^([^\d−-]*)([−-]?)([\d.,]+)(.*)$/);if(!m||diam||!('IntersectionObserver' in window)){el.textContent=txt;return}var raw=m[3].replace(/,/g,''),d=(raw.split('.')[1]||'').length,end=parseFloat(raw),t=null;el.textContent=txt;new IntersectionObserver(function(e,ob){if(!e[0].isIntersecting)return;ob.disconnect();requestAnimationFrame(function L(ts){if(t===null)t=ts;var k=Math.min(1,(ts-t)/1100);el.textContent=m[1]+m[2]+(end*(1-Math.pow(1-k,3))).toFixed(d)+m[4];if(k<1)requestAnimationFrame(L)})},{threshold:.3}).observe(el)}
window.phantomCount=hitungTeks;
document.querySelectorAll('ul.ok').forEach(function(u){u.querySelectorAll('li').forEach(function(l){l.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#e8f7ef"/><path d="M5.8 10.3l2.8 2.8 5.6-6" fill="none" stroke="#0b8a55" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>'+l.innerHTML+'</span>'})});
window.PG={io:io,diam:diam};
})();
