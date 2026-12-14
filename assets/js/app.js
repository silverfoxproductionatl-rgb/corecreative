(function(){
'use strict';
var D=window.CC,$=function(s,r){return(r||document).querySelector(s)},esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- data -> items ---------- */
function person(p){return{kicker:p.r.join(' / '),title:p.n,head:p.h,text:p.b||'',img:p.img,main:[p.url,p.url.indexOf('corecreative.jp')>-1?'既存サイトのプロフィールを見る':'公式サイトを見る'],links:[],fit:p.fit}}
var G={creators:[],engineers:[],visual:[],works:[],label:[]};
D.people.forEach(function(p){var k=p.g==='cr'?'creators':p.g==='en'?'engineers':'visual';G[k].push(Object.assign(person(p),{roles:p.r,group:k}));});
D.works.forEach(function(w){G.works.push({kicker:w.k+' / '+w.d,title:w.t,head:w.a,text:w.c?'クレジット:'+w.c:'',img:w.img,fit:w.fit,main:[w.url,'既存サイトで詳細を見る'],links:[],group:'works'});});
D.labels.forEach(function(l){G.label.push({kicker:'Label Artist',title:l.n,head:l.s,text:l.b,img:l.img,main:null,links:l.l,group:'label'});});

/* ---------- render ---------- */
function card(it,gi,idx,small){var b=document.createElement('button');b.type='button';b.className='card rv';b.dataset.g=gi;b.dataset.i=idx;
 b.setAttribute('aria-label',it.title+'の詳細を開く');
 b.innerHTML='<span class="ph"><img src="'+esc(it.img)+'" alt="'+esc(it.title)+'" loading="lazy" decoding="async" '+(it.fit==='contain'?'class="contain" ':'')+'referrerpolicy="no-referrer"></span><span class="cap"><b>'+esc(it.title)+'</b><small>'+esc(small)+'</small></span>';return b;}
function fill(id,gi,small){var el=$(id);G[gi].forEach(function(it,i){el.appendChild(card(it,gi,i,small(it)))});}
fill('#gridWorks','works',function(i){return i.kicker});
fill('#gridCreators','creators',function(i){return i.roles.join(' / ')});
fill('#gridEngineers','engineers',function(i){return i.roles.join(' / ')});
fill('#gridVisual','visual',function(i){return i.roles.join(' / ')});
fill('#gridLabel','label',function(i){return i.head});
var nl=$('#newsList');D.news.forEach(function(n){var li=document.createElement('li');li.innerHTML='<a href="'+esc(n.u)+'" target="_blank" rel="noopener"><time>'+esc(n.d)+'</time><span class="tag">'+esc(n.k)+'</span><span class="t">'+esc(n.t)+'</span><span class="arr" aria-hidden="true">→</span></a>';nl.appendChild(li);});
var svc=['音楽制作','劇伴(背景音楽)','CM・BGM','効果音','作詞','作曲','編曲','プロデュース','ミュージシャン派遣','著作権処理','映像制作'];
$('#svc').innerHTML=svc.map(function(s,i){return'<li class="rv"><i>'+String(i+1).padStart(2,'0')+'</i><b>'+s+'</b></li>'}).join('');
$('#stats').innerHTML=[['Music Creators',G.creators.length],['Engineers',G.engineers.length],['Label Artists',G.label.length]].map(function(a){return'<li><b>'+a[1]+'</b>'+a[0]+'</li>'}).join('');

/* role filter (cards stay the same size; filtering only shows/hides) */
var roles=['All'];G.creators.forEach(function(c){c.roles.forEach(function(r){if(roles.indexOf(r)<0)roles.push(r)})});
var chips=$('#chips');roles.forEach(function(r,i){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=r;b.setAttribute('aria-pressed',i===0);b.onclick=function(){[].forEach.call(chips.children,function(c){c.setAttribute('aria-pressed',c===b)});[].forEach.call($('#gridCreators').children,function(el,k){var it=G.creators[k];el.hidden=!(r==='All'||it.roles.indexOf(r)>-1)});};chips.appendChild(b);});

/* ---------- nav ---------- */
var burger=$('#burger'),menu=$('#menu');
burger.onclick=function(){var o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')};
menu.addEventListener('click',function(e){if(e.target.closest('a')){menu.classList.remove('open');burger.setAttribute('aria-expanded',false)}});

/* ---------- reveal ---------- */
if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});}else document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')});

/* ---------- modal (one shared component for every block) ---------- */
var M=$('#modal'),sheet=$('#sheet'),mImg=$('#mImg'),mBg=$('#mBg'),mBody=$('#mBody'),prev=$('#mPrev'),next=$('#mNext'),closeBtn=$('#mClose');
var cur={g:null,i:0},opener=null,scrollY=0,isOpen=false,dragged=false;
function visibleIdx(g){return G[g].map(function(_,i){return i}).filter(function(i){var el=gridOf(g).children[i];return el&&!el.hidden})}
function gridOf(g){return $({works:'#gridWorks',creators:'#gridCreators',engineers:'#gridEngineers',visual:'#gridVisual',label:'#gridLabel'}[g])}
function show(g,i){var it=G[g][i];cur={g:g,i:i};
 mImg.src=it.img;mImg.alt=it.title;mBg.style.backgroundImage='url("'+it.img+'")';
 $('#mKicker').textContent=it.kicker;$('#mTitle').textContent=it.title;
 var h=$('#mHead');h.textContent=it.head||'';h.style.display=it.head?'':'none';
 var t=$('#mText');t.textContent='';(it.text||'').split('\n').forEach(function(p){if(p){var e=document.createElement('p');e.textContent=p;t.appendChild(e)}});
 if(it.group==='creators'||it.group==='engineers'||it.group==='visual'){if(it.text&&it.text.slice(-1)!=='。'&&0){}}
 var l=$('#mLinks');l.innerHTML='';
 if(it.main){l.insertAdjacentHTML('beforeend','<a class="main" target="_blank" rel="noopener" href="'+esc(it.main[0])+'">'+esc(it.main[1])+'</a>')}
 (it.links||[]).forEach(function(k){l.insertAdjacentHTML('beforeend','<a target="_blank" rel="noopener" href="'+esc(k[1])+'">'+esc(k[0])+'</a>')});
 mBody.scrollTop=0;var v=visibleIdx(g);var single=v.length<2;prev.hidden=next.hidden=single;}
function open(g,i,el){if(isOpen)return;opener=el;scrollY=window.scrollY;show(g,i);M.hidden=false;document.body.style.top=-scrollY+'px';document.body.classList.add('lock');
 requestAnimationFrame(function(){requestAnimationFrame(function(){M.classList.add('on')})});isOpen=true;closeBtn.focus({preventScroll:true});}
function close(){if(!isOpen)return;M.classList.remove('on');isOpen=false;sheet.style.transform='';
 setTimeout(function(){M.hidden=true;document.body.classList.remove('lock');document.body.style.top='';window.scrollTo({top:scrollY,left:0,behavior:'instant'});if(opener)opener.focus({preventScroll:true})},reduce?0:300);}
function step(d,fromDrag){var v=visibleIdx(cur.g);if(v.length<2)return;var p=v.indexOf(cur.i),n=v[(p+d+v.length)%v.length];
 if(reduce){show(cur.g,n);return}
 sheet.classList.remove('drag');sheet.classList.add('snap');sheet.style.transform='translateX('+(-d*60)+'px)';sheet.style.opacity='0';
 setTimeout(function(){show(cur.g,n);sheet.classList.remove('snap');sheet.style.transition='none';sheet.style.transform='translateX('+(d*60)+'px)';sheet.getBoundingClientRect();sheet.style.transition='';sheet.classList.add('snap');sheet.style.transform='';sheet.style.opacity='';setTimeout(function(){sheet.classList.remove('snap')},330)},170);}
document.addEventListener('click',function(e){var c=e.target.closest('.card');if(c&&!c.closest('.modal')){open(c.dataset.g,+c.dataset.i,c)}});
closeBtn.onclick=close;$('#scrim').onclick=function(){if(!dragged)close()};M.addEventListener('click',function(e){if(e.target===M)close()});
prev.onclick=function(){step(-1)};next.onclick=function(){step(1)};
document.addEventListener('keydown',function(e){if(!isOpen)return;if(e.key==='Escape')close();else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1);else if(e.key==='Tab'){var f=[].slice.call(M.querySelectorAll('button:not([hidden]),a[href]')).filter(function(x){return x.offsetParent});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
/* swipe (touch) and drag (mouse) with the same logic */
var st=null;
function gs(x,y,t){if(t.closest('a,button.x,button.arrow,input,textarea,select'))return;st={x:x,y:y,dx:0,dy:0,axis:null,t0:Date.now(),onPhoto:!!t.closest('.m-photo'),top:mBody.scrollTop<=0}}
function gm(x,y,ev){if(!st)return;st.dx=x-st.x;st.dy=y-st.y;
 if(!st.axis&&Math.hypot(st.dx,st.dy)>8){st.axis=Math.abs(st.dx)>Math.abs(st.dy)?'x':'y';if(st.axis==='y'&&!(st.dy>0&&(st.onPhoto||st.top))){st=null;return}sheet.classList.add('drag')}
 if(!st||!st.axis)return;dragged=true;if(ev.cancelable)ev.preventDefault();
 if(st.axis==='x')sheet.style.transform='translateX('+st.dx+'px)';else sheet.style.transform='translateY('+Math.max(0,st.dy)+'px)';}
function ge(){if(!st)return;var s=st;st=null;sheet.classList.remove('drag');if(!s.axis){return}
 var v=Math.abs(s.dx)/Math.max(1,Date.now()-s.t0);
 if(s.axis==='x'&&(Math.abs(s.dx)>70||v>.5)){sheet.style.transform='';step(s.dx<0?1:-1)}
 else if(s.axis==='y'&&s.dy>110){close()}
 else{sheet.classList.add('snap');sheet.style.transform='';setTimeout(function(){sheet.classList.remove('snap')},330)}
 setTimeout(function(){dragged=false},60);}
sheet.addEventListener('touchstart',function(e){var t=e.touches[0];gs(t.clientX,t.clientY,e.target)},{passive:true});
sheet.addEventListener('touchmove',function(e){var t=e.touches[0];gm(t.clientX,t.clientY,e)},{passive:false});
sheet.addEventListener('touchend',ge);sheet.addEventListener('touchcancel',ge);
sheet.addEventListener('mousedown',function(e){if(e.button!==0)return;if(e.target.closest('.m-text,.m-head,.m-body h3'))return;gs(e.clientX,e.clientY,e.target)});
window.addEventListener('mousemove',function(e){if(st)gm(e.clientX,e.clientY,e)});
window.addEventListener('mouseup',ge);
sheet.addEventListener('dragstart',function(e){e.preventDefault()});
sheet.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>40&&!sheet._w){sheet._w=1;step(e.deltaX>0?1:-1);setTimeout(function(){sheet._w=0},450)}},{passive:true});

/* ---------- hero equalizer ---------- */
var cv=$('#eq'),cx=cv.getContext('2d'),W=0,H=0,bars=0,raf=0,vis=true,tt=0;
function size(){var r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);W=cv.width=r.width*d;H=cv.height=r.height*d;bars=Math.max(24,Math.floor(r.width/16))}
function draw(t){cx.clearRect(0,0,W,H);var bw=W/bars;for(var i=0;i<bars;i++){var x=i/bars,a=Math.sin(x*9+t*.0011)*.5+Math.sin(x*23-t*.0017)*.3+Math.sin(x*4+t*.0007)*.4,h=(.22+.5*Math.abs(a)+.18*Math.sin(t*.003+i*.7)**2)*H;var g=cx.createLinearGradient(0,H-h,0,H);g.addColorStop(0,'rgba(255,74,28,.95)');g.addColorStop(1,'rgba(255,74,28,0)');cx.fillStyle=g;cx.fillRect(i*bw+bw*.18,H-h,bw*.64,h)}}
function loop(t){if(vis)draw(t);raf=requestAnimationFrame(loop)}
size();window.addEventListener('resize',size);
if(reduce){draw(2000)}else{raf=requestAnimationFrame(loop);new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(cv);document.addEventListener('visibilitychange',function(){vis=!document.hidden})}
})();
