'use strict';
const PRODUCTS=[
{id:'parfum',category:'parfum',price:149,photo:'assets/pack-femme-2026.webp',ar:'باك العطور النسائية',fr:'Pack Femme · 4 parfums',arDescription:'4 عطور × 30ml: Kayali Vanilla، Prada Paradoxe، Givenchy L’Interdit، Jean Paul Gaultier La Belle. صورة الروائح للتوضيح.',frDescription:'4 parfums de 30 ml : Kayali Vanilla, Prada Paradoxe, Givenchy L’Interdit, Jean Paul Gaultier La Belle. Visuel des fragrances à titre illustratif.'},
{id:'parfum-homme',category:'parfum',price:149,soldOut:true,photo:'assets/pack-homme-2026.webp',ar:'باك العطور الرجالية',fr:'Pack Homme · 4 parfums',arDescription:'Dior Homme Intense، Lacoste Blanc، Stronger With You Intensely، Jean Paul Gaultier Le Male. صورة الروائح للتوضيح.',frDescription:'Dior Homme Intense, Lacoste Blanc, Stronger With You Intensely, Jean Paul Gaultier Le Male. Visuel des fragrances à titre illustratif.'},
{id:'pack-bijoux',category:'bijou',price:149,photo:'assets/pack-bijoux.webp',ar:'باك الإكسسوارات',fr:'Pack bijoux · Collier et bagues',arDescription:'قلادة بتعليقات مميزة و4 خواتم ذهبية في علبة هدية.',frDescription:'Collier à pendentifs et 4 bagues dorées dans un coffret cadeau.'},
{id:'necklace',category:'bijou',price:99,photo:'assets/collier.webp',ar:'قلادة هدية أنيقة',fr:'Collier cadeau',arDescription:'قلادة بتعليقات مميزة، مثالية لكل إطلالة.',frDescription:'Collier à pendentifs, pour une attention délicate.'},
{id:'rings',category:'bijou',price:99,photo:'assets/bagues.webp',ar:'مجموعة خواتم هدية',fr:'Coffret de bagues',arDescription:'مجموعة خواتم بتصاميم ذهبية ولامعة في علبة هدية.',frDescription:'Une sélection de bagues aux finitions dorées et brillantes.'},
{id:'bracelets',category:'bijou',price:149,photo:null,ar:'مجموعة أساور عصرية',fr:'Ensemble de bracelets',arDescription:'مجموعة أساور بتصاميم أنيقة. تواصلي معنا لمشاهدة الصور.',frDescription:'Ensemble de bracelets aux détails élégants. Contactez-nous pour les photos.'}
];
const $=s=>document.querySelector(s);
const t=(ar,fr)=>language==='ar'?ar:fr;
const money=n=>n+' DH';
const product=id=>PRODUCTS.find(p=>p.id===id);
function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
let language=get('zivaro-language','ar')==='fr'?'fr':'ar';
let stored=get('zivaro-cart-v2',{});
let cart={};for(const p of PRODUCTS){const n=Number(stored?.[p.id]);if(!p.soldOut&&Number.isInteger(n)&&n>0)cart[p.id]=Math.min(n,99)}
let filter='all',selected=null,detailQty=1,toastTimer;
const productDialog=$('#product-dialog'),cartDialog=$('#cart-dialog'),checkoutDialog=$('#checkout-dialog');
const total=()=>PRODUCTS.reduce((sum,p)=>sum+(cart[p.id]||0)*p.price,0);
const count=()=>Object.values(cart).reduce((sum,n)=>sum+n,0);
const category=p=>p.category==='parfum'?t('عطور','Parfums'):t('إكسسوارات','Bijoux');
const desc=p=>p[language+'Description'];
function photo(p){return p.photo?'<img class="product-photo" src="'+p.photo+'" alt="'+p[language]+'" loading="lazy">':'<div class="placeholder"><strong>ZIVARO</strong><span>'+t('الصورة غير متوفرة حالياً','Photo à venir')+'</span></div>'}
const soldOutText=()=>t('نفد المخزون','Rupture de stock');
const shippingText=()=>t('توصيل فابور','Livraison offerte');
function renderProducts(){
 const query=$('#search').value.trim().toLowerCase();
 const visible=PRODUCTS.filter(p=>(filter==='all'||p.category===filter||(filter==='femme'&&p.id==='parfum')||(filter==='homme'&&p.id==='parfum-homme'))&&(!query||[p.ar,p.fr,p.arDescription,p.frDescription].join(' ').toLowerCase().includes(query)));
 $('#products').innerHTML=visible.length?visible.map(p=>'<article class="product '+(p.category==='parfum'?'perfume-product':p.id==='pack-bijoux'?'accessory-pack':'')+(p.soldOut?' sold-out-product':'')+'"><button class="photo-button" data-detail="'+p.id+'" aria-label="'+p[language]+'"><span class="product-label">'+category(p)+'</span>'+photo(p)+(p.soldOut?'<span class="stock-badge">'+soldOutText()+'</span>':'')+'</button><div class="product-info"><h3><button data-detail="'+p.id+'">'+p[language]+'</button></h3><p class="product-description">'+desc(p)+'</p><div class="shipping-note">'+shippingText()+'</div><div class="product-bottom"><strong class="price">'+money(p.price)+'</strong></div><div class="product-actions">'+(p.soldOut?'<button class="add sold-out" disabled>'+soldOutText()+'</button>':'<button class="quick-order" data-quick-buy="'+p.id+'">'+t('اطلب الآن','Commander')+'</button><button class="add" data-add="'+p.id+'">'+t('أضف للسلة','Panier')+' +</button>')+'</div></div></article>').join(''):'<div class="empty-results">'+t('ما لقيناش منتجات بهذا البحث.','Aucun produit ne correspond à votre recherche.')+'</div>';
}
function setFilter(next){filter=['all','parfum','bijou','femme','homme'].includes(next)?next:'all';document.querySelectorAll('.filter').forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});renderProducts()}
function renderDetail(){
 const p=product(selected);if(!p)return;
 $('#product-detail').innerHTML='<div class="detail '+(p.category==='parfum'?'perfume-detail':'')+'"><div class="photo-button">'+photo(p)+'</div><div class="detail-content"><span class="overline">'+category(p)+'</span><h2>'+p[language]+'</h2><strong class="price">'+money(p.price)+'</strong><p>'+desc(p)+'</p><p>'+t('التوصيل مجاني • الدفع عند الاستلام','Livraison offerte • Paiement à la réception')+'</p>'+(p.soldOut?'<button class="primary full sold-out" disabled>'+soldOutText()+'</button>':'<div class="detail-quantity"><span>'+t('الكمية','Quantité')+'</span><div class="quantity"><button data-detail-qty="-1" aria-label="-">−</button><span>'+detailQty+'</span><button data-detail-qty="1" aria-label="+">+</button></div></div><button class="primary full" data-detail-add="'+p.id+'">'+t('أضيفي للسلة','Ajouter au panier')+'</button><button class="primary full" data-buy="'+p.id+'">'+t('اطلبي الآن','Commander maintenant')+'</button>')+'</div></div>';
}
function renderCart(){
 $('#cart-count').textContent=count();
 $('#cart-total').textContent=money(total());
 $('#checkout-total').textContent=money(total());
 $('#checkout-open').disabled=count()===0;
 $('#cart-items').innerHTML=count()?PRODUCTS.filter(p=>cart[p.id]).map(p=>'<article class="cart-row">'+photo(p)+'<div><h3>'+p[language]+'</h3><span class="price">'+money(p.price*cart[p.id])+'</span></div><div class="quantity"><button data-cart-id="'+p.id+'" data-delta="-1" aria-label="'+t('إنقاص الكمية','Diminuer la quantité')+'">−</button><span>'+cart[p.id]+'</span><button data-cart-id="'+p.id+'" data-delta="1" aria-label="'+t('زيادة الكمية','Augmenter la quantité')+'">+</button></div></article>').join(''):'<p class="empty-results">'+t('السلة فارغة.','Votre panier est vide.')+'</p>';
 save('zivaro-cart-v2',cart);
}
function add(id,n=1){if(!product(id)||product(id).soldOut)return;cart[id]=Math.min(99,(cart[id]||0)+n);renderCart();showToast(t('تمت الإضافة للسلة','Ajouté au panier'))}
function showToast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2000)}
function setLanguage(next){
 language=next;document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';save('zivaro-language',language);
 document.querySelectorAll('[data-ar][data-fr]').forEach(el=>el.textContent=el.dataset[language]);
 $('#lang').textContent=language==='ar'?'FR':'AR';
 $('#search').placeholder=t('البحث عن منتج','Rechercher un produit');
 $('#search').setAttribute('aria-label',$('#search').placeholder);
 $('#menu-btn').setAttribute('aria-label',t('القائمة','Menu'));
 $('#cart-open').setAttribute('aria-label',t('سلة المشتريات','Panier'));
 document.querySelectorAll('.close').forEach(b=>b.setAttribute('aria-label',t('إغلاق','Fermer')));
 renderProducts();renderCart();if(productDialog.open)renderDetail();
}
function openCart(){if(productDialog.open)productDialog.close();if(!cartDialog.open)cartDialog.showModal()}
function openCheckout(){if(!count())return;if(cartDialog.open)cartDialog.close();if(productDialog.open)productDialog.close();checkoutDialog.showModal()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.dataset.filter){if(b.tagName==='A')$('#search').value='';setFilter(b.dataset.filter);if(b.tagName==='A'){$('#nav').classList.remove('open');$('#menu-btn').setAttribute('aria-expanded','false');}}
 if(b.dataset.detail){selected=b.dataset.detail;detailQty=1;renderDetail();productDialog.showModal()}
 if(b.dataset.add){add(b.dataset.add);openCart()}
 if(b.dataset.quickBuy){const p=product(b.dataset.quickBuy);if(p&&!p.soldOut){add(p.id,1);openCheckout()}}
 if(b.dataset.detailQty){detailQty=Math.min(99,Math.max(1,detailQty+Number(b.dataset.detailQty)));renderDetail()}
 if(b.dataset.detailAdd){add(b.dataset.detailAdd,detailQty);openCart()}
 if(b.dataset.buy){add(b.dataset.buy,detailQty);openCheckout()}
 if(b.dataset.cartId){const id=b.dataset.cartId;if(!product(id)||product(id).soldOut)return;cart[id]=Math.min(99,(cart[id]||0)+Number(b.dataset.delta));if(cart[id]<=0)delete cart[id];renderCart()}
 if(b.dataset.close)document.getElementById(b.dataset.close).close();
});
$('#search').addEventListener('input',renderProducts);
$('#lang').addEventListener('click',()=>setLanguage(language==='ar'?'fr':'ar'));
$('#menu-btn').addEventListener('click',()=>{$('#menu-btn').setAttribute('aria-expanded',String($('#nav').classList.toggle('open')))});
$('#cart-open').addEventListener('click',openCart);
$('#checkout-open').addEventListener('click',openCheckout);
for(const dialog of [productDialog,cartDialog,checkoutDialog])dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
$('#checkout-form').addEventListener('submit',e=>{
 e.preventDefault();
 if(!count())return;
 const f=new FormData(e.currentTarget),phone=String(f.get('phone')).trim(),name=String(f.get('name')).trim(),city=String(f.get('city')).trim(),address=String(f.get('address')).trim();
 const phoneInput=e.currentTarget.elements.phone;
 if(!/^[+\d ()-]{8,25}$/.test(phone)||phone.replace(/\D/g,'').length<8){phoneInput.setCustomValidity(t('دخلي رقم الهاتف صحيح','Entrez un numéro de téléphone valide'));phoneInput.reportValidity();return}
 const items=PRODUCTS.filter(p=>cart[p.id]).map(p=>'- '+p[language]+' × '+cart[p.id]+' = '+money(cart[p.id]*p.price));
 const message=[t('السلام عليكم ZIVARO، بغيت نطلب:','Bonjour ZIVARO, je souhaite commander :'),...items,'',t('المجموع: ','Total : ')+money(total()),t('التوصيل مجاني • الدفع عند الاستلام','Livraison offerte • Paiement à la réception'),'',t('الاسم: ','Nom : ')+name,t('الهاتف: ','Téléphone : ')+phone,t('المدينة: ','Ville : ')+city,t('العنوان: ','Adresse : ')+address].join('\n');
 window.open('https://wa.me/212632733391?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
});
$('#checkout-form').elements.phone.addEventListener('input',e=>e.currentTarget.setCustomValidity(''));
setLanguage(language);
