/* Ildiko Gymjourney — közös szkript (minden oldal ezt tölti be, defer-rel).
   A defer miatt a DOM már kész, a függvények (addToCart, subscribe, stb.) pedig
   globálisak maradnak az inline onclick/onsubmit kezelőkhöz. Minden oldal-specifikus
   blokk elemlét-ellenőrzéssel védett, így bármelyik oldalon fut. */
var hdr=document.getElementById('hdr');
window.addEventListener('scroll',function(){hdr.classList.toggle('scrolled',window.scrollY>40);});
var burger=document.getElementById('burger'),navlinks=document.getElementById('navlinks');
if(burger){
var navBackdrop=document.createElement('div');navBackdrop.className='nav-backdrop';(document.getElementById('hdr')||document.body).appendChild(navBackdrop);
function openMenu(){burger.classList.add('open');navlinks.classList.add('open');navBackdrop.classList.add('open');document.body.classList.add('menu-open');burger.setAttribute('aria-expanded','true');}
function closeMenu(){burger.classList.remove('open');navlinks.classList.remove('open');navBackdrop.classList.remove('open');document.body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false');}
burger.addEventListener('click',function(){navlinks.classList.contains('open')?closeMenu():openMenu();});
navBackdrop.addEventListener('click',closeMenu);
navlinks.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();});
}
document.querySelectorAll('.foot-grid > div').forEach(function(el){el.classList.add('reveal');});
/* ---------- belebegés görgetéskor (stagger + IntersectionObserver) ---------- */
document.querySelectorAll('.reveal').forEach(function(el){var i=0,s=el.previousElementSibling;while(s){if(s.classList&&s.classList.contains('reveal'))i++;s=s.previousElementSibling;}if(i)el.style.transitionDelay=(Math.min(i,6)*90)+'ms';});
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -12% 0px'});
 document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
}else{
 document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});
}
/* ---------- gépelős effekt a főcímre (megőrzi a kiemelést is) ---------- */
var __reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
function typewriter(el,opt){
 opt=opt||{};var speed=opt.speed||44,jit=opt.jit||16,delay=opt.delay||0,slots=[];
 (function wrap(node){Array.prototype.slice.call(node.childNodes).forEach(function(n){
  if(n.nodeType===3){var t=n.nodeValue,fr=document.createDocumentFragment();for(var k=0;k<t.length;k++){var c=document.createElement('span');c.className='twc';c.textContent=t[k];fr.appendChild(c);slots.push(c);}node.replaceChild(fr,n);}
  else if(n.nodeType===1){wrap(n);}
 });})(el);
 el.classList.add('tw-wrap');
 var caret=document.createElement('span');caret.className='tw-caret';caret.setAttribute('aria-hidden','true');el.appendChild(caret);
 var i=0;
 function step(){
  if(i>=slots.length){setTimeout(function(){caret.classList.add('fade');setTimeout(function(){if(caret.parentNode)caret.parentNode.removeChild(caret);},480);},1100);return;}
  slots[i].classList.add('on');slots[i].insertAdjacentElement('afterend',caret);i++;
  setTimeout(step,speed+(Math.random()*2-1)*jit);
 }
 setTimeout(step,delay);
}
(function(){var h=document.querySelector('.hero h1, .phero h1');if(h&&!__reduce){try{typewriter(h,{speed:44,delay:360});}catch(e){h.style.opacity=1;}}})();
var counted=false;
function runCounters(){if(counted)return;counted=true;document.querySelectorAll('.num').forEach(function(el){var t=parseInt(el.getAttribute('data-n'),10),suf=el.getAttribute('data-suf')||'',c=0,s=Math.max(1,Math.round(t/40));var iv=setInterval(function(){c+=s;if(c>=t){c=t;clearInterval(iv);}el.textContent=c+suf;},28);});}
var ss=document.querySelector('.stats');
if(ss){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){runCounters();io2.disconnect();}});},{threshold:.25});io2.observe(ss);}
setTimeout(function(){runCounters();},3200);

/* ---------- cart (persisted, with one-time + subscription types) ---------- */
var CART_KEY='ig_cart'; window.__igcart=window.__igcart||[];
function getCart(){try{return JSON.parse(localStorage.getItem(CART_KEY)||'[]');}catch(e){return window.__igcart;}}
function setCart(c){window.__igcart=c;try{localStorage.setItem(CART_KEY,JSON.stringify(c));}catch(e){}updateBadge();}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' Ft';}
function updateBadge(){var c=getCart();var n=c.reduce(function(s,i){return s+i.qty;},0);document.querySelectorAll('.cart-count').forEach(function(el){el.textContent=n;el.classList.toggle('show',n>0);});}
function addToCart(id,name,price,type){var c=getCart();var f=c.find(function(i){return i.id===id;});if(f){if(type!=='sub')f.qty++;}else{c.push({id:id,name:name,price:price,type:type,qty:1});}setCart(c);showToast(name);}
function changeQty(id,d){var c=getCart();var it=c.find(function(i){return i.id===id;});if(!it)return;if(it.type==='sub')return;it.qty+=d;if(it.qty<=0){c=c.filter(function(i){return i.id!==id;});}setCart(c);renderCartPage();}
function removeItem(id){var c=getCart().filter(function(i){return i.id!==id;});setCart(c);renderCartPage();}
function totals(){var c=getCart(),once=0,sub=0;c.forEach(function(i){if(i.type==='sub')sub+=i.price*i.qty;else once+=i.price*i.qty;});return {once:once,sub:sub};}
var toastT;
function showToast(name){var t=document.getElementById('toast');if(!t)return;document.getElementById('toastMsg').textContent=name+' a kosárban';t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show');},3600);}

function renderCartPage(){
 var el=document.getElementById('cartPage');if(!el)return;
 var c=getCart();
 if(c.length===0){el.innerHTML='<div class="cart-empty-page"><p>A kosarad még üres.</p><a class="btn btn-primary" href="termekek.html">Irány a termékek</a></div>';return;}
 var rows='';
 c.forEach(function(i){
  var tag=i.type==='sub'?'<span class="typetag sub">Havi előfizetés</span>':'<span class="typetag">Egyszeri</span>';
  var qh=i.type==='sub'?'<span class="qfix">1×</span>':'<div class="qty"><button onclick="changeQty(\''+i.id+'\',-1)">−</button><span>'+i.qty+'</span><button onclick="changeQty(\''+i.id+'\',1)">+</button></div>';
  rows+='<div class="cart-row"><div class="cr-info"><b>'+i.name+'</b>'+tag+'</div><div class="cr-qty">'+qh+'</div><div class="cr-price">'+fmt(i.price*i.qty)+(i.type==='sub'?' <small>/hó</small>':'')+'</div><button class="cr-rm" onclick="removeItem(\''+i.id+'\')" aria-label="Törlés">&times;</button></div>';
 });
 var t=totals(),sum='<div class="cart-sum">';
 if(t.once>0)sum+='<div class="sr"><span>Egyszeri összesen</span><span>'+fmt(t.once)+'</span></div>';
 if(t.sub>0)sum+='<div class="sr"><span>Havidíj</span><span>'+fmt(t.sub)+' / hó</span></div>';
 sum+='<div class="sr total"><span>Ma fizetendő</span><span>'+fmt(t.once+t.sub)+'</span></div>';
 if(t.sub>0)sum+='<p class="subnote">A havidíjas tételek havonta automatikusan megújulnak — bármikor lemondhatók.</p>';
 sum+='<a class="btn btn-primary" href="fizetes.html">Tovább a pénztárhoz</a><a class="btn btn-ghost" href="termekek.html">Vásárlás folytatása</a></div>';
 el.innerHTML='<div class="cart-layout"><div class="cart-list">'+rows+'</div>'+sum+'</div>';
}

function renderCheckout(){
 var el=document.getElementById('checkoutPage');if(!el)return;
 var c=getCart();
 if(c.length===0){el.innerHTML='<div class="cart-empty-page"><p>A kosarad üres, így nincs mit fizetni.</p><a class="btn btn-primary" href="termekek.html">Irány a termékek</a></div>';return;}
 var t=totals(),items='';
 c.forEach(function(i){items+='<div class="sr"><span>'+i.name+(i.qty>1?' &times; '+i.qty:'')+(i.type==='sub'?' <small>(havi)</small>':'')+'</span><span>'+fmt(i.price*i.qty)+(i.type==='sub'?'/hó':'')+'</span></div>';});
 var sm='<div class="co-summary"><h3>Összegzés</h3>'+items+'<hr>';
 if(t.once>0)sm+='<div class="sr"><span>Egyszeri</span><span>'+fmt(t.once)+'</span></div>';
 if(t.sub>0)sm+='<div class="sr"><span>Havidíj</span><span>'+fmt(t.sub)+' / hó</span></div>';
 sm+='<div class="sr total"><span>Ma fizetendő</span><span>'+fmt(t.once+t.sub)+'</span></div>';
 if(t.sub>0)sm+='<p class="subnote">Az előfizetés havonta automatikusan levonásra kerül a kártyádról, amíg le nem mondod.</p>';
 sm+='</div>';
 var label=t.sub>0?'Előfizetek és fizetek':'Megrendelem';
 var fm='<div class="co-form"><h3>Adataid</h3>'
  +'<div class="field"><label>Teljes név</label><input id="coName" placeholder="Név"></div>'
  +'<div class="field"><label>Email</label><input id="coEmail" type="email" placeholder="email@pelda.hu"></div>'
  +'<div class="field"><label>Telefonszám</label><input id="coPhone" placeholder="+36 20 123 4567"></div>'
  +'<h3 style="margin-top:22px">Fizetés</h3>'
  +'<div class="field"><label>Kártyaszám</label><input id="coCard" placeholder="1234 5678 9012 3456" inputmode="numeric"></div>'
  +'<div class="co-cardrow"><div class="field"><label>Lejárat</label><input id="coExp" placeholder="HH / ÉÉ"></div><div class="field"><label>CVC</label><input id="coCvc" placeholder="123" inputmode="numeric"></div></div>'
  +'<button class="btn btn-primary" style="width:100%" onclick="placeOrder()">'+label+'</button>'
  +'<p class="demo-note">Bemutató oldal — valódi fizetés nem történik. Élesben a fizetést (és a havi automatikus levonást) a GoHighLevel / Stripe kezeli.</p></div>';
 el.innerHTML='<div class="checkout-grid">'+fm+sm+'</div>';
}

function placeOrder(){
 var n=document.getElementById('coName'),e=document.getElementById('coEmail');
 if(!n||!n.value.trim()||!e||!e.value.trim()){alert('Kérlek add meg legalább a neved és az email-címed.');return;}
 var el=document.getElementById('checkoutPage');
 el.innerHTML='<div class="success-page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg><h2>Köszönöm a rendelésed!</h2><p>A megerősítőt és a hozzáférést elküldtük emailben. (Ez egy bemutató oldal — valódi terhelés nem történt.)</p><a class="btn btn-primary" href="index.html">Vissza a főoldalra</a></div>';
 setCart([]);
}

function subscribe(e){e.preventDefault();var m=document.getElementById('leadEmail');if(!m||!m.value.trim())return false;document.getElementById('leadMsg').textContent='Köszönöm! Hamarosan küldöm a recepteket. 🧡';document.getElementById('leadForm').reset();return false;}

updateBadge();renderCartPage();renderCheckout();
/* before/after csúszka (főoldal) */
(function(){
  var s=document.getElementById('baSlider'); if(!s) return;
  var bf=s.querySelector('.cmp-before'), dv=document.getElementById('baDiv'), drag=false;
  function set(cx){var r=s.getBoundingClientRect(),x=(cx-r.left)/r.width*100;x=Math.max(0,Math.min(100,x));bf.style.clipPath='inset(0 '+(100-x)+'% 0 0)';dv.style.left=x+'%';}
  function down(e){drag=true;set(e.touches?e.touches[0].clientX:e.clientX);if(e.cancelable)e.preventDefault();}
  function move(e){if(!drag)return;set(e.touches?e.touches[0].clientX:e.clientX);if(e.touches&&e.cancelable)e.preventDefault();}
  function up(){drag=false;}
  s.addEventListener('mousedown',down);s.addEventListener('touchstart',down,{passive:false});
  window.addEventListener('mousemove',move);window.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',up);window.addEventListener('touchend',up);
})();
/* termék-kategória nyilak */
(function(){
  var SVGL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
  var SVGR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  document.querySelectorAll('.shop-grid').forEach(function(grid){
    var wrap=document.createElement('div'); wrap.className='swipe-wrap';
    grid.parentNode.insertBefore(wrap,grid); wrap.appendChild(grid);
    var prev=document.createElement('button'); prev.className='swipe-arrow prev'; prev.type='button'; prev.setAttribute('aria-label','Előző'); prev.innerHTML=SVGL;
    var next=document.createElement('button'); next.className='swipe-arrow next'; next.type='button'; next.setAttribute('aria-label','Következő'); next.innerHTML=SVGR;
    wrap.appendChild(prev); wrap.appendChild(next);
    function step(){var c=grid.querySelector('.pcard'); return (c?c.getBoundingClientRect().width:280)+16;}
    prev.addEventListener('click',function(){grid.scrollBy({left:-step(),behavior:'smooth'});});
    next.addEventListener('click',function(){grid.scrollBy({left:step(),behavior:'smooth'});});
    function upd(){var max=grid.scrollWidth-grid.clientWidth-2,scr=grid.scrollWidth>grid.clientWidth+4;
      prev.classList.toggle('show',scr&&grid.scrollLeft>4);
      next.classList.toggle('show',scr&&grid.scrollLeft<max);}
    grid.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); setTimeout(upd,350); upd();
  });
  var links=[].slice.call(document.querySelectorAll('.catnav a'));
  var map=links.map(function(a){return {a:a,s:document.getElementById(a.getAttribute('href').replace('#',''))};}).filter(function(o){return o.s;});
  if(map.length){
    function center(a){var nav=a.parentNode;if(!nav)return;var t=a.offsetLeft-(nav.clientWidth/2)+(a.offsetWidth/2);if(nav.scrollTo){nav.scrollTo({left:Math.max(0,t),behavior:'smooth'});}else{nav.scrollLeft=Math.max(0,t);}} function activate(a){links.forEach(function(x){x.classList.remove('active');});if(a){a.classList.add('active');center(a);}}
    var vis={};var spy=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting;});for(var i=0;i<map.length;i++){if(vis[map[i].s.id]){activate(map[i].a);return;}}},{rootMargin:'-30% 0px -55% 0px',threshold:0});
    map.forEach(function(o){spy.observe(o.s);});
    links.forEach(function(a){a.addEventListener('click',function(){var self=this;activate(self);setTimeout(function(){self.blur();},50);});});
  }
})();
