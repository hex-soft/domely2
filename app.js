'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const main=$('#main'),modal=$('#overlay');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 truck:'M2 5h12v12H7m-4 0H2V9m12 0h4l4 5v3h-2m-6 0h2M1 12h7M2 9h7M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m13 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 phone:'M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
 heart:'M12 21S2 15 2 8.5A5.5 5.5 0 0 1 12 5.3a5.5 5.5 0 0 1 10 3.2C22 15 12 21 12 21Z',
 user:'M16.2 7a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0ZM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
 bag:'M4.5 7.5h15L21 20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20zm4 2V6a3.5 3.5 0 0 1 7 0v3.5',
 compare:'M4 20V9m5.3 11V4m5.4 16v-8M20 20V7',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',close:'M6 6l12 12M6 18 18 6',
 menu:'M3 5h18M3 12h18M3 19h18',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 eye:'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',check:'m4 12 5 5L20 6',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4v6m10 4v6',mail:'M2 5h20v14H2zM2 6l10 7L22 6',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
 box:'m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10m-4.5-17.5 9 5',
 card:'M2 5h20v14H2zM2 10h20m-16 5h3'
};
function icon(k,n=22){return `<svg class="ic ic-${k}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
const cats=['Кухонне приладдя','Господарські товари','Вироби з дерева','Товари для відпочинку','Товари для консервації','Великодні товари','Аксесуари'];
const slugs=['kitchen','household','wood','outdoor','preserves','easter','accessories'];
const urlCat=i=>i<0?'#/catalog':'#/catalog/'+slugs[i];
const detailUrl=p=>'#/product/'+p.i;
const src=(p,k=0)=>`assets/products/${p.i}-${k}.jpg`;
const money=v=>v.toLocaleString('uk-UA')+' ₴';
const count=n=>n+' '+(n%100>10&&n%100<15?'товарів':n%10===1?'товар':[2,3,4].includes(n%10)?'товари':'товарів');
const logo=`<a class="logo" href="#/" aria-label="Domely, головна"><img alt="" src="assets/mark.svg">Domely</a>`;
const phone=`<a class="inline" href="tel:+380966016170">${icon('phone',17)} +38 (096) 601 61 70</a>`;
const email=`<a class="inline" href="mailto:domely088@gmail.com">${icon('mail',18)} domely088@gmail.com</a>`;
const links=`<a href="#/about">Про нас</a><a href="#/delivery">Оплата і доставка</a><a href="#/contacts">Контакти</a>`;
const circle=(cmd,sym,label,extra='')=>`<button type="button" class="iconbtn" data-do="${cmd}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${icon(sym)}</button>`;
const browse=`<a class="btn" href="#/catalog">Перейти до каталогу</a>`;
const pick=i=>PRODUCTS[Number(i)];
const shortNames=['Кухня','Для дому','З дерева','Відпочинок','Консервація','Великдень','Аксесуари'];
const showcase=[15,6,43,48,18,24,13,33,61,25,36,37,19,1,32,20,46,23,59,12,60];
const sorted=[...showcase.map(pick),...PRODUCTS.filter(p=>!showcase.includes(p.i))].sort((a,b)=>Number(!a.qty)-Number(!b.qty));
function get(k,base){try{return JSON.parse(localStorage.getItem('domely.v1.'+k))??base}catch{return base}}
const state={cart:get('cart',{}),favorites:get('favorites',[]),compare:get('compare',[]),viewed:get('viewed',[]),drafts:get('drafts',[])};
const save=k=>{try{localStorage.setItem('domely.v1.'+k,JSON.stringify(state[k]))}catch{notify('Зміни доступні до закриття сторінки')}};
const lines=()=>Object.entries(state.cart).map(([id,n])=>[pick(id),n]).filter(([p,n])=>p&&n>0);
const units=()=>lines().reduce((a,[,n])=>a+n,0);
const total=()=>lines().reduce((a,[p,n])=>a+p.price*n,0);
let toastTimer;
function notify(text){
 const toast=$('#message');toast.textContent=text;toast.classList.add('visible');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),2600)
}
function sync(){
 for(const k of ['cart','compare','favorites']){
 const n=k==='cart'?units():state[k].length;
 $$('[data-count="'+k+'"]').forEach(el=>{el.textContent=n;el.hidden=!n&&k!=='cart'});
 if(k!=='cart')$$('[data-do="'+k+'"]').forEach(el=>{
 const on=state[k].includes(+el.dataset.id);el.setAttribute('aria-pressed',on);
 const label=k==='compare'?(on?'Прибрати з порівняння':'Порівняти'):(on?'Прибрати з обраного':'В обране');
 el.title=label;el.setAttribute('aria-label',label)
 })
 }}
function thumb(i){return `<span class="category-pic" style="background-position:${(i%4)*100/3}% ${i>3?100:0}%" aria-hidden="true"></span>`}
function header(){
 $('#header').innerHTML=`<div class="top"><div class="wrap">
 <a href="#/delivery" class="inline">${icon('truck',19)} Доставка по Україні</a>
 <nav>${links}</nav>${phone}</div></div>
 <div class="bar wrap">
 <button class="mobile-icon iconbtn" data-do="menu" aria-label="Меню">${icon('menu',25)}</button>
 ${logo}
 <button type="button" class="btn catalog-trigger" data-do="menu" aria-expanded="false" aria-controls="mega">${icon('grid',19)} Каталог ${icon('down',16)}</button>
 <form role="search" id="searchForm" autocomplete="off">
 <input placeholder="Пошук товарів" aria-label="Пошук товарів" name="q" type="search" maxlength="100">
 <button aria-label="Шукати">${icon('search',23)}</button><div id="suggest" hidden></div></form>
 <nav class="tools">${[['compare','compare','Порівняння'],['favorites','heart','Обране'],['profile','user','Мій кабінет'],['cart','bag','Кошик']].map(([k,s,l])=>`<${k==='cart'?'button data-do="cart"':'a href="#/'+k+'"'} class="tool tool-${k}" aria-label="${l}" title="${l}">${icon(s,26)}${k==='profile'?'':`<span data-count="${k}" hidden></span>`}</${k==='cart'?'button':'a'}>`).join('')}</nav>
 <div id="mega" hidden><div class="row"><a href="#/catalog"><strong>Усі товари</strong></a>${circle('menu','close','Закрити меню')}</div>
 ${cats.map((c,i)=>`<a class="menu-item" href="${urlCat(i)}">${thumb(i)}${c} ${icon('right',15)}</a>`).join('')}
 <nav class="mobile-links"><a href="#/compare">Порівняння</a><a href="#/profile">Мій кабінет</a>${links}</nav></div>
 </div>`;
 $('#footer').innerHTML=`<div class="wrap foot"><div>${logo}<p>Товари для дому та кухні</p></div>
 <div><b>Каталог</b>${cats.map((c,i)=>`<a href="${urlCat(i)}">${c}</a>`).join('')}</div>
 <div><b>Покупцям</b>${links}<a href="#/favorites">Обране</a><a href="#/compare">Порівняння</a><a href="#/profile">Мій кабінет</a><a href="https://www.domely.net/про-нас" target="_blank" rel="noopener">Політика конфіденційності</a></div>
 <div><b>Зв’язатися з нами</b>${phone}${email}<a href="https://www.domely.net/ru" target="_blank" rel="noopener">Русская версия на Domely.net</a></div></div>
 <div class="wrap legal"><span>© 2026 Domely</span><span>Демонстраційна версія · Замовлення не надсилаються</span></div>`
}
function dismiss(){
 $('#mega').hidden=true;$('#suggest').hidden=true;
 $('.catalog-trigger').setAttribute('aria-expanded','false')
}
function closeModal(){if(modal.open)modal.close();modal.innerHTML='';document.body.classList.remove('locked')}
function showModal(kind,label,html){
 dismiss();modal.className=kind;modal.setAttribute('aria-label',label);
 modal.innerHTML=`<div class="dialog-inner">${html}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;document.body.classList.add('locked');sync()
}
const btnClose=()=>circle('close','close','Закрити');
const fav=p=>circle('favorites','heart','В обране',`data-id="${p.i}"`);
const compare=p=>circle('compare','compare','Порівняти',`data-id="${p.i}"`);
const stock=p=>p.pre?'Передзамовлення':p.qty?'В наявності':'Немає в наявності';
function card(p){
 return `<article class="product">
 <div class="imagebox"><a href="${detailUrl(p)}"><img loading="lazy" src="${src(p)}" alt="${esc(p.name)}"></a>
 ${p.badge?`<span class="badge">${p.badge}</span>`:''}
 <div class="tools-small">${fav(p)}${compare(p)}</div>
 <button class="quick" data-do="quick" data-id="${p.i}">${icon('eye',18)} Швидкий перегляд</button></div>
 <div class="card-body"><span class="meta">Арт. ${esc(p.sku)}</span>
 <a class="product-name" href="${detailUrl(p)}">${esc(p.name)}</a>
 <div class="row"><div><strong class="price">${money(p.price)}</strong><span class="status ${!p.qty?'absent':p.pre?'pre':''}">${stock(p)}</span></div>
 <button data-do="add" data-id="${p.i}" class="buy" ${p.qty?'':'disabled'} aria-label="${p.pre?'Передзамовити':'У кошик'} — ${esc(p.name)}" title="${p.pre?'Передзамовити':'У кошик'}">${icon('bag',22)}</button></div></div>
 </article>`
}
const grid=(ps,extra='')=>`<div class="product-grid ${extra}">${ps.map(card).join('')}</div>`;
const bread=(...parts)=>`<nav class="crumb" aria-label="Шлях до сторінки"><a href="#/">Головна</a>${parts.map(a=>icon('right',13)+(Array.isArray(a)?`<a href="${a[1]}">${esc(a[0])}</a>`:`<span>${esc(a)}</span>`)).join('')}</nav>`;
const empty=(t,s,action=browse)=>`<div class="empty"><h2>${t}</h2><p>${s}</p>${action}</div>`;
const slides=[
 ['home','Усе для дому','та затишку','Практичні речі для кухні й побуту на щодень','Перейти до каталогу','#/catalog'],
 ['wood','Тепло дерева','на вашому столі','Менажниці, ложки та лопатки з дерева','Вироби з дерева',urlCat(2)],
 ['preserve','Смак літа','в кожній банці','Для тих, хто любить домашні заготовки','До консервації',urlCat(4)]
];
let slide=0,promo='Добірка';
function hero(){
 const [pic,line1,line2,sub,label,href]=slides[slide];
 return `<img class="scene" alt="" src="assets/${pic}.webp" fetchpriority="high">
 <div class="hero-copy" aria-live="polite"><h1>${line1}<br><em>${line2}</em></h1><p>${sub}</p><a class="btn light" href="${href}">${label}</a></div>
 <div class="dots">${slides.map((s,i)=>`<button aria-label="Банер ${i+1}" aria-pressed="${i===slide}" data-do="slide" data-id="${i}"></button>`).join('')}</div>
 <div class="arrows">${circle('prev','left','Попередній банер')+circle('next','right','Наступний банер')}</div>`
}
const sections=['Добірка','Хіти продажу','Новинки','Розпродаж'];
function featured(){
 const arr=promo==='Добірка'?sorted.slice(0,10):sorted.filter(p=>p.badge===({'Хіти продажу':'Хіт','Новинки':'Новинка','Розпродаж':'Розпродаж'})[promo]);
 return `<div class="section-heading"><h2>Вибір Domely</h2><div class="tabs">${sections.map((t,i)=>`<button data-do="promo" data-id="${i}" aria-pressed="${t===promo}">${t}</button>`).join('')}</div></div>${grid(arr)}`
}
function related(ps,title='Вам також може сподобатись'){
 return `<section class="section"><div class="section-heading"><h2>${title}</h2><a href="#/catalog" class="text-link">Усі товари</a></div>${grid(ps.slice(0,5),'also')}</section>`
}
function home(){
 return `<div class="wrap home">
 <section id="hero" class="hero" aria-label="Добірки товарів">${hero()}</section>
 <section class="section categories"><div class="section-heading"><h2>Категорії товарів</h2><a class="text-link" href="#/catalog">Усі товари</a></div>
 <div class="category-grid">${cats.map((c,i)=>`<a class="category cat${i}" href="${urlCat(i)}"><span class="cat-frame">${thumb(i)}</span><span>${c}</span></a>`).join('')}</div></section>
 <section class="section" id="featured">${featured()}</section>
 ${state.viewed.length?related(state.viewed.map(pick),'Ви переглядали'):''}
 <div class="service">${[[ 'truck','Доставка по Україні','Нова пошта та Укрпошта','delivery'],['card','Зручна оплата','Післяплата або переказ','delivery'],['phone','Допомога з вибором','Зв’язатися з магазином','contacts']].map(([ic,t,d,u])=>`<a href="#/${u}">${icon(ic,34)}<span><strong>${t}</strong>${d}</span></a>`).join('')}</div>
 </div>`
}
function clean(s){return s.toLowerCase().replace(/['’ʼ"«»]/g,'').replace(/[^а-яіїєґa-z0-9]+/giu,' ').trim()}
function matches(q){
 if(!clean(q))return [];
 const tokens=clean(q).split(/\s+/);
 return sorted.filter(p=>{const fields=clean([p.name,p.sub,p.sku,cats[p.c],p.badge,p.url.split('/').pop()].join(' '));return tokens.every(t=>fields.includes(t))})
}
const searchUrl=q=>'#/search?'+new URLSearchParams({q});
function suggest(){
 const q=$('#searchForm input').value.trim(),popup=$('#suggest');
 dismiss();if(!q)return;
 const found=matches(q);
 popup.innerHTML=found.length?found.slice(0,5).map(p=>`<a class="match" href="${detailUrl(p)}"><img alt="" src="${src(p)}"><span>${esc(p.name)}</span><b>${money(p.price)}</b></a>`).join('')+`<a class="match-all" href="${searchUrl(q)}">Усі результати (${found.length})</a>`:'<p>Нічого не знайдено. Перевірте назву або артикул.</p>';
 popup.hidden=false
}
let category=-1,query='',params=new URLSearchParams(),page='';
const filterUrl=obj=>{
 const next=new URLSearchParams(params);next.delete('limit');
 for(const [k,v] of Object.entries(obj))v?next.set(k,v):next.delete(k);
 return location.hash.split('?')[0]+(next.size?'?'+next:'')
};
function listing(){
 const base=page==='search'?matches(query):category<0?sorted:sorted.filter(p=>p.c===category);
 const min=Math.min(...base.map(p=>p.price)),max=Math.max(...base.map(p=>p.price));
 const subs=[...new Set(base.map(p=>p.sub).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'uk'));
 const val=k=>params.get(k)||'';
 const activeSubs=params.getAll('type');
 const filterCat=val('cat');
 const inStock=val('available'),sort=val('sort'),limit=Number(val('limit'))||20;
 const filtered=base.filter(p=>(!activeSubs.length||activeSubs.includes(p.sub))&&(!filterCat||p.c===slugs.indexOf(filterCat))&&(!inStock||p.qty&&!p.pre)&&p.price>=(+val('min')||min)&&p.price<=(val('max')?+val('max'):max));
 if(sort==='low')filtered.sort((a,b)=>a.price-b.price);
 if(sort==='high')filtered.sort((a,b)=>b.price-a.price);
 if(sort==='az')filtered.sort((a,b)=>a.name.localeCompare(b.name,'uk'));
 if(sort==='za')filtered.sort((a,b)=>b.name.localeCompare(a.name,'uk'));
 if(sort==='new')filtered.sort((a,b)=>(b.badge==='Новинка')-(a.badge==='Новинка'));
 const title=page==='search'?`Пошук «${query}»`:category<0?'Усі товари':cats[category];
 const reset=page==='search'?searchUrl(query):urlCat(category);
 const clear=`<a class="text-link" href="${reset}">Скинути фільтри</a>`;
 const small=base.length<=1;
 const sidebar=`<aside id="filters">
 <form id="filterForm"><div class="row"><h3>Фільтри</h3>${circle('hideFilters','close','Закрити фільтри')}</div>
 ${category===-1?`<fieldset><legend>Категорії</legend>${cats.map((c,i)=>!base.some(p=>p.c===i)?'':`<label><input type="radio" name="cat" value="${slugs[i]}" ${filterCat===slugs[i]?'checked':''}>${c}</label>`).join('')}</fieldset>`:subs.length?`<fieldset><legend>Підкатегорії</legend>${subs.map(s=>`<label><input type="checkbox" name="type" value="${esc(s)}" ${activeSubs.includes(s)?'checked':''}>${esc(s)}</label>`).join('')}</fieldset>`:''}
 <fieldset><legend>Ціна, ₴</legend><div class="range"><input type="number" aria-label="Від" name="min" min="0" placeholder="${min}" value="${esc(val('min'))}"> — <input type="number" aria-label="До" name="max" min="0" placeholder="${max}" value="${esc(val('max'))}"></div></fieldset>
 <label><input type="checkbox" name="available" value="1" ${inStock?'checked':''}>Тільки в наявності</label>
 <button class="btn" type="submit">Застосувати</button>${clear}</form>
 </aside>`;
 const select=`<div class="sorts"><button data-do="filters" class="outline btn">${icon('filter',18)} Фільтри${activeSubs.length||filterCat||inStock||val('min')||val('max')?' ✓':''}</button>
 <label><select id="sort" aria-label="Сортувати">${[['','Рекомендовані'],['low','Спочатку дешевші'],['high','Спочатку дорожчі'],['new','Спочатку новинки'],['az','За назвою А–Я'],['za','За назвою Я–А']].map(([v,t])=>`<option value="${v}" ${sort===v?'selected':''}>${t}</option>`).join('')}</select>${icon('down',16)}</label></div>`;
 return `<div class="wrap page">
 ${bread(...(category<0?[]:[['Каталог','#/catalog']]),title)}
 <div class="page-top"><div><h1>${esc(title)}</h1><span>${count(filtered.length)}</span></div>${small?'':select}</div>
 <div class="category-links"><a class="${category<0&&!query?'chosen':''}" href="#/catalog">${icon('grid',19)}Усі товари</a>${cats.map((c,i)=>`<a href="${urlCat(i)}" aria-label="${c}" class="${category===i?'chosen':''}">${thumb(i)}${shortNames[i]}</a>`).join('')}</div>
 ${!base.length?empty('Нічого не знайдено','Спробуйте іншу назву або артикул.'):small?product(base[0],false,true):
 `<div class="catalog-layout">${sidebar}<div class="results">
 ${filtered.length?grid(filtered.slice(0,limit))+(filtered.length>limit?`<a class="btn outline more" href="${filterUrl({limit:limit+20})}">Показати ще (${Math.min(filtered.length-limit,20)})</a>`:''):empty('За цими фільтрами товарів немає','Змініть ціну або оберіть іншу підкатегорію.',clear)}
 </div></div>`}
 ${base.length<=4?related(sorted.filter(p=>!base.includes(p))):''}
 </div>`
}
function adjust(p,n,place){
 return `<div class="step" data-place="${place}" data-id="${p.i}">
 <button type="button" data-do="decrease" aria-label="Зменшити кількість" ${n<=1?'disabled':''}>${icon('minus',16)}</button>
 <input type="number" aria-label="Кількість" inputmode="numeric" min="1" max="${p.qty}" value="${n}">
 <button type="button" data-do="increase" aria-label="Збільшити кількість" ${n>=p.qty?'disabled':''}>${icon('plus',16)}</button></div>`
}
function product(p,quick=false,inline=false){
 return `<article data-product="${p.i}" class="details ${quick?'compact':''}">
 <div class="gallery">
 <button class="current-photo" data-do="zoom" aria-label="Збільшити фото"><img src="${src(p)}" alt="${esc(p.name)}">${icon('zoom',24)}</button>
 ${p.photos>1?`<div class="film">${Array.from({length:p.photos},(_,k)=>`<button data-do="photo" aria-label="Фото ${k+1}" aria-pressed="${k===0}" data-k="${k}"><img src="${src(p,k)}" alt=""></button>`).join('')}</div>`:''}
 </div>
 <div class="description"><div class="row"><span class="meta">Артикул ${esc(p.sku)}</span><div>${fav(p)}${compare(p)}</div></div>
 <${quick||inline?'h2':'h1'}>${esc(p.name)}</${quick||inline?'h2':'h1'}>
 <p class="status ${!p.qty?'absent':p.pre?'pre':''}">${stock(p)}${p.pre?' · Виготовлення 7–14 днів':''}</p>
 <strong class="price">${money(p.price)}</strong>
 <div class="order-controls">${p.qty?adjust(p,1,'single')+`<button data-do="add" data-id="${p.i}" class="btn">${icon('bag',20)} ${p.pre?'Передзамовити':'Додати в кошик'}</button>`:`<a class="btn outline" href="#/contacts">Уточнити наявність</a>`}</div>
 ${p.info?`<p>${esc(p.info)}</p>`:''}
 ${quick||inline?`<a class="text-link" href="${detailUrl(p)}">Сторінка товару</a>`:
 `<div class="spec"><div>Категорія <a href="${urlCat(p.c)}">${cats[p.c]}</a></div>
 ${p.sub?`<div>Група <span>${esc(p.sub)}</span></div>`:''}</div>
 <details><summary>Доставка й оплата</summary><p>Нова пошта та Укрпошта. Доставка за тарифами перевізника. Зазвичай 1–3 робочі дні після відправлення.</p><a href="#/delivery" class="text-link">Умови оплати</a></details>
 <a class="src-link" href="${esc(p.url)}" target="_blank" rel="noopener">Переглянути на Domely.net</a>`}</div>
 </article>`
}
function productPage(p){
 state.viewed=[p.i,...state.viewed.filter(x=>x!==p.i)].slice(0,5);save('viewed');
 const similar=sorted.filter(x=>x.i!==p.i).sort((a,b)=>Number(b.c===p.c)-Number(a.c===p.c));
 return `<div class="wrap page">${bread(['Каталог','#/catalog'],[cats[p.c],urlCat(p.c)],p.name)}${product(p)}${related(similar)}</div>`
}
function collection(key){
 const isFav=key==='favorites',title=isFav?'Обране':'Порівняння';
 const ps=state[key].map(pick);
 const table=()=>`<div class="comparison"><table><thead><tr><th>Товар</th>${ps.map(p=>`<th>${circle('compare','close','Прибрати з порівняння',`data-id="${p.i}"`)}<a href="${detailUrl(p)}"><img alt="" src="${src(p)}">${esc(p.name)}</a></th>`).join('')}</tr></thead>
 <tbody>${[['Ціна',p=>money(p.price)],['Категорія',p=>cats[p.c]],['Група',p=>p.sub||'—'],['Артикул',p=>p.sku],['Наявність',p=>stock(p)],['',p=>`<button class="btn" ${p.qty?'':'disabled'} data-do="add" data-id="${p.i}">${p.pre?'Передзамовити':'У кошик'}</button>`]].map(([key,fn])=>`<tr><th>${key}</th>${ps.map(p=>`<td>${fn(p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 return `<div class="wrap page">${bread(title)}<div class="page-top"><h1>${title}</h1></div>${!ps.length?empty(isFav?'Список обраного порожній':'Немає товарів для порівняння',isFav?'Натисніть на сердечко біля товару, щоб зберегти його.':'Натисніть на значок зі стовпчиками біля товару.'):isFav?grid(ps):table()}${related(sorted.filter(p=>!ps.includes(p)))}</div>`
}
function cart(){
 const all=lines();
 showModal('drawer','Кошик',`<div class="row dialog-title"><h2>Кошик</h2>${btnClose()}</div>
 ${!all.length?empty('Ваш кошик порожній','Оберіть товари в каталозі, щоб додати їх сюди.'):`<div class="cart-items">${all.map(([p,n])=>`<div class="cart-item">
 <a href="${detailUrl(p)}"><img src="${src(p)}" alt=""></a><div><a href="${detailUrl(p)}">${esc(p.name)}</a>
 <small>${money(p.price)} за шт.${p.pre?' · Передзамовлення':''}</small>
 <div class="row">${adjust(p,n,'cart')}<b>${money(p.price*n)}</b></div></div>${circle('remove','trash','Прибрати з кошика',`data-id="${p.i}"`)}</div>`).join('')}</div>
 <div class="cart-bottom"><div class="row"><b>Разом · ${count(units())}</b><strong>${money(total())}</strong></div><p>Доставка за тарифами перевізника</p><a class="btn" href="#/checkout">Оформити замовлення</a>
 <button class="text-link" data-do="close">Продовжити покупки</button></div>`}`)
}
function updateCart(id,n){
 if(n<=0)delete state.cart[id];else state.cart[id]=Math.min(n,pick(id).qty);
 save('cart');sync();
 if(page==='checkout')refreshReview();
}
function changeQty(el,n){
 const i=+el.dataset.id,p=pick(i);
 n=Math.min(p.qty,Math.max(1,Math.floor(n)||1));
 if(el.dataset.place==='cart'){
 const scroll=$('.cart-items').scrollTop;updateCart(i,n);cart();$('.cart-items').scrollTop=scroll
 }else el.outerHTML=adjust(p,n,'single')
}
function summary(){
 return `<div class="row"><h2>Ваше замовлення</h2><button type="button" class="text-link" data-do="cart">Змінити</button></div>
 ${lines().map(([p,n])=>`<div class="review-line"><img src="${src(p)}" alt=""><span>${esc(p.name)}<small>${n} шт.${p.pre?' · Передзамовлення':''}</small></span><b>${money(p.price*n)}</b></div>`).join('')}
 <div class="row"><b>Разом</b><strong>${money(total())}</strong></div><p>Доставка за тарифами перевізника</p>`
}
function refreshReview(){if($('#review'))$('#review').innerHTML=summary();if($('#checkoutForm button[type=submit]'))$('#checkoutForm button[type=submit]').disabled=!units()}
function checkout(){
 return `<div class="wrap page">${bread('Оформлення замовлення')}<h1>Оформлення замовлення</h1>
 ${!units()?empty('Кошик порожній','Спочатку додайте товари.'):`<p class="note">Демо для перегляду. Використовуйте вигадані дані. Оплати й надсилання в магазин немає.</p>
 <div class="checkout-layout"><form id="checkoutForm" class="form" autocomplete="off">
 <h2>Контактні дані</h2><div class="pair"><label>Ім’я<input name="first" required maxlength="60" placeholder="Ім’я"></label><label>Прізвище<input required name="last" maxlength="60" placeholder="Прізвище"></label></div>
 <label>Телефон<input name="phone" required type="tel" pattern="[+]?[0-9 ()\\-]{9,22}" placeholder="+380 __ ___ __ __"></label>
 <h2>Доставка</h2><div class="choice"><label><input type="radio" name="carrier" value="Нова пошта" checked>Нова пошта</label><label><input type="radio" name="carrier" value="Укрпошта">Укрпошта</label></div>
 <div class="pair"><label>Місто або село<input required name="city" maxlength="100"></label><label>Відділення або адреса<input required name="office" maxlength="140"></label></div>
 <h2>Оплата</h2><div class="choice"><label><input type="radio" name="pay" value="При отриманні" checked>При отриманні</label><label><input type="radio" name="pay" value="За рахунком">За рахунком</label></div>
 <label>Коментар до замовлення<textarea rows="3" name="comment" maxlength="400"></textarea></label>
 <button type="submit" class="btn">Перевірити замовлення</button>
 </form><aside id="review">${summary()}</aside></div>`}</div>`
}
function review(form){
 const data=new FormData(form),v=k=>esc(data.get(k));
 if(!units()){cart();return}
 showModal('review-modal','Перевірка замовлення',`<div class="row dialog-title"><h2>Перевірка замовлення</h2>${btnClose()}</div>
 <p>${v('first')} ${v('last')} · ${v('phone')}</p><p>${v('carrier')}, ${v('city')}, ${v('office')}</p>
 <p>Оплата — ${v('pay')}</p><p>${v('comment')}</p>
 <div class="row"><b>${count(units())}</b><strong>${money(total())}</strong></div>
 <p class="note">Це демонстрація. Зберігаються лише перелік товарів та кількість у цьому браузері. Магазин не отримає замовлення.</p>
 <button data-do="draft" class="btn">Зберегти як чернетку</button><button data-do="close" class="text-link">Редагувати</button>`)
}
function profile(){
 return `<div class="wrap page">${bread('Мій кабінет')}<h1>Мій кабінет</h1>
 <div class="info-layout"><section><h2>Чернетки замовлень</h2><p>Чернетки доступні лише в цьому браузері. Вони не передаються до магазину.</p>
 ${state.drafts.length?state.drafts.map((d,i)=>`<details ${i===0?'open':''}><summary>${d.date} · ${money(d.sum)}</summary>
 ${d.items.map(([id,n])=>`<a class="review-line" href="${detailUrl(pick(id))}"><img src="${src(pick(id))}" alt=""><span>${esc(pick(id).name)}</span><b>${n} шт.</b></a>`).join('')}
 <button class="text-link" data-do="forget" data-id="${i}">Видалити чернетку</button></details>`).join(''):`<p>Збережених чернеток ще немає.</p>${browse}`}</section>
 <aside><h2>Мої списки</h2><a href="#/favorites">Обране (${state.favorites.length})</a><a href="#/compare">Порівняння (${state.compare.length})</a><a href="https://www.domely.net/my-orders" rel="noopener" target="_blank">Вхід та замовлення на Domely.net</a><a href="https://www.domely.net/my-wishlist" rel="noopener" target="_blank">Мої бажання на Domely.net</a></aside></div>${state.viewed.length?related(state.viewed.map(pick),'Ви переглядали'):''}</div>`
}
function info(){
 const t={about:'Про нас',delivery:'Оплата і доставка',contacts:'Контакти'}[page];
 const content=page==='about'?`<img src="assets/wood.webp" class="about-img" alt="Дерев’яна менажниця на столі">
 <h2>Домелі — товари для дому</h2><p>У Domely можна зібрати все для домашньої вечері, від тертки для овочів до дерев’яної менажниці для закусок. Окремо ми зібрали речі для прибирання, зберігання одягу, пікніків і консервації.</p>
 <details><summary>Як знайти товар?</summary><p>Введіть назву чи артикул у пошуку або перейдіть у категорію та виберіть ціну й підкатегорію.</p></details>
 <details><summary>Як оформити замовлення?</summary><p>У демонстраційній версії можна перевірити замовлення та зберегти чернетку. Реальні замовлення приймає <a class="text-link" href="https://www.domely.net/shop" target="_blank" rel="noopener">магазин Domely.net</a>.</p></details>
 <details><summary>Як уточнити характеристики?</summary><p>Зверніться до магазину й назвіть артикул із картки товару.</p></details>`:page==='delivery'?`
 <h2>Доставка по Україні</h2><p>Магазин відправляє посилки Новою поштою й Укрпоштою. Якщо потрібен інший перевізник, домовтеся про це з менеджером.</p>
 <h2>Терміни та вартість</h2><p>Доставка зазвичай займає 1–3 робочі дні з дати відправлення. Вартість залежить від тарифів перевізника й оплачується покупцем.</p>
 <h2>Способи оплати</h2><p>Післяплата у відділенні або кур’єру. Для підприємців та юридичних осіб доступна оплата за рахунком. Можливість оплати карткою уточнюйте в магазині.</p>
 <a class="text-link" href="https://www.domely.net/про-нас" target="_blank" rel="noopener">Актуальні умови на Domely.net</a>`:
 `<h2>Написати нам</h2><form id="contactForm" class="form">
 <div class="pair"><label>Ім’я<input name="name" required maxlength="80"></label><label>Прізвище<input name="surname" maxlength="80"></label></div>
 <div class="pair"><label>Електронна пошта<input name="email" type="email" required maxlength="100"></label><label>Телефон<input name="phone" type="tel" maxlength="24"></label></div>
 <label>Адреса для відповіді (за потреби)<input name="address" maxlength="140"></label>
 <label>Повідомлення<textarea name="message" required rows="4" maxlength="1200"></textarea></label>
 <button class="btn">Переглянути повідомлення</button><small>Це демонстрація. Повідомлення не надсилається.</small></form>`;
 return `<div class="wrap page">${bread(t)}<h1>${t}</h1><div class="info-layout"><section>${content}</section><aside><h2>Зв’язок із Domely</h2>${phone}${email}<a href="https://www.domely.net/контакти" target="_blank" rel="noopener" class="text-link">Форма на Domely.net</a></aside></div></div>`
}
function render(keep=false){
 const last=page,oldY=scrollY;
 const [path,q]=location.hash.slice(1).split('?');
 const [,p='',id='']=path.split('/');
 page=p;params=new URLSearchParams(q);category=slugs.indexOf(id);
 query=p==='search'?(params.get('q')||'').slice(0,100):'';
 $('#searchForm input').value=query;
 closeModal();dismiss();
 let content;
 if(!p){if(last)slide=0;content=home()}
 else if(['catalog','search'].includes(p))content=listing();
 else if(p==='product'&&/^\d+$/.test(id)&&pick(id))content=productPage(pick(id));
 else if(['favorites','compare'].includes(p))content=collection(p);
 else if(p==='checkout')content=checkout();
 else if(p==='profile')content=profile();
 else if(['about','contacts','delivery'].includes(p))content=info();
 else content=empty('Сторінку не знайдено','Скористайтеся каталогом, щоб знайти потрібний товар.');
 main.innerHTML=content;sync();
 const active=$('.category-links .chosen');
 if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-active.parentElement.clientWidth/2+active.clientWidth/2;
 document.title=p?($('h1',main)?.innerText||'Магазин')+' · Domely':'Domely — товари для дому та кухні';
 if(keep||last===page&&params.has('limit'))window.scrollTo(0,oldY);
 else window.scrollTo(0,0)
}
function go(hash){
 if(location.hash===hash)render();else location.hash=hash
}
function applyFilter(){
 const form=$('#filterForm');
 if(!form.reportValidity())return;
 const qs=new URLSearchParams();
 if(query)qs.set('q',query);
 if($('#sort').value)qs.set('sort',$('#sort').value);
 for(const [k,v] of new FormData(form))if(v)qs.append(k,v);
 const h=location.hash.split('?')[0]+(qs.size?'?'+qs:'');
 document.body.classList.remove('locked');
 go(h)
}
function switchSlide(i){
 slide=(i+slides.length)%slides.length;
 $('#hero').innerHTML=hero()
}
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a'),b=ev.target.closest('[data-do]');
 if(!ev.target.closest('#searchForm,#mega,[data-do="menu"]'))dismiss();
 if(a){
  if(a.classList.contains('skip')){ev.preventDefault();main.focus();return}
  const href=a.getAttribute('href');
  if(href?.startsWith('#/')){
   dismiss();closeModal();
   if(location.hash===href){ev.preventDefault();if(page!=='checkout')render();else scrollTo(0,0)}
  }
  return
 }
 if(ev.target===modal){closeModal();return}
 if(!b)return;
 const action=b.dataset.do,i=Number(b.dataset.id),p=pick(i),article=b.closest('[data-product]');
 switch(action){
 case 'close': closeModal();break;
 case 'menu':{
  const open=$('#mega').hidden;dismiss();
  $('#mega').hidden=!open;$('.catalog-trigger').setAttribute('aria-expanded',open);break
 }
 case 'prev':case 'next':case 'slide':
  switchSlide(action==='slide'?i:slide+(action==='next'?1:-1));break;
 case 'promo':
  promo=sections[i];$('#featured').innerHTML=featured();sync();break;
 case 'filters':$('#filters').classList.add('open');document.body.classList.add('locked');break;
 case 'hideFilters':$('#filters').classList.remove('open');document.body.classList.remove('locked');break;
 case 'quick':
  showModal('preview','Швидкий перегляд',btnClose()+product(p,true));break;
 case 'photo':{
  const mainPhoto=$('.current-photo img',article);mainPhoto.src=src(pick(article.dataset.product),b.dataset.k);
  $$('.film button',article).forEach(e=>e.setAttribute('aria-pressed',e===b));break
 }
 case 'zoom':{
  const img=$('img',b);
  if(modal.open){b.classList.toggle('enlarged');break}
  showModal('zoom-modal','Збільшене фото',btnClose()+`<img alt="${esc(img.alt)}" src="${img.src}">`);break
 }
 case 'compare':case 'favorites':{
  const arr=state[action],ix=arr.indexOf(i);
  if(ix===-1)arr.unshift(i);else arr.splice(ix,1);
  save(action);
  if(!modal.open&&[action,'profile'].includes(page))render(true);else sync();
  notify(ix===-1?(action==='favorites'?'Додано в обране':'Додано до порівняння'):'Вилучено зі списку');
  break
 }
 case 'add':{
  if(!p.qty)break;
  const n=+(article&&$('.step input',article)?.value)||1;
  const next=(state.cart[i]||0)+Math.max(1,Math.floor(n));
  updateCart(i,next);cart();
  if(next>p.qty)$('.dialog-title').insertAdjacentHTML('afterend',`<p class="note">Доступно лише ${p.qty} шт. цього товару. Кількість скориговано.</p>`);
  break
 }
 case 'increase':case 'decrease':{
  const el=b.closest('.step');changeQty(el,+$('input',el).value+(action==='increase'?1:-1));break
 }
 case 'remove':updateCart(i,0);cart();break;
 case 'cart':cart();break;
 case 'draft':{
  state.drafts.unshift({date:new Date().toLocaleDateString('uk-UA'),sum:total(),items:lines().map(([p,n])=>[p.i,n])});
  state.drafts=state.drafts.slice(0,20);save('drafts');go('#/profile');notify('Чернетку збережено в цьому браузері');break
 }
 case 'forget': state.drafts.splice(i,1);save('drafts');render(true);break
 }
});
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(el.id==='sort')go(filterUrl({sort:el.value}));
 if(el.matches('.step input')){
  const step=el.parentElement, id=+step.dataset.id;
  el.value=Math.min(pick(id).qty,Math.max(1,Math.floor(+el.value)||1));
  $('[data-do=increase]',step).disabled=+el.value>=pick(id).qty;
  $('[data-do=decrease]',step).disabled=+el.value<=1;
  if(step.dataset.place==='cart'){
   updateCart(id,+el.value);
   $('.cart-item .row b',step.closest('.cart-item')).textContent=money(pick(id).price*+el.value);
   $('.cart-bottom b').textContent='Разом · '+count(units());
   $('.cart-bottom strong').textContent=money(total());
  }
 }
 if(el.matches('#filterForm input[type=radio],#filterForm input[type=checkbox]')&&!$('#filters').classList.contains('open'))applyFilter()
});
document.addEventListener('submit',ev=>{
 ev.preventDefault();const form=ev.target;
 switch(form.id){
  case 'searchForm':{
   const q=form.elements.q.value.trim();dismiss();go(q?searchUrl(q):'#/catalog');break
  }
  case 'filterForm':applyFilter();break;
  case 'checkoutForm':review(form);break;
  case 'contactForm':{
   const d=new FormData(form);
   showModal('review-modal','Повідомлення',`<div class="row dialog-title"><h2>Ваше повідомлення</h2>${btnClose()}</div>
   <p>${esc(d.get('name'))} ${esc(d.get('surname'))}</p><p>${esc(d.get('email'))} ${esc(d.get('phone'))}</p><p>${esc(d.get('address'))}</p>
   <p>${esc(d.get('message'))}</p><p class="note">Демонстрація. Повідомлення не надіслано.</p><button class="btn" data-do="close">Повернутися до форми</button>`);break
  }
 }
});
$('#overlay').addEventListener('cancel',()=>closeModal());
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){dismiss();$('#filters')?.classList.remove('open');document.body.classList.remove('locked')}
});
let startX=0;
main.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
main.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-startX;
 if(e.target.closest('#hero')&&Math.abs(dx)>55)switchSlide(slide+(dx>0?-1:1))
},{passive:true});
header();
$('#searchForm input').addEventListener('input',suggest);
$('#searchForm input').addEventListener('focus',suggest);
window.addEventListener('hashchange',()=>render());
render();

