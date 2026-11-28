'use strict';
const $ = selector => document.querySelector(selector);
const stage = $('#stage'), panel = $('#panel'), article = panel.querySelector('article');
const categories = ['Store','Clothing','Caps','Bags','Shoes'];
const byId = new Map(products.map(p => [p.id,p]));
const colors = ['#252628','#293446','#f4af22','#897565','#5d6245','#323538','#dbcaad'];
const money = value => value ? value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : 'Consultar no site oficial';
const clamp = (v,a,b) => Math.max(a,Math.min(v,b));
const mod = (v,n) => (v%n+n)%n;
const safe = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width:700px)');
const order = ['1','0','2','17','4','6','3','5'];
const collection = c => c==='Clothing' ? order.map(id=>byId.get(id)) : products.filter(p=>p.category===c);
// Collar offsets are relative to the displayed photo height. The hook stays on the rail axis.
const hangerFit = {
 '1':[0, .058], '0':[-.007, .05], '2':[.003, .048], '17':[0, .053],
 '4':[.001, .054], '6':[.001, .055], '3':[.002, .052], '5':[-.005, .056]
};
const hanger = `<svg class="hanger" viewBox="0 0 120 110" aria-hidden="true">
  <path d="M52 14a8 8 0 1 1 16 0c0 6-8 8-8 15v15"
        stroke="#202122" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <path d="M60 44v39m0 0 37 19m-37-19-37 19"
        stroke="#292a2a" stroke-width="3.5" stroke-linecap="round" fill="none"/>
</svg>`;
let cat='Clothing',list=collection(cat),pos=0,target=0,velocity=0,chosen=0,focusDepth=0,drag=null,raf=0,last=0,angle=0;
let mode='',size='',quantity=1,tour=0,transition=0,roomSequence=0,suppressClick=0,cart=[],galleryIndex=-1,activePhoto='';
try{let saved=JSON.parse(localStorage.getItem('tnf-demo-bag-v1')||'[]');cart=saved.filter(x=>byId.has(x.id)&&Number.isInteger(x.qty)&&x.qty>0&&byId.get(x.id).sizeOptions.some(s=>s.size===x.size));}catch{}
const current = ()=>list[chosen];
const pad = n=>String(n).padStart(2,'0');
const pitch = ()=>narrow.matches? Math.min(innerWidth*.46,innerHeight*.4) : Math.min(innerWidth*.158,innerHeight*.31);
function stopTour(){clearInterval(tour);tour=0;$('#auto').textContent='▷';$('#auto').setAttribute('aria-label','Iniciar passeio automático');}
function saveCart(){try{localStorage.setItem('tnf-demo-bag-v1',JSON.stringify(cart))}catch{}$('#count').textContent=cart.reduce((a,b)=>a+b.qty,0);}
function label(){
 const p=current(), isStore=cat==='Store';
 $('#title').textContent=isStore?'Explore o showroom':p.name;
 $('#sub').textContent=isStore?'Escolha um ambiente':p.color+'  ·  '+money(p.priceBRL);
 $('#index').textContent=isStore?'':pad(chosen+1)+' / '+pad(list.length);
 $('.ticks').innerHTML=isStore?'':list.map((_,i)=>'<i class="'+(chosen===i?'active':'')+'"></i>').join('');
 $('.steppers').classList.toggle('hide',isStore);$('#auto').classList.toggle('hide',isStore);
 $('#inspect').disabled=isStore;
 stage.querySelectorAll('[data-item]').forEach((el,i)=>el.setAttribute('aria-current',String(i===chosen)));
}
function draw(){
 if(cat!=='Clothing')return;
 const n=list.length, mobile=narrow.matches;
 stage.querySelectorAll('.piece').forEach((node,i)=>{
  const d=mod(i-pos+n/2,n)-n/2,a=Math.abs(d),front=Math.exp(-a*a*2.2);
  const scale=.77+.23*front;
  const reveal=Math.max(0,1-a)*focusDepth;
  const x=d*pitch()+Math.tanh(d*3)*pitch()*(mobile?.08:.24)-focusDepth*(mobile?0:innerWidth*.21);
  const turn=clamp(-d*21,-47,47)*(1-focusDepth);
  const sway=angle*(.75+.25*Math.cos(i));
  node.style.transform='translateX(-50%) translate3d('+x+'px,'+(focusDepth*(mobile?-innerHeight*.15:-innerHeight*.045))+'px,0) perspective(850px) rotateY('+turn+'deg) rotate('+sway+'deg) scale('+(scale+reveal*(mobile?-.16:.21))+')';
  node.style.opacity=(1-focusDepth*Math.min(1,a*1.5))*clamp((n/2-a)*3,0,1);
  node.style.zIndex=String(Math.round(100-a*12));
 });
}
function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(time){
 const dt=clamp((time-last)/1000,.001,.034);last=time;raf=0;
 const goal=mode==='detail'&&cat==='Clothing'?1:0;
 if(reduced.matches){pos=target;velocity=0;angle=0;focusDepth=goal}
 else{
  if(!drag){velocity+=(target-pos)*135*dt;velocity*=Math.exp(-18*dt);pos+=velocity*dt;}
  focusDepth+=(goal-focusDepth)*(1-Math.exp(-9*dt));
  angle+=((drag?clamp(drag.speed*.46,-5,5):clamp(velocity*.48,-4,4))-angle)*(1-Math.exp(-8*dt));
 }
 if(!drag&&Math.abs(target-pos)<.0006&&Math.abs(velocity)<.012){pos=target;velocity=0}
 const ix=mod(Math.round(pos),list.length||1);
 if(cat==='Clothing'&&mode!=='detail'&&ix!==chosen){chosen=ix;label()}
 draw();
 if(Math.abs(pos-target)>.0003||Math.abs(velocity)>.01||Math.abs(goal-focusDepth)>.0005||Math.abs(angle)>.02||drag)wake();
}
function select(i,open=false){
 if(cat==='Store')return;stopTourIfManual();
 if(cat==='Clothing'){target=pos+mod(i-pos+list.length/2,list.length)-list.length/2;wake()}
 else{chosen=mod(i,list.length);label()}
 if(open||mode==='detail'){chosen=mod(i,list.length);label();detail()}
}
let tourStep=false;
function stopTourIfManual(){if(!tourStep)stopTour()}
function step(dir){select(Math.round(cat==='Clothing'?target:chosen)+dir)}
function mount(c){
 cat=c;list=collection(c);pos=target=velocity=chosen=angle=focusDepth=0;document.body.dataset.cat=c;
 document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-current',String(el.textContent===c)));
 if(c==='Clothing')stage.innerHTML=list.map((p,i)=>{
  const [offset,drop]=hangerFit[p.id];
  return '<button class="piece" style="--collar-x:'+offset+';--collar-drop:'+drop+'" data-item="'+i+'" aria-label="'+safe(p.fullName)+'">'+hanger+'<img class="garment" draggable="false" src="'+p.image+'" alt=""></button>';
 }).join('');
 else if(c==='Store')stage.innerHTML='<div class="overview">'+categories.slice(1).map(k=>'<button data-room="'+k+'"><img src="'+collection(k)[0].image+'" alt=""><span>'+k+'</span></button>').join('')+'</div>';
 else stage.innerHTML='<div class="fixture '+c+'">'+list.map((p,i)=>'<button class="slot" data-item="'+i+'" aria-label="'+safe(p.fullName)+'"><img src="'+p.image+'" draggable="false" alt=""></button>').join('')+'</div>';
 label();draw();
}
async function room(c){
 if(c===cat&&!transition)return;stopTour();closePanel();const token=++roomSequence;transition=token;clearTimeout(wheelTimer);drag=null;stage.classList.remove('drag');
 const node=$('#room'),dir=categories.indexOf(c)>=categories.indexOf(cat)?1:-1;
 const {transform,opacity}=getComputedStyle(node);
 node.getAnimations().forEach(a=>a.cancel());const ms=reduced.matches?0:260;
 const move=(frames,duration)=>node.animate(frames,{duration,easing:'cubic-bezier(.34,.02,.22,1)',fill:'both'});
 const out=move([{transform,opacity},{transform:'translateX('+(-dir*22)+'%) rotateY('+(dir*28)+'deg) scale(.77)',opacity:0}],ms);
 await out.finished.catch(()=>{});if(token!==transition)return;mount(c);out.cancel();
 const enter=move([{transform:'translateX('+(dir*23)+'%) rotateY('+(-dir*28)+'deg) scale(.77)',opacity:0},{transform:'none',opacity:1}],ms*1.6);
 await enter.finished.catch(()=>{});if(token===transition){enter.cancel();transition=0}
}
stage.addEventListener('pointerdown',e=>{
 if(cat!=='Clothing'||transition||mode||e.button!==0)return;stopTour();drag={id:e.pointerId,start:e.clientX,x:e.clientX,time:e.timeStamp,speed:0,moved:false};target=pos;velocity=0;
});
stage.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moved&&Math.abs(e.clientX-drag.start)<5)return;
 if(!drag.moved){drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('drag')}
 const delta=(drag.x-e.clientX)/pitch();drag.speed=.55*drag.speed+.45*clamp(delta*1000/Math.max(8,e.timeStamp-drag.time),-16,16);
 pos+=delta;target=pos;drag.x=e.clientX;drag.time=e.timeStamp;wake();
});
function release(e){
 if(!drag||e.pointerId!==drag.id)return;
 const v=drag.speed*Math.exp(-Math.max(0,e.timeStamp-drag.time)/95);
 if(drag.moved){suppressClick=performance.now()+260;velocity=v*.7;target=Math.round(pos+clamp(v*.17,-2.2,2.2))}else target=Math.round(pos);
 drag=null;stage.classList.remove('drag');wake();
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
stage.addEventListener('click',e=>{
 if(performance.now()<suppressClick)return;
 const r=e.target.closest('[data-room]');if(r){room(r.dataset.room);return}
 const el=e.target.closest('[data-item]');if(el){let i=Number(el.dataset.item);select(i,cat!=='Clothing'||i===chosen)}
});
let wheelTimer;
stage.addEventListener('wheel',e=>{
 if(cat!=='Clothing'||transition||mode||(!e.shiftKey&&Math.abs(e.deltaX)<Math.abs(e.deltaY)))return;
 e.preventDefault();stopTour();const delta=(e.deltaX||e.deltaY)*(e.deltaMode===1?16:1);pos+=delta/pitch();target=pos;wake();clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{target=Math.round(pos);wake()},100);
},{passive:false});
function show(modeName,title){
 stopTour();mode=modeName;panel.className=modeName;panel.setAttribute('aria-label',title);
 if(!panel.open){panel.showModal();}document.body.classList.toggle('detail-open',mode==='detail');wake()
}
const closeButton='<button class="close" data-act="close" aria-label="Fechar">×</button>';
const qtyControl=(q,prefix)=>'<div class="qty"><button data-act="'+prefix+'minus" aria-label="Diminuir quantidade" '+(q<=1?'disabled':'')+'>−</button><span>'+q+'</span><button data-act="'+prefix+'plus" aria-label="Aumentar quantidade" '+(q>=99?'disabled':'')+'>+</button></div>';
function detail(){
 const p=current();size=p.sizeOptions.find(s=>s.available&&s.size==='M')?.size||p.sizeOptions.find(s=>s.available)?.size||'';quantity=1;galleryIndex=-1;show('detail',p.fullName);renderDetail();
}
function renderDetail(){
 const p=current(), variants=list.filter(q=>q.name===p.name&&colors[Number(q.id)]);
 const before=document.activeElement?.dataset;
 article.innerHTML='<div class="panelhead"><small>'+cat+' / '+pad(chosen+1)+'</small><div><button class="mini" data-act="prev" aria-label="Produto anterior">←</button> <button class="mini" data-act="next" aria-label="Próximo produto">→</button> '+closeButton+'</div></div><h2>'+safe(p.name)+'</h2><p class="muted">'+safe(p.color)+'</p><p class="price">'+money(p.priceBRL)+'</p>'+
 (variants.length>1?'<div class="swatches">'+variants.map(v=>'<button aria-label="'+safe(v.color)+'" title="'+safe(v.color)+'" aria-pressed="'+(p===v)+'" data-variant="'+v.id+'" style="--swatch:'+colors[Number(v.id)]+'"></button>').join('')+'</div>':'')+
 '<span class="field">Tamanho</span><div class="sizes">'+p.sizeOptions.map(s=>'<button data-size="'+safe(s.size)+'" aria-pressed="'+(size===s.size)+'" '+(s.available?'':'disabled')+'>'+safe(s.size)+'</button>').join('')+'</div><div class="between"><span class="field">Quantidade</span>'+qtyControl(quantity,'')+'</div><button class="primary" data-act="add" '+(size?'':'disabled')+'>'+(size?'Adicionar à sacola':'Indisponível na consulta')+'</button><a class="official" href="'+p.productURL+'" target="_blank" rel="noopener">Ver produto na The North Face</a>'+
 '<div class="gallery">'+[p.image,...p.gallery.map(g=>g.image)].map((src,i)=>'<button data-photo="'+(i-1)+'" aria-label="Ver foto '+(i+1)+'" aria-pressed="'+(galleryIndex===i-1)+'"><img src="'+src+'" alt=""></button>').join('')+'</div><img class="galleryview '+(galleryIndex>=0?'visible':(cat==='Clothing'?'':'accessory'))+'" src="'+(galleryIndex>=0?p.gallery[galleryIndex].image:p.image)+'" alt="'+safe(p.fullName)+'"><details><summary>Detalhes do produto</summary><p>'+safe(p.features)+'</p></details>';
 if(before)for(const key of ['act','size','photo','variant'])if(before[key])article.querySelector('[data-'+key+'="'+CSS.escape(before[key])+'"]')?.focus({preventScroll:true});
 document.querySelector('.showcase')?.remove();
 if(cat!=='Clothing'){let im=document.createElement('img');im.className='showcase';im.src=p.image;im.alt='';$('#room').append(im);stage.style.opacity='.14'}
}
function cleanup(){mode='';document.body.classList.remove('detail-open');stage.style.opacity='';document.querySelector('.showcase')?.remove();wake()}
function closePanel(){if(panel.open){panel.close();cleanup()}}
panel.addEventListener('close',()=>{if(!panel.open)cleanup()});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
function renderCart(){
 show('cart','Sacola demonstrativa');article.innerHTML='<div class="panelhead"><small>Virtual Store</small>'+closeButton+'</div><h2>Sacola</h2><p class="muted">Seleção demonstrativa</p>'+(!cart.length?'<p class="note">Sua sacola está vazia.</p>':cart.map((x,i)=>{const p=byId.get(x.id);return '<div class="cartrow" data-line="'+i+'"><img src="'+p.image+'" alt=""><div><strong>'+safe(p.name)+'</strong><p class="muted">'+safe(p.color)+' · '+safe(x.size)+'</p><div class="between">'+qtyControl(x.qty,'cart')+'<button class="textbtn" data-act="remove">Remover</button></div></div><small>'+money(p.priceBRL*x.qty)+'</small></div>'}).join('')+'<div class="between subtotal"><span>Subtotal</span><span>'+money(cart.reduce((s,x)=>s+byId.get(x.id).priceBRL*x.qty,0))+'</span></div><button class="textbtn" data-act="clear">Limpar sacola</button>')+'<button class="primary" data-act="close">Voltar ao showroom</button>';
}
article.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.size){size=b.dataset.size;renderDetail();return}
 if(b.dataset.variant){select(list.indexOf(byId.get(b.dataset.variant)),true);return}
 if(b.dataset.photo!==undefined){galleryIndex=+b.dataset.photo;renderDetail();return}
 const act=b.dataset.act,ix=Number(b.closest('[data-line]')?.dataset.line);
 if(act==='close')closePanel();
 if(act==='prev'||act==='next')step(act==='next'?1:-1);
 if(act==='minus'||act==='plus'){quantity=clamp(quantity+(act==='plus'?1:-1),1,99);renderDetail()}
 if(act==='add'){const p=current(),line=cart.find(x=>x.id===p.id&&x.size===size);if(line)line.qty=Math.min(99,line.qty+quantity);else cart.push({id:p.id,size,qty:quantity});saveCart();renderCart()}
 if(act==='clear'||act==='remove'||act==='cartplus'||act==='cartminus'){
  if(act==='clear')cart=[];else if(act==='remove')cart.splice(ix,1);else cart[ix].qty=clamp(cart[ix].qty+(act==='cartplus'?1:-1),1,99);
  saveCart();renderCart();article.querySelector('[data-line="'+ix+'"] [data-act="'+act+'"]')?.focus();
 }
});
$('nav').innerHTML=categories.map(c=>'<button>'+c+'</button>').join('');$('nav').onclick=e=>{if(e.target.tagName==='BUTTON')room(e.target.textContent)};
$('#home').onclick=()=>room('Store');$('#bag').onclick=renderCart;$('#inspect').onclick=detail;$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#auto').onclick=()=>{if(tour){stopTour();return}if(reduced.matches)return;$('#auto').textContent='Ⅱ';$('#auto').setAttribute('aria-label','Pausar passeio automático');tour=setInterval(()=>{if(!document.hidden&&!mode){tourStep=true;step(1);tourStep=false}},3200)};
$('#info').onclick=()=>{show('info','Sobre o projeto');article.innerHTML='<div class="panelhead"><small>Virtual Store</small>'+closeButton+'</div><h2>Sobre o showroom</h2><p class="note">Arraste as jaquetas ou use as setas. Selecione a peça central para ver tamanhos, fotos e detalhes.</p><p class="note">Projeto conceitual não oficial — Desenvolvido pela <a href="https://mglgrowth.eu/" target="_blank" rel="noopener">MGL Growth</a>.</p><p class="note">A sacola é salva neste navegador. Preços e disponibilidade correspondem à consulta de 27/11/2026.</p>'};
window.addEventListener('keydown',e=>{if((mode&&mode!=='detail')||cat==='Store'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
window.addEventListener('resize',draw);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()});
function motionPref(){stopTour();$('#auto').disabled=reduced.matches;wake()}
reduced.addEventListener('change',motionPref);mount('Clothing');saveCart();motionPref();
if(!reduced.matches)$('#room').animate([{transform:'scale(.95) translateY(2%)',opacity:.2},{transform:'none',opacity:1}],{duration:820,easing:'cubic-bezier(.16,.7,.25,1)'});
