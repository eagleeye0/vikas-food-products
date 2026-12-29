'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
// Retry a dropped image request once on unreliable mobile connections.
function retryPhoto(img){
 if(!(img instanceof HTMLImageElement) || img.dataset.retried) return;
 img.dataset.retried='1';
 setTimeout(()=>{
  if(img.isConnected && !img.naturalWidth){
   const retry=new URL(img.src);
   retry.searchParams.set('retry','1');
   img.src=retry.href;
  }
 },500);
}
document.addEventListener('error',event=>retryPhoto(event.target),true);
all('img').filter(img=>img.complete&&!img.naturalWidth).forEach(retryPhoto);
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const byId = new Map(products.map(p => [p.id, p]));
const packName = p => p.name + ' · ' + p.piecesPerPack + ' per ' + p.pack.toLowerCase();
const commas = new Intl.NumberFormat('en-IN');
const menu = $('.menu'), nav = $('#nav'), categories = $('#categories');
const form = $('#form'), fields = form.elements;
const bag = new Set();
let opener, activeProduct;
function closeMenu() {
 nav.classList.remove('open');
 menu.setAttribute('aria-expanded', 'false');
 menu.querySelector('use').setAttribute('href','#burger');
 categories.setAttribute('aria-expanded','false');
 $('#dropdown').hidden = true;
}
menu.onclick = () => {
 if (nav.classList.contains('open')) return closeMenu();
 nav.classList.add('open');
 menu.setAttribute('aria-expanded', 'true');
 menu.querySelector('use').setAttribute('href','#close');
};
categories.onclick = () => {
 const show = $('#dropdown').hidden;
 $('#dropdown').hidden = !show;
 categories.setAttribute('aria-expanded',String(show));
};
document.addEventListener('keydown',e=>{
 if(e.key === 'Escape' && !document.querySelector('dialog[open]')){
  if(!$('#dropdown').hidden) categories.focus();
  else if(nav.classList.contains('open')) menu.focus();
  closeMenu();
 }
});
document.addEventListener('focusin', e => {
 if(!e.target.closest('nav,.menu')) closeMenu();
});
window.matchMedia('(max-width:1000px)').addEventListener('change',closeMenu);
function activeNav(){
 const id=location.hash || '#home';
 all('nav>a,.drop>a').forEach(a=>{
  if(a.hash===id) a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
window.addEventListener('hashchange',activeNav);
activeNav();

// The carousel stays still until the visitor chooses a different highlight.
const slides = [
 {ids:['laal-jubaani-pouch','aam-katli-packet-20','choco-beans-pouch'],title:['Little treats.','Big smiles.'],copy:$('.pitch p').textContent},
 {ids:['classic-candy-box'],title:['Classic','Candy'],copy:'Our mixed-fruit candy rolls come in a display box of 80, with 60 boxes in every carton.'},
 {ids:['laal-imli-jar','laal-jubaani-pouch','kala-khatta-pouch'],title:['Tangy','churan.'],copy:'From Laal Imli to Kala Khatta, choose churan sticks in counter jars and pouches for your market.'}
];
const dots=all('.dots button');
let slide=0;
function showSlide(index){
 slide=(index+slides.length)%slides.length;
 const current=slides[slide];
 $('.hero').dataset.slide=slide;
 $('h1').innerHTML='<span>'+current.title[0]+'<svg class="rays" aria-hidden="true"><use href="#rays"/></svg></span><br>'+current.title[1];
 $('.pitch p').textContent=current.copy;
 $('#shots').innerHTML=current.ids.map((id,i)=>{
  const p=byId.get(id);
  return '<button class="pack p'+(current.ids.length===1?3:i+1)+'" data-product="'+p.id+'" aria-label="View '+p.name+'"><img width="'+p.cw+'" height="'+p.ch+'" src="'+p.cut+'" alt="'+p.name+'"></button>';
 }).join('');
 dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slide)));
 $('#slide-info').textContent=current.title.join(' ')+' '+current.copy;
}
$('.prev').onclick=()=>showSlide(slide-1);
$('.next').onclick=()=>showSlide(slide+1);
dots.forEach((b,i)=>b.onclick=()=>showSlide(i));
let touch;
$('.showcase').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
$('.showcase').addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6) showSlide(slide+(dx<0?1:-1));
 touch=null;
},{passive:true});

const groups = {
 'All':[], 'Candy':['Candy rolls'], 'Churan':['Churan','Churan sticks'], 'Bubble gum':['Bubble gum'],
 'Tablets':['Tablets','Fizzy tablets'], 'Chocolate':['Chocolate beans'], 'Mango & biscuits':['Aam papad','Cream biscuits']
};
const names=Object.keys(groups);
const colors=['#ffd2d4','#b8e9d4','#cde6ff','#ffdda3','#ffed98','#e1d5ff','#ffcdb3','#cbedbc'];
const first=['classic-candy-box','laal-imli-jar','choco-beans-pouch','tennis-ball-jar','nimbu-hazam-pouch','kala-khatta-pouch','aam-katli-packet-20','panchrangaa-jar'];
const catalogue=[...first.map(id=>byId.get(id)),...products.filter(p=>!first.includes(p.id))];
const query = new URLSearchParams(location.search);
let group=names.includes(query.get('category'))?query.get('category'):'All';
let expanded=query.get('range')==='full';
const search=$('#search');
search.value=query.get('q')||'';
$('#chips').innerHTML=names.map(n=>'<button data-group="'+n+'">'+n+'</button>').join('');
$('#dropdown').innerHTML=names.map(n=>'<a href="#products" data-group="'+n+'">'+(n==='All'?'All products':n)+'</a>').join('');
function param(key,value){
 const url=new URL(location.href);
 if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
 // File previews in some browsers restrict changes to the query string.
 try{history.replaceState(null,'',url.href)}catch{}
}
function matches(p,q){
 const alias=p.id==='classic-candy-box'?'cigar rolls cigar candy':p.category==='Aam papad'?'mango fruit leather':'';
 const words=[p.name,p.pack,p.category,p.flavour,...p.flavours,p.piecesPerPack,alias].join(' ').toLowerCase();
 return q.split(/\s+/).every(w=>words.includes(w))&&(group==='All'||groups[group].includes(p.category));
}
function render(){
 const q=search.value.trim().toLowerCase();
 const result=catalogue.filter(p=>matches(p,q));
 const visible=expanded?result:result.slice(0,8);
 all('#chips button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
 $('#listing').innerHTML=visible.map((p,i)=>
  '<button class="item" data-product="'+p.id+'">'+
  '<span class="tile" style="--tile:'+colors[i%8]+'"><img loading="lazy" src="'+p.cut+'" width="'+p.cw+'" height="'+p.ch+'" alt=""></span>'+
  '<span class="item-title"><b>'+p.name+'</b>'+icon('ne')+'</span><span class="spec">'+p.piecesPerPack+' per '+p.pack.toLowerCase()+' · '+p.packsPerCarton+' per carton</span></button>'
 ).join('')||'<div class="empty"><h3>No matching packs</h3><p>Try a flavour or a different category.</p><button data-group="All">Clear filters</button></div>';
 $('#matches').textContent='Showing '+visible.length+' of '+result.length+' packs';
 $('#more').hidden=result.length<=8;
 $('#more').innerHTML=expanded?'Show fewer products':('View all '+result.length+' products '+icon('down'));
}
function chooseGroup(key){
 group=key;expanded=false;search.value='';
 param('category',key==='All'?null:key);param('q',null);param('range',null);
 render();
}
search.addEventListener('input',()=>{expanded=false;param('range',null);param('q',search.value.trim());render()});
$('#more').onclick=()=>{
 expanded=!expanded;param('range',expanded?'full':null);render();
 if(expanded){all('.item')[8].focus({preventScroll:true});all('.item')[8].scrollIntoView({block:'nearest'})}
 else $('#products').scrollIntoView();
};
render();

function openDialog(id){
 const before=$('dialog[open]');
 if(!before)opener=document.activeElement;
 else if(before.id!==id)before.close();
 const dialog=$('#'+id);
 if(!dialog.open) dialog.showModal();
 dialog.scrollTop=0;
}
all('dialog').forEach(d=>{
 d.addEventListener('click',e=>{
  if(e.target===d){
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }
 });
 d.addEventListener('close',()=>{
  if(!$('dialog[open]')&&opener?.isConnected)opener.focus({preventScroll:true});
  if(d.id==='product')param('pack',null);
 });
 d.querySelector('[data-close]').onclick=()=>d.close();
});
function detail(id){
 const p=byId.get(id);
 if(!p)return;
 activeProduct=p;param('pack',id);
 const variants=products.filter(x=>x.name===p.name);
 const variant=variants.length>1?'<label>Pack format<select id="variant" name="variant">'+variants.map(v=>'<option value="'+v.id+'" '+(v.id===id?'selected':'')+'>'+v.pack+' · '+v.piecesPerPack+' pieces</option>').join('')+'</select></label>':'';
 const count=p.bonus?p.units+' + '+p.bonus+' free':p.units;
 $('#detail').innerHTML='<div class="photo"><img src="'+p.image+'" alt="'+p.alt+'" width="860" height="860"></div>'+
 '<div class="info"><h2 id="product-name">'+p.name+'</h2><p>'+p.category+' · '+p.flavours.join(', ')+'</p>'+variant+
 '<dl><div><dt>Pieces per '+p.pack.toLowerCase()+'</dt><dd>'+count+'</dd></div><div><dt>'+({Box:'Boxes',Jar:'Jars',Pouch:'Pouches',Packet:'Packets'}[p.pack])+' per carton</dt><dd>'+p.packsPerCarton+'</dd></div><div><dt>Pieces per carton</dt><dd>'+commas.format(p.piecesPerCarton)+'</dd></div></dl>'+
 '<p class="small">Mixed cartons available. Ask us for current rates, samples and shelf life.</p>'+
 '<button class="btn red" data-add>Enquire about this pack '+icon('ne')+'</button>'+
 '<button class="link" data-save>'+(bag.has(id)?'Remove from enquiry':'Add & browse more')+(bag.has(id)?icon('close'):icon('plus'))+'</button></div>';
 const picker=$('#variant');
 if(picker)picker.onchange=()=>{detail(picker.value);$('#variant').focus({preventScroll:true})};
 openDialog('product');
}
function syncBag(){
 $('#selected').innerHTML=[...bag].map(id=>'<button type="button" aria-label="Remove '+packName(byId.get(id))+'" data-remove="'+id+'">'+packName(byId.get(id))+icon('close')+'</button>').join('');
 $('#pick').innerHTML='<option value="">'+(bag.size?'Add another pack…':'Choose one or more packs…')+'</option>'+
 [...products].sort((a,b)=>a.name.localeCompare(b.name)).filter(p=>!bag.has(p.id)).map(p=>'<option value="'+p.id+'">'+packName(p)+'</option>').join('');
 $('#pick').disabled=bag.size===products.length;
 $('.top-cta').innerHTML=(bag.size?'Enquire ('+bag.size+')':'Enquire Now')+icon('ne');
 $('#basket').hidden=!bag.size;
 $('.chat').hidden=!!bag.size;
 $('#basket').innerHTML=icon('box')+' Enquiry ('+bag.size+')';
 $('#basket-status').textContent=bag.size+' packs selected for enquiry';
 $('.fallback').hidden=true;
}
$('#pick').onchange=e=>{if(e.target.value){bag.add(e.target.value);syncBag()}};
function market(){
 const local=fields.market.value==='India';
 $('#terms').textContent=local?'Minimum 50 cartons. Mixed cartons welcome. Dispatch within 2–3 days.':'We’ll confirm minimum quantities and dispatch times for your destination.';
 $('#region-label').textContent=local?'State':'Country';
 $('#city-label').textContent=local?'City':'City or port';
 fields.city.placeholder=local?'e.g. Pune…':'Delivery city or port…';
 fields.region.placeholder=local?'e.g. Maharashtra…':'Destination country…';
 fields.region.autocomplete=local?'address-level1':'country-name';
 $('.fallback').hidden=true;
}
let current='India';
const locations={India:['','',''],Global:['','','']};
function switchMarket(m){
 if(current!==m){
  locations[current]=[fields.city.value,fields.region.value,fields.volume.value];
  current=m;
  [fields.city.value,fields.region.value,fields.volume.value]=locations[m];
 }
 fields.market.value=m;
 fields.city.setCustomValidity('');fields.region.setCustomValidity('');
 market();
}
all('input[name=market]').forEach(el=>el.addEventListener('change',()=>switchMarket(el.value)));
function enquiry(m){
 switchMarket(m||current);syncBag();openDialog('enquiry');
}
function draft(){
 const data=new FormData(form);
 const value=key=>String(data.get(key)||'').trim();
 const dest=value('city')+', '+value('region');
 return ['Hello Vikas G, please send '+(current==='India'?'a wholesale':'an export')+' quote for '+value('business')+'.',
 'Destination: '+dest+(current==='India'?', India':''),
 bag.size?'Packs: '+[...bag].map(id=>packName(byId.get(id))).join(' / '):'Please share the full product catalogue.',
 value('volume')?'Estimated cartons: '+value('volume'):'',
 value('notes')].filter(Boolean).join('\n');
}
form.addEventListener('input',e=>{e.target.setCustomValidity?.('');$('.fallback').hidden=true});
function emailDraft(){
 return 'mailto:vikasfood@gmail.com?subject='+encodeURIComponent('Vikas G | '+current+' trade enquiry')+'&body='+encodeURIComponent(draft());
}
form.onsubmit=e=>{
 e.preventDefault();
 for(const key of ['business','city','region']){
  const field=fields[key];
  field.setCustomValidity(field.value.trim()?'':'Enter '+field.parentElement.firstChild.textContent.toLowerCase()+'.');
  if(!field.reportValidity())return;
 }
 if(e.submitter?.value==='email'){
  location.href=emailDraft();
 }else window.open('https://wa.me/919871254242?text='+encodeURIComponent(draft()),'_blank','noopener,noreferrer');
 $('#copy').textContent='Copy enquiry';
 $('.fallback').hidden=false;
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(draft());$('#copy').textContent='Copied'}
 catch{let box=$('.fallback textarea');if(!box){box=document.createElement('textarea');box.readOnly=true;box.setAttribute('aria-label','Enquiry text to copy');$('.fallback').append(box)}box.value=draft();box.select()}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('a,button');
 if(!e.target.closest('.menu,.drop')||b?.tagName==='A')closeMenu();
 if(!b)return;
 const d=b.dataset;
 if(d.group){chooseGroup(d.group);if(b.closest('.empty'))$('#search').focus()}
 else if(b.getAttribute('href')==='#products')chooseGroup('All');
 if(d.product)detail(d.product);
 if('catalogue' in d)openDialog('catalogue');
 if('quote' in d)enquiry(d.quote);
 if('remove' in d){bag.delete(d.remove);syncBag();$('#pick').focus()}
 if('add' in d){bag.add(activeProduct.id);enquiry()}
 if('save' in d){
  const id=activeProduct.id;
  if(bag.has(id))bag.delete(id);else bag.add(id);
  syncBag();$('#product').close();
 }
});
if(query.has('pack'))detail(query.get('pack'));
