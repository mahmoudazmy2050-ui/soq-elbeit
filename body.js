/* ---------- state ---------- */
const S = {
  tab:'home', screen:'home', productId:'p1', cat:'all', q:'',
  cart:{}, addrs:[{label:'البيت', text:'12 شارع سعد زغلول، سموحة، الإسكندرية', note:'الدور الثالث'}],
  addrSel:0, pay:'cash', slot:'asap', promo:null, order:null, orders:[], loadingHome:true,
};
try{ const saved = JSON.parse(localStorage.getItem('soq-cart')||'null'); if(saved) S.cart = saved; }catch(e){}
function saveCart(){ try{ localStorage.setItem('soq-cart', JSON.stringify(S.cart)); }catch(e){} }

const byId = id => PRODUCTS.find(p=>p.id===id) || PRODUCTS[0];
const theme = p => THEMES[p.theme] || THEMES.green;
const cartCount = ()=> Object.values(S.cart).reduce((a,b)=>a+b,0);
const pl = (n,one,two,many)=> (n===1||n>=11) ? one : (n===2 ? two : many);
/* المثنى مش بياخد رقم قبله: "كوبونين" مش "2 كوبونين" */
const cnt = (n,one,two,many)=> n===2 ? two : n+' '+pl(n,one,two,many);
const cartSum = ()=> Object.entries(S.cart).reduce((a,[id,q])=>a+byId(id).price*q,0);
const deliveryFee = ()=> (cartSum()>=300 || cartSum()===0) ? 0 : 15;
const discount = ()=> S.promo ? Math.round(cartSum()*S.promo.pct/100) : 0;
const orderTotal = ()=> Math.max(0, cartSum()+deliveryFee()-discount());
const CATNAME = id => (CATS.find(c=>c.id===id)||{}).name || '';
const DESC = {
  snacks:'مقرمش ومحمّص طازة، عبوة مقفولة ومحفوظة صح.',
  dairy:'من الثلاجة على طول، تاريخ إنتاج جديد ومسلّم بارد.',
  grocery:'من بقالة البيت الأساسية، وزن ومقاس مظبوطين.',
  drinks:'مثلج أو على درجة حرارة الغرفة، عبوة سليمة.',
  bakery:'مخبوز النهاردة من الفرن، طازة ومقرمش.',
  produce:'من سوق الخضار كل يوم الصبح، مغسول ومتفحص.',
  cleaning:'منظف فعّال ومعتمد، عبوة مقفولة.',
};
const CATIC = {
  snacks:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12l-1 16H7z"/><path d="M6 4c0 3 12 3 12 0"/><path d="M9 10h6"/></svg>`,
  dairy:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l1 4v13H8V7z"/><path d="M8 11h8"/></svg>`,
  grocery:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-1 12H5z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>`,
  drinks:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8h8l-1 13H9z"/><path d="M10 8V4h4v4"/><path d="M9 13h6"/></svg>`,
  bakery:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c0-6 3.5-9 8-9s8 3 8 9z"/><path d="M9 13c1 1 1.5 2 1.5 3M14 12c.8 1 1.2 2 1.2 3"/></svg>`,
  produce:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="7"/><path d="M12 7c0-2 2-3 4-3 0 2-2 3-4 3z"/></svg>`,
  cleaning:`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9h8l1 11H7z"/><path d="M10 9V5h4v4"/><path d="M12 13v4"/></svg>`,
};
const OFFERS = [
  {id:'o1', pid:'p1', title:'سناكس الأسبوع', line:'خصم 20٪ على كل السناكس', pct:20, theme:'green'},
  {id:'o2', pid:'p3', title:'باكدج الفطار', line:'لبن + جبنة + عيش', pct:15, theme:'navy'},
  {id:'o3', pid:'p15', title:'خضار طازة', line:'2 كيلو بسعر 1', pct:30, theme:'amber'},
];

/* ---------- shell ---------- */
function mount(){
  app().innerHTML = `
    <div class="view" id="view"></div>
    <nav class="tabbar" id="tabbar">
      <div class="tabbar__pill" id="tabpill"></div>
      <button class="tab" data-tab="home">${IC.home}<span>الرئيسية</span></button>
      <button class="tab" data-tab="cats">${IC.box}<span>الأقسام</span></button>
      <button class="tab" data-tab="cart">${IC.bag}<span>السلة</span><i class="tabbadge" id="tabBadge">0</i></button>
      <button class="tab" data-tab="account">${IC.user}<span>حسابي</span></button>
    </nav>
    <div id="fx"></div>
    <div class="toast" id="toast"></div>`;
  $('#tabbar').addEventListener('click', e=>{
    const b = e.target.closest('[data-tab]'); if(!b) return;
    go(b.dataset.tab);
  });
}
const TAB_SCREENS = ['home','cats','cart','account'];
function tabActive(){
  const show = TAB_SCREENS.includes(S.screen) || S.screen==='product' || S.screen==='orders';
  $('#tabbar').style.display = show ? 'flex' : 'none';
  let t = S.screen;
  if(S.screen==='product') t = TAB_SCREENS.includes(S.prevScreen) ? S.prevScreen : 'home';
  else if(S.screen==='checkout'||S.screen==='confirm'||S.screen==='track') t = 'cart';
  else if(S.screen==='orders') t = 'account';
  const tabs = $$('#tabbar .tab');
  tabs.forEach(b=>b.classList.toggle('on', b.dataset.tab===t));
  const badge = $('#tabBadge');
  if(badge){ const n = cartCount(); badge.textContent = n; badge.style.display = n? 'grid':'none'; }
  const on = tabs.find(b=>b.dataset.tab===t);
  const pill = $('#tabpill');
  if(!on){ pill.style.opacity = 0; return; }
  const bar = $('#tabbar').getBoundingClientRect(), r = on.getBoundingClientRect();
  const idx = tabs.indexOf(on);
  let w = r.width, left = r.left-bar.left;
  if(!w || !bar.width){ const bw = $('#tabbar').clientWidth||390; const inner = Math.max(0,bw-16); w = inner/tabs.length; left = 8 + idx*w; }
  pill.style.opacity = 1;
  pill.style.width = w+'px';
  pill.style.left = left+'px';
  pill.style.right = 'auto';
}
function go(tab){
  if(S.screen===tab) return;
  S.screen = tab; S.tab = tab;
  render({enter:true});
  requestAnimationFrame(tabActive);
}
function render(opt={}){
  const v = $('#view');
  const map = {home:homeScreen, cats:catsScreen, cart:cartScreen, account:accountScreen,
               product:()=>productScreen(S.productId), checkout:checkoutScreen, confirm:confirmScreen,
               track:trackScreen, orders:ordersScreen};
  v.innerHTML = (map[S.screen]||homeScreen)();
  if(opt.enter && v.firstElementChild){
    const sc = v.firstElementChild; sc.classList.add('enter');
    sc.addEventListener('animationend', ()=>{ sc.classList.remove('enter'); sc.style.animation='none'; }, {once:true});
  }
  v.scrollTop = 0;
  tabActive();
  if(S.screen==='product') animateRelated();
  if(S.screen==='home') staggerHome();
}

/* ---------- home ---------- */
function homeScreen(){
  const p = byId('p1'), t = theme(p);
  const catCards = CATS.filter(c=>c.id!=='all').map(c=>`
    <button class="catcard" data-cat-go="${c.id}">
      <span class="catcard__ic" style="background:${THEMES[['green','navy','amber','clay','teal','olive','wine','plum'][CATS.indexOf(c)%8]].soft};color:${THEMES[['green','navy','amber','clay','teal','olive','wine','plum'][CATS.indexOf(c)%8]].bg2}">${CATIC[c.id]||IC.box}</span>
      <span>${c.name}</span>
    </button>`).join('');
  const offers = OFFERS.map(o=>{
    const op = byId(o.pid), ot = theme(op);
    return `<button class="offer" data-open="${op.id}" style="--bg1:${ot.bg1};--bg2:${ot.bg2}">
      <div class="offer__word">${op.latin}</div>
      <div class="offer__art">${art(op)}</div>
      <div class="offer__body">
        <div class="offer__tag">خصم ${o.pct}%</div>
        <div class="offer__t">${o.title}</div>
        <div class="offer__l">${o.line}</div>
      </div>
    </button>`;
  }).join('');
  const best = ['p1','p3','p11','p15'].map(pid=>pcard(byId(pid))).join('');
  const fresh = ['p15','p16','p17','p20'].map(pid=>pcard(byId(pid))).join('');
  return `<div class="screen">
    <div class="hero" style="--bg1:${t.bg1};--bg2:${t.bg2}">
      <div class="hero__bg"></div>
      <div class="statusbar"><span>9:41</span><span class="sb-r">
        <span class="sb-bars"><i></i><i></i><i></i><i></i></span>
        <svg width="15" height="12" viewBox="0 0 20 16" fill="currentColor"><path d="M10 14.5 0.5 4.2A13.6 13.6 0 0 1 19.5 4.2z"/></svg>
        <span class="sb-batt"></span></span></div>
      <div class="hero__head">
        <div>
          <div class="hero__store">التوصيل لـ</div>
          <div class="hero__name">سموحة · الإسكندرية</div>
        </div>
        <div class="hero__tools">
          <button class="pill-btn" data-tab-go="cart">السلة ${IC.chev}</button>
          <button class="pill-btn pill-btn--icon" data-sheet="notifs" aria-label="إشعارات">${IC.bell}<i class="dot"></i></button>
        </div>
      </div>
      <div class="hero__stage" data-open="${p.id}" id="heroCard">
        <div class="hero__word">${p.latin}</div>
        <div class="bits">${bits(p.theme)}</div>
        <div class="hero__art" id="heroArt">${art(p)}</div>
        <div class="hero__title">${p.name}<br><span style="font-size:17px;opacity:.85">${p.sub}</span></div>
        <div class="hero__price"><bdi>${money(p.price)} <small>ج.م</small></bdi></div>
      </div>
    </div>
    <div class="quick">
      <div class="dashcard">${IC.truck}<span class="dc-txt"><bdi>التوصيل في 30 دقيقة</bdi><bdi>مجاني فوق 300 ج.م</bdi></span></div>
      <div class="actions">
        <button class="btn btn--dark" data-tab-go="cats">${IC.box} الأقسام</button>
        <button class="btn btn--light" id="btnOffers">${IC.gift} العروض</button>
      </div>
    </div>
    <div class="shead"><h3>الأقسام</h3><button data-tab-go="cats">شوف الكل</button></div>
    <div class="catrow">${catCards}</div>
    <div class="shead"><h3>عروض النهاردة</h3></div>
    <div class="offerrow">${offers}</div>
    <div class="shead"><h3>الأكثر مبيعاً</h3><button data-tab-go="cats">شوف الكل</button></div>
    <div class="grid">${best}</div>
    <div class="shead"><h3>وصل حديثاً</h3></div>
    <div class="grid">${fresh}</div>
  </div>`;
}
function pcard(p){
  const t = theme(p);
  return `<button class="pcard" data-open="${p.id}">
    <div class="pcard__art" style="--th1:${t.soft}">${art(p)}${p.stock<=20?`<span class="low">آخر ${p.stock}</span>`:''}</div>
    <h4>${p.name}</h4><p><bdi>${p.sub}</bdi> <span class="mid">·</span> <bdi>${CATNAME(p.cat)}</bdi></p>
    <div class="pcard__foot"><span class="pcard__price">${money(p.price)} <span style="font-size:10px;opacity:.5">ج.م</span></span>
    <span class="pcard__add">${IC.plus}</span></div>
  </button>`;
}
function staggerHome(){
  const items = $$('.catcard,.offer,.pcard,.actcard');
  items.forEach((n,i)=>{ n.style.animation='none'; n.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
    {duration:420, delay:Math.min(i*35,420), easing:'cubic-bezier(.22,1.12,.36,1)', fill:'both'}); });
}

/* ---------- categories / search ---------- */
function catsScreen(){
  const q = S.q.trim();
  const list = PRODUCTS.filter(p=>{
    const okCat = S.cat==='all' || p.cat===S.cat;
    const okQ = !q || p.name.includes(q) || p.latin.toLowerCase().includes(q.toLowerCase()) || CATNAME(p.cat).includes(q);
    return okCat && okQ;
  });
  return `<div class="screen">
    <div class="ph"><h2>الأقسام</h2><button class="pill-btn" style="background:#fff;color:#0D1210" data-sheet="notifs">${IC.bell} إشعارات</button></div>
    <div class="search">${IC.search}<input id="q" placeholder="دوّر على منتج أو قسم…" value="${q}"></div>
    <div class="cats">${CATS.map(c=>`<button class="cat ${S.cat===c.id?'on':''}" data-cat="${c.id}">${c.name}</button>`).join('')}</div>
    <div class="grid">${list.map(pcard).join('') || `<div class="empty" style="grid-column:1/-1">مفيش منتج بالاسم ده</div>`}</div>
    <div class="small-note" style="padding:14px 18px">${list.length} منتج متاح</div>
  </div>`;
}

/* ---------- product ---------- */
function productScreen(id){
  const p = byId(id), t = theme(p);
  const q = S.cart[p.id]||0;
  const rel = PRODUCTS.filter(x=>x.cat===p.cat && x.id!==p.id).slice(0,6);
  return `<div class="screen pscreen" style="--bg1:${t.bg1};--bg2:${t.bg2}">
    <div class="grain"></div>
    <div class="statusbar"><span>9:41</span><span class="sb-r">
      <span class="sb-bars"><i></i><i></i><i></i><i></i></span>
      <svg width="15" height="12" viewBox="0 0 20 16" fill="currentColor"><path d="M10 14.5 0.5 4.2A13.6 13.6 0 0 1 19.5 4.2z"/></svg>
      <span class="sb-batt"></span></span></div>
    <div class="pnav">
      <button class="circbtn" id="backBtn" aria-label="رجوع">${IC.back}</button>
      <button class="circbtn" id="favBtn" aria-label="حفظ">${IC.heart}</button>
    </div>
    <div class="pstage">
      <div class="pword">${p.latin}</div>
      <div class="part" id="prodArt">${art(p)}</div>
      <div class="ptitle">${p.name}<br><span style="font-size:19px;opacity:.85">${p.sub}</span></div>
      <div class="chips">
        <div class="chip"><small>السعر (ج.م)</small><b>${money(p.price)}</b></div>
        <div class="chip"><small>${q?'في السلة':'متاح'}</small><b>${q||p.stock}</b></div>
      </div>
    </div>
    <div class="pdesc">${DESC[p.cat]||''}</div>
    <div class="pinfo">
      <span>${IC.truck} توصيل 30 دقيقة</span><span>${IC.check} ${p.stock} متاح</span>
    </div>
    <div class="shead" style="color:#fff"><h3 style="color:#fff">بيتضاف معاه</h3></div>
    <div class="relrow">${rel.map(x=>{const xt=theme(x); return `<button class="relcard" data-open="${x.id}">
      <div style="background:${xt.soft};border-radius:16px;height:86px;display:grid;place-items:center;overflow:hidden">${art(x)}</div>
      <div style="font-size:11.5px;font-weight:800;margin-top:6px">${x.name}</div>
      <div style="font-size:11px;opacity:.7;font-weight:700">${money(x.price)} ج.م</div></button>`;}).join('')}</div>
    <div class="pcta">
      <div class="qty">
        <button data-qty="-1" aria-label="أقل">${IC.minus}</button>
        <span id="qtyVal">${q||1}</span>
        <button data-qty="1" aria-label="أكتر">${IC.plus}</button>
      </div>
      <button class="btn btn--light" id="addCart">أضف للسلة <span class="mid">·</span> <bdi><span id="addTotal">${money(p.price*(q||1))}</span> ج.م</bdi></button>
    </div>
  </div>`;
}
function animateRelated(){
  $$('.relcard').forEach((n,i)=>{ n.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
    {duration:380,delay:120+i*45,easing:'cubic-bezier(.22,1.12,.36,1)',fill:'both'}); });
}

/* ---------- cart ---------- */
function cartScreen(){
  const ids = Object.keys(S.cart).filter(id=>S.cart[id]>0);
  if(!ids.length) return `<div class="screen">
    <div class="ph"><h2>السلة</h2></div>
    <div class="emptycart">
      <div class="emptycart__ic">${IC.bag}</div>
      <h3>السلة فاضية</h3>
      <p>اختار من منتجات سوق البيت وابدأ طلبك.</p>
      <button class="btn btn--dark" data-tab-go="cats" style="width:200px;margin:16px auto 0">اختار منتجات</button>
    </div></div>`;
  const rows = ids.map(id=>{
    const p = byId(id), t = theme(p), q = S.cart[id];
    return `<div class="crow" data-id="${id}">
      <div class="crow__art" style="--th1:${t.soft}">${art(p)}</div>
      <div class="crow__body">
        <div class="crow__n">${p.name}</div>
        <div class="crow__s"><bdi>${p.sub}</bdi> <span class="mid">·</span> <bdi>${money(p.price)} ج.م</bdi></div>
        <div class="crow__foot">
          <div class="stepper" style="background:#F1F1EE;color:#0D1210">
            <button data-cq="-1" style="background:#E3E4DF">${IC.minus}</button>
            <span>${q}</span>
            <button class="plus" data-cq="1" style="background:#0D1210;color:#fff">${IC.plus}</button>
          </div>
          <div class="crow__p">${money(p.price*q)} ج.م</div>
        </div>
      </div>
      <button class="crow__x" data-del="1" aria-label="حذف">${IC.trash}</button>
    </div>`;
  }).join('');
  return `<div class="screen">
    <div class="ph"><h2>السلة</h2><span style="font-size:12px;font-weight:700;color:var(--ink-3)">${cnt(cartCount(),'منتج','منتجين','منتجات')}</span></div>
    <div class="clist">${rows}</div>
    <div class="promo">
      <input id="promoIn" placeholder="كود خصم (جرّب: بيت10)">
      <button id="promoBtn">تطبيق</button>
    </div>
    <div class="pricecard" style="--bg1:${THEMES.green.bg1};--bg2:${THEMES.green.bg2};margin:14px 16px 0">
      <div class="sumrow"><span>المنتجات</span><b>${money(cartSum())} ج.م</b></div>
      <div class="sumrow"><span>التوصيل</span><b>${deliveryFee()?money(deliveryFee())+' ج.م':'مجاني'}</b></div>
      ${discount()?`<div class="sumrow" style="color:#FFD9A0"><span>خصم ${S.promo.code}</span><b>- ${money(discount())} ج.م</b></div>`:''}
      <div class="perf-line"></div>
      <div class="sumrow" style="font-size:20px;font-weight:900"><span>الإجمالي</span><b>${discount()?`<span class="was">${money(cartSum()+deliveryFee())} ج.م</span> ${money(orderTotal())} ج.م`:money(orderTotal())+' ج.م'}</b></div>
      <button class="btn btn--light" id="toCheckout" style="margin-top:12px">كمّل الطلب ${IC.chev}</button>
    </div>
  </div>`;
}

/* ---------- checkout ---------- */
function checkoutScreen(){
  const a = S.addrs[S.addrSel];
  const pays = [
    {id:'cash', name:'كاش عند الاستلام', sub:'ادفع للسواق', ic:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/></svg>'},
    {id:'instapay', name:'InstaPay', sub:'تحويل فوري', ic:'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>'},
    {id:'vodafone', name:'فودافون كاش', sub:'محفظة الموبايل', ic:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 5.5h3"/><path d="M12 18.5h.01"/></svg>'},
  ];
  return `<div class="screen" style="padding-bottom:120px">
    <div class="pnav" style="padding:8px 18px 0;position:relative;z-index:5">
      <button class="circbtn" id="backBtn2" style="background:#fff;color:#0D1210;box-shadow:var(--shadow-card)">${IC.back}</button>
      <div style="font-weight:900;font-size:17px">إتمام الطلب</div>
      <span style="width:42px"></span>
    </div>
    <div class="shead"><h3>عنوان التوصيل</h3><button data-sheet="addr">تغيير</button></div>
    <div class="addrcard">
      <span class="addrcard__ic">${IC.pin}</span>
      <div><div class="addrcard__l">${a.label}</div><div class="addrcard__t">${a.text}</div>
      <div class="addrcard__n">${a.note}</div></div>
    </div>
    <div class="shead"><h3>وقت التوصيل</h3></div>
    <div class="slots">
      ${[['asap','<bdi>في أقرب وقت</bdi> <span class="mid">·</span> <bdi>30 دقيقة</bdi>'],['1h','خلال ساعة'],['evening','النهاردة 6–8 م']].map(([k,l])=>
        `<button class="slotbtn ${S.slot===k?'on':''}" data-slot="${k}">${l}</button>`).join('')}
    </div>
    <div class="shead"><h3>طريقة الدفع</h3></div>
    <div class="pays">${pays.map(p=>`<button class="paycard ${S.pay===p.id?'on':''}" data-pay="${p.id}">
      <span class="paycard__ic">${p.ic}</span>
      <span class="paycard__b"><b>${p.name}</b><small>${p.sub}</small></span>
      <span class="paycard__radio"></span></button>`).join('')}</div>
    <div class="shead"><h3>ملخص الطلب</h3><button data-tab-go="cart">تعديل</button></div>
    <div class="pricecard" style="--bg1:${THEMES.green.bg1};--bg2:${THEMES.green.bg2};margin:0 16px">
      <div class="sumrow"><span>${cnt(cartCount(),'منتج','منتجين','منتجات')}</span><b>${money(cartSum())} ج.م</b></div>
      <div class="sumrow"><span>التوصيل</span><b>${deliveryFee()?money(deliveryFee())+' ج.م':'مجاني'}</b></div>
      ${discount()?`<div class="sumrow" style="color:#FFD9A0"><span>خصم</span><b>- ${money(discount())} ج.م</b></div>`:''}
      <div class="perf-line"></div>
      <div class="sumrow" style="font-size:22px;font-weight:900"><span>الإجمالي</span><b>${money(orderTotal())} ج.م</b></div>
    </div>
    <div class="checkoutbar"><button class="btn btn--dark" id="placeOrder">أكد الطلب <span class="mid">·</span> <bdi>${money(orderTotal())} ج.م</bdi></button></div>
  </div>`;
}

/* ---------- confirm ---------- */
function confirmScreen(){
  const o = S.order;
  return `<div class="screen confirmscreen">
    <div class="statusbar" style="color:#fff"><span>9:41</span><span class="sb-r">
      <span class="sb-bars"><i></i><i></i><i></i><i></i></span><span class="sb-batt"></span></span></div>
    <div class="confirmscreen__in">
      <div class="bigcheck">${IC.check}</div>
      <h2>تم استلام طلبك</h2>
      <p>طلبك رقم <b><bdi dir="ltr">${o.id}</bdi></b> اتأكد، والسواق هيوصل في <b>30 دقيقة</b>.</p>
      <div class="confirmcard">
        <div class="sumrow"><span>الإجمالي</span><b>${money(o.total)} ج.م</b></div>
        <div class="sumrow"><span>الدفع</span><b>${o.payName}</b></div>
        <div class="sumrow"><span>العنوان</span><b style="font-size:11.5px;text-align:left;max-width:60%">${o.addr}</b></div>
      </div>
      <button class="btn btn--light" id="toTrack" style="width:100%;margin-top:16px">تتبع الطلب ${IC.chev}</button>
      <button class="btn btn--ghost" id="toHome" style="width:100%;margin-top:10px">رجوع للرئيسية</button>
    </div>
  </div>`;
}

/* ---------- tracking ---------- */
function trackScreen(){
  const o = S.order || S.orders[0];
  const steps = [['اتعمل الطلب','9:41 م'],['الفرع بيجهز','9:46 م'],['مع السواق','10:02 م'],['اتسلّم','—']];
  const idx = o.step||2;
  const items = o.items.map(([id,q])=>{ const p=byId(id), t=theme(p);
    return `<div class="orderline"><span class="orderline__art" style="--th1:${t.soft}">${art(p)}</span>
      <span class="orderline__n">${p.name}</span><span class="orderline__q">×${q}</span>
      <span class="orderline__p">${money(p.price*q)}</span></div>`; }).join('');
  return `<div class="screen" style="padding-bottom:120px">
    <div class="pnav" style="padding:8px 18px 0;position:relative;z-index:5">
      <button class="circbtn" id="backBtn3" style="background:#fff;color:#0D1210;box-shadow:var(--shadow-card)">${IC.back}</button>
      <div style="font-weight:900;font-size:17px">تتبع الطلب <bdi dir="ltr">${o.id}</bdi></div><span style="width:42px"></span>
    </div>
    <div class="trackcard">
      <div class="trackcard__eta">${IC.truck} يوصل في <b>12 دقيقة</b></div>
      <div class="trackcard__bar"><i style="width:${(idx+1)/4*100}%"></i></div>
      <div class="timeline" style="margin:16px 0 0">
        ${steps.map((s,k)=>`<div class="tl ${k<idx?'done':''} ${k===idx?'now':''}">
          <span class="tl__dot"></span><div><div class="tl__t">${s[0]}</div><div class="tl__d">${s[1]}</div></div></div>`).join('')}
      </div>
    </div>
    <div class="drivercard">
      <span class="avatar" style="background:#1E5C3E;width:44px;height:44px;font-size:15px">م</span>
      <div style="flex:1"><div style="font-weight:800;font-size:13.5px">مصطفى عبد الرحمن</div>
      <div style="font-size:11.5px;color:var(--ink-3);font-weight:700"><bdi>سواق سوق البيت</bdi> <span class="mid">·</span> <bdi>عربية 1234</bdi></div></div>
      <button class="callbtn">اتصل</button>
    </div>
    <div class="shead"><h3>الطلب</h3></div>
    <div style="background:#fff;border-radius:20px;margin:0 16px;padding:12px 14px;box-shadow:var(--shadow-card)">${items}
      <div style="display:flex;justify-content:space-between;margin-top:10px;font-weight:900">الإجمالي<b>${money(o.total)} ج.م</b></div>
    </div>
  </div>`;
}

/* ---------- my orders ---------- */
const ST = {new:['جديد','st-new'], prep:['بيتجهز','st-prep'], way:['في الطريق','st-way'], done:['اتسلّم','st-done']};
function ordersScreen(){
  const list = S.orders.slice();
  return `<div class="screen">
    <div class="pnav" style="padding:8px 18px 0"><button class="circbtn" id="backBtn4" style="background:#fff;color:#0D1210;box-shadow:var(--shadow-card)">${IC.back}</button>
      <div style="font-weight:900;font-size:17px">طلباتي</div><span style="width:42px"></span></div>
    <div class="olist" style="margin-top:14px">${list.map((o,i)=>{const st=ST[o.status]||ST.new;
      const count=o.items.reduce((a,b)=>a+b[1],0);
      return `<button class="ocard" data-track="${i}">
        <div class="ocard__top"><span class="ocard__id">${o.id}</span><span class="status ${st[1]}">${st[0]}</span></div>
        <div class="ocard__items" style="border:0;margin-top:8px;padding:0"><span><bdi>${cnt(count,'منتج','منتجين','منتجات')}</bdi> <span class="mid">·</span> <bdi>${o.payName||'كاش'}</bdi></span>
        <span class="ocard__total">${money(o.total)} ج.م</span></div>
      </button>`;}).join('')}</div>
    ${list.length?'':`<div class="oempty"><div class="oempty__ic">${IC.receipt}</div><div class="oempty__t">مفيش طلبات لسه</div><div class="oempty__s">أول ما تطلب، طلبك هيظهر هنا وتقدر تتبعه.</div><button class="btn btn--dark" id="ordersHome" style="width:210px;margin:20px auto 0">اختار منتجات</button></div>`}
  </div>`;
}

/* ---------- account ---------- */
function accountScreen(){
  return `<div class="screen">
    <div class="acchead">
      <div class="acchead__av">م</div>
      <div><div class="acchead__n">محمود عزمي</div><div class="acchead__p">+20 127 431 6731</div></div>
    </div>
    <div class="accstats">
      <div><b>${S.orders.length?cnt(S.orders.length,'طلب','طلبين','طلبات'):'0'}</b><span>الطلبات</span></div>
      <div><b>480</b><span>النقاط</span></div>
      <div><b>كوبونين</b><span>الكوبونات</span></div>
    </div>
    <div class="acclist">
      <button data-goto="orders"><span class="acclist__ic">${IC.receipt}</span>طلباتي${IC.chev}</button>
      <button data-sheet="addr"><span class="acclist__ic">${IC.pin}</span>عناويني${IC.chev}</button>
      <button data-sheet="notifs"><span class="acclist__ic">${IC.bell}</span>الإشعارات${IC.chev}</button>
      <button id="promoHelp"><span class="acclist__ic">${IC.gift}</span>الكوبونات${IC.chev}</button>
      <button id="aboutBtn"><span class="acclist__ic">${IC.help}</span>مساعدة${IC.chev}</button>
    </div>
  </div>`;
}

/* ---------- extra icons ---------- */
Object.assign(IC, {
  user:`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.6 4-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>`,
  heart:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.5 3c0 5-7.5 9.6-7.5 9.6z"/></svg>`,
  pin:`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>`,
  trash:`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>`,
  help:`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2A2.6 2.6 0 0 1 14.6 10c0 1.7-2.6 2-2.6 3.6"/><path d="M12 17.2h.01"/></svg>`,
});

/* ---------- sheets ---------- */
function openSheet(html){
  closeSheet(true);
  const scrim = el('div','scrim');
  const sheet = el('div','sheet');
  const skel = `<div class="skel">
      <div class="skel__row skel__row--w70"></div>
      <div class="skel__row skel__row--w45"></div>
      <div class="skel__block"></div>
      <div class="skel__block skel__block--sm"></div>
    </div>`;
  sheet.innerHTML = `<div class="sheet__handle"><i></i></div><div class="sheet__body" id="sheetBody">${skel}</div>`;
  if(!/skelfreeze/.test(location.search)) setTimeout(()=>{ const body=$('#sheetBody'); if(body){ body.classList.add('skel-out'); setTimeout(()=>{ body.classList.remove('skel-out'); body.innerHTML=html; body.classList.add('skel-in'); },120); } }, 620);
  app().appendChild(scrim); app().appendChild(sheet);
  requestAnimationFrame(()=>{ scrim.classList.add('on'); sheet.classList.add('on'); });
  scrim.addEventListener('click', ()=>closeSheet());
  const handle = sheet.querySelector('.sheet__handle');
  let sy=0, dy=0, dragging=false;
  handle.addEventListener('pointerdown', e=>{dragging=true; sy=e.clientY; sheet.style.transition='none'; handle.setPointerCapture(e.pointerId);});
  handle.addEventListener('pointermove', e=>{ if(!dragging) return; dy=Math.max(0,e.clientY-sy); sheet.style.transform=`translateY(${dy}px)`; });
  handle.addEventListener('pointerup', ()=>{ dragging=false; sheet.style.transition=''; sheet.style.transform=''; if(dy>90) closeSheet(); dy=0; });
  return sheet;
}
function closeSheet(instant){
  const s = $('.sheet'), sc = $('.scrim');
  if(!s) return;
  if(instant){ s.remove(); sc&&sc.remove(); return; }
  s.classList.remove('on'); sc&&sc.classList.remove('on');
  setTimeout(()=>{ s.remove(); sc&&sc.remove(); }, 420);
}
function notifsSheet(){
  const rows = [
    ['bag','#1E5C3E','طلبك #1042 مع السواق، يوصل في 12 دقيقة','من دقيقتين'],
    ['gift','#8C5A12','كوبون جديد: خصم 10٪ على أول طلب','من ساعة'],
    ['box','#1E3A63','وصل حديثاً: خضار وفاكهة النهاردة','من ساعتين'],
  ].map(([ic,c,t,time])=>`<div class="notif"><span class="notif__ic" style="background:${c}">${IC[ic]||IC.bell}</span>
    <div><p>${t}</p><time>${time}</time></div></div>`).join('');
  openSheet(`<h3>الإشعارات</h3>${rows}`);
}
function addrSheet(){
  const rows = S.addrs.map((a,i)=>`<button class="addrcard" data-addr="${i}" style="width:100%;text-align:right;margin-bottom:10px;${i===S.addrSel?'outline:2px solid #0D1210':''}">
    <span class="addrcard__ic">${IC.pin}</span>
    <div><div class="addrcard__l">${a.label}</div><div class="addrcard__t">${a.text}</div><div class="addrcard__n">${a.note}</div></div></button>`).join('');
  openSheet(`<h3>عناويني</h3>${rows}
    <button class="btn btn--light btn--block" id="addAddr" style="margin-top:6px">${IC.plus} عنوان جديد</button>`);
  const sh = $('.sheet');
  sh.addEventListener('click', e=>{
    const a = e.target.closest('[data-addr]');
    if(a){ S.addrSel = +a.dataset.addr; closeSheet(); render(); return; }
    if(e.target.closest('#addAddr')){
      S.addrs.push({label:'عنوان '+(S.addrs.length+1), text:'45 شارع النصر، سيدي جابر، الإسكندرية', note:'الدور الأول'});
      S.addrSel = S.addrs.length-1; closeSheet(); render(); toast('تمت إضافة العنوان');
    }
  });
}

/* ---------- transitions ---------- */
let ORIGIN = null;
function openProduct(id, originEl){
  const a = app().getBoundingClientRect(), r = (originEl||app()).getBoundingClientRect();
  const cx = r.left-a.left+r.width/2, cy = r.top-a.top+r.height/2;
  const p = byId(id), t = theme(p);
  const maxR = Math.hypot(Math.max(cx, a.width-cx), Math.max(cy, a.height-cy))*1.06;
  ORIGIN = {cx, cy, maxR};
  const veil = el('div');
  veil.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:0;height:0;border-radius:50%;background:${t.bg2};transform:translate(-50%,-50%);z-index:70;pointer-events:none`;
  app().appendChild(veil);
  requestAnimationFrame(()=>{
    veil.style.transition='width .53s cubic-bezier(.4,0,.2,1),height .53s cubic-bezier(.4,0,.2,1)';
    veil.style.width = veil.style.height = (maxR*2)+'px';
  });
  setTimeout(()=>{ S.prevScreen=S.screen; S.screen='product'; S.productId=id; render(); }, 400);
  setTimeout(()=>{ veil.style.transition='opacity .22s'; veil.style.opacity='0'; }, 470);
  setTimeout(()=>veil.remove(), 720);
}
function closeProduct(){
  const p = byId(S.productId), t = theme(p);
  const prev = S.prevScreen || 'home';
  S.screen = prev; render();
  const o = ORIGIN || {cx:app().clientWidth/2, cy:app().clientHeight/2, maxR:900};
  const veil = el('div');
  veil.style.cssText = `position:absolute;left:${o.cx}px;top:${o.cy}px;width:${o.maxR*2}px;height:${o.maxR*2}px;border-radius:50%;background:${t.bg2};transform:translate(-50%,-50%);z-index:70;pointer-events:none`;
  app().appendChild(veil);
  requestAnimationFrame(()=>{
    veil.style.transition='width .5s cubic-bezier(.4,0,.2,1),height .5s cubic-bezier(.4,0,.2,1),opacity .18s .34s';
    veil.style.width='0px'; veil.style.height='0px'; veil.style.opacity='0';
  });
  setTimeout(()=>veil.remove(), 620);
}
function push(screen){ S.prevScreen = S.screen; S.screen = screen; render({enter:true}); }
function back(){ S.screen = S.prevScreen || 'home'; render({enter:true}); }

/* ---------- confetti ---------- */
function confetti(originEl){
  const fx = $('#fx'); if(!fx) return;
  const a = app().getBoundingClientRect(), r = (originEl||app()).getBoundingClientRect();
  const cx = r.left-a.left+r.width/2, cy = r.top-a.top+r.height/2;
  const cols = ['#F2D34B','#4E9B3A','#C4622F','#E8C06A','#2F6B4E','#F08A24','#8E432A'];
  const parts = [];
  for(let i=0;i<48;i++){
    const size = 8+Math.random()*16;
    const node = el('div','conf');
    if(i%7===0){
      const p = PRODUCTS[(i*3)%PRODUCTS.length];
      node.innerHTML = `<div style="width:${size*1.5}px;height:${size*2}px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.2))">${art(p)}</div>`;
    } else {
      node.innerHTML = `<i style="display:block;width:${size}px;height:${size*(0.5+Math.random())}px;border-radius:${Math.random()>.5?'50%':'3px'};background:${cols[i%cols.length]}"></i>`;
    }
    node.style.left = cx+'px'; node.style.top = cy+'px';
    fx.appendChild(node);
    const ang = (-Math.PI/2) + (Math.random()-0.5)*Math.PI*1.6;
    const sp = 240 + Math.random()*380;
    parts.push({node, x:cx, y:cy, vx:Math.cos(ang)*sp, vy:Math.sin(ang)*sp, rot:Math.random()*360, vr:(Math.random()-.5)*720});
  }
  const t0 = performance.now(); let last = t0;
  function frame(t){
    const dt = Math.min(0.032, (t-last)/1000) || 0.016; last = t;
    for(const p of parts){
      p.vy += 900*dt; p.vx *= 0.995;
      p.x += p.vx*dt; p.y += p.vy*dt; p.rot += p.vr*dt;
      p.node.style.transform = `translate(${p.x-cx}px,${p.y-cy}px) rotate(${p.rot}deg)`;
      p.node.style.opacity = Math.max(0, 1-(t-t0)/1500);
    }
    if(t-t0 < 1600) requestAnimationFrame(frame); else parts.forEach(p=>p.node.remove());
  }
  requestAnimationFrame(frame);
}

/* ---------- toast ---------- */
let toastT=null;
function toast(msg){
  const t = $('#toast'); if(!t) return;
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('on'), 2000);
}

/* ---------- ripple ---------- */
function ripple(host, e){
  const r = host.getBoundingClientRect();
  const d = Math.max(r.width, r.height)*1.1;
  const s = document.createElement('span');
  s.className='rip';
  s.style.cssText = `width:${d}px;height:${d}px;left:${(e.clientX||r.left+r.width/2)-r.left-d/2}px;top:${(e.clientY||r.top+r.height/2)-r.top-d/2}px`;
  if(getComputedStyle(host).position==='static') host.style.position='relative';
  host.appendChild(s);
  setTimeout(()=>s.remove(), 620);
}

/* ---------- cart ops ---------- */
function addToCart(id, qty){
  S.cart[id] = (S.cart[id]||0) + qty;
  saveCart();
  const b = $('#tabBadge');
  if(b){ b.textContent = cartCount(); b.style.display='grid'; b.animate([{transform:'scale(1)'},{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'}); }
}
function setQty(id, q){
  if(q<=0) delete S.cart[id]; else S.cart[id]=q;
  saveCart();
}

/* ---------- events ---------- */
function onViewClick(e){
  const t = e.target;
  const rb = t.closest('.btn,.pill-btn,.pcard,.offer,.cat,.catcard,.slotbtn,.paycard,.stepper button,.circbtn,.tab');
  if(rb) ripple(rb, e);

  const openEl = t.closest('[data-open]');
  if(openEl && !t.closest('.pcard__add')){ openProduct(openEl.dataset.open, openEl.querySelector('.prow__thumb,.hero__art,.pcard__art,.offer__art,.relcard div')||openEl); return; }
  const tabGo = t.closest('[data-tab-go]'); if(tabGo){ go(tabGo.dataset.tabGo); return; }
  const sh = t.closest('[data-sheet]'); if(sh){ if(sh.dataset.sheet==='notifs') notifsSheet(); if(sh.dataset.sheet==='addr') addrSheet(); return; }
  const catGo = t.closest('[data-cat-go]'); if(catGo){ S.cat = catGo.dataset.catGo; go('cats'); return; }
  const cat = t.closest('[data-cat]'); if(cat){ S.cat = cat.dataset.cat; render(); return; }
  const goto = t.closest('[data-goto]'); if(goto){ push(goto.dataset.goto); return; }
  const track = t.closest('[data-track]'); if(track){ const i=+track.dataset.track; S.order = S.orders[i]||S.orders[0]; push('track'); return; }

  if(t.closest('.pcard__add')){ const id = t.closest('[data-open]').dataset.open; addToCart(id,1); toast('اتضاف للسلة ✓'); return; }
  if(t.closest('#btnOffers')){ S.cat='snacks'; go('cats'); return; }
  if(t.closest('#backBtn')||t.closest('#backBtn2')||t.closest('#backBtn3')||t.closest('#backBtn4')){ back(); return; }
  if(t.closest('#favBtn')){ t.closest('#favBtn').animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:320}); toast('اتحفظ في المفضلة'); return; }

  const qb = t.closest('[data-qty]');
  if(qb){ const v = $('#qtyVal'); const n = Math.max(1, Math.min(9, (+v.textContent) + (+qb.dataset.qty)));
    v.textContent = n; const p = byId(S.productId); $('#addTotal').textContent = money(p.price*n); return; }
  if(t.closest('#addCart')){ const p = byId(S.productId); const n = +($('#qtyVal').textContent||1);
    addToCart(p.id, n); toast('اتضاف للسلة ✓'); return; }

  const cq = t.closest('[data-cq]');
  if(cq){ const row = cq.closest('.crow'); const id = row.dataset.id;
    setQty(id, (S.cart[id]||0) + (+cq.dataset.cq)); render(); return; }
  if(t.closest('[data-del]')){ const row = t.closest('.crow'); setQty(row.dataset.id, 0); render(); toast('اتشال من السلة'); return; }

  if(t.closest('#promoBtn')){
    const v = ($('#promoIn').value||'').trim();
    if(v==='بيت10' || v.toLowerCase()==='beit10'){ S.promo={code:'بيت10',pct:10}; render(); toast('الكود اتطبق: خصم 10٪'); }
    else toast('الكود مش صحيح');
    return;
  }
  if(t.closest('#toCheckout')){ if(!cartCount()){ toast('السلة فاضية'); return; } push('checkout'); return; }
  const slot = t.closest('[data-slot]'); if(slot){ S.slot = slot.dataset.slot; render(); return; }
  const pay = t.closest('[data-pay]'); if(pay){ S.pay = pay.dataset.pay; render(); return; }
  if(t.closest('#placeOrder')){
    const payName = {cash:'كاش عند الاستلام', instapay:'InstaPay', vodafone:'فودافون كاش'}[S.pay];
    const o = {id:'#'+(1043+S.orders.length), total:orderTotal(), payName, addr:S.addrs[S.addrSel].text, step:1,
      items:Object.entries(S.cart).map(([id,q])=>[id,q]), status:'prep'};
    S.orders.unshift(o); S.order = o;
    S.cart = {}; saveCart(); S.promo=null;
    S.screen='confirm'; render();
    setTimeout(()=>confetti($('.bigcheck')), 260);
    return;
  }
  if(t.closest('#toTrack')){ push('track'); return; }
  if(t.closest('#toHome')){ S.screen='home'; render({enter:true}); return; }
  if(t.closest('#ordersHome')){ go('home'); return; }
  if(t.closest('#promoHelp')||t.closest('#aboutBtn')){ toast('قريباً'); return; }
}
function onViewInput(e){
  if(e.target.id!=='q') return;
  S.q = e.target.value;
  const grid = $('.grid'); if(!grid) return;
  const q = S.q.trim();
  const list = PRODUCTS.filter(p=>(S.cat==='all'||p.cat===S.cat) && (!q || p.name.includes(q) || p.latin.toLowerCase().includes(q.toLowerCase())));
  grid.innerHTML = list.map(pcard).join('') || `<div class="empty" style="grid-column:1/-1">مفيش منتج بالاسم ده</div>`;
}

/* ---------- init ---------- */
function start(){
  mount();
  $('#view').addEventListener('click', onViewClick);
  $('#view').addEventListener('input', onViewInput);
  window.addEventListener('resize', tabActive);
  const q = new URLSearchParams(location.search);
  if(q.get('screen')) S.screen = q.get('screen');
  if(q.get('id')) S.productId = q.get('id');
  if(q.get('cart')){ ['p1','p3','p11'].forEach((id,i)=>S.cart[id]=i+1); }
  if(S.screen==='confirm'||S.screen==='track'){
    const items = Object.entries(S.cart).map(([id,q])=>[id,+q]);
    const demo = {id:'#1043', total:orderTotal(), payName:'كاش عند الاستلام', addr:S.addrs[S.addrSel].text, step:2, status:'prep', items};
    S.orders.unshift(demo); S.order = demo;
  }
  if(q.get('promo')) S.promo={code:'بيت10',pct:10};
  if(q.get('instant')){ const st=document.createElement('style'); st.textContent='*,*::before,*::after{transition-duration:0s!important;animation-duration:0s!important;animation-delay:0s!important}'; document.head.appendChild(st); window.requestAnimationFrame=f=>setTimeout(f,16); }
  if(q.get('sheet')==='notifs') setTimeout(notifsSheet, 300);
  if(q.get('sheet')==='addr') setTimeout(addrSheet, 300);
  render();
}
document.addEventListener('DOMContentLoaded', start);
