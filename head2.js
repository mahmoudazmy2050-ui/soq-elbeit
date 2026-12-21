/* ================= سوق البيت — app ================= */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const app = () => document.getElementById('app');
const el = (t,c,h)=>{const e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;};
const money = n => (Math.round(n*100)/100).toFixed(2).replace(/\.00$/,'');
const arNum = n => String(n);

/* ---------- themes ---------- */
const THEMES = {
  green:{bg1:'#163124',bg2:'#25503C',glow:'#2F6B4E',soft:'#E6EFE9',tint:'#DCEBE2'},
  clay:{bg1:'#5E2010',bg2:'#8E432A',glow:'#B4562F',soft:'#F4E6E0',tint:'#F0DCD3'},
  navy:{bg1:'#101E36',bg2:'#1E3A63',glow:'#2D5288',soft:'#E4E9F2',tint:'#D9E2F0'},
  plum:{bg1:'#2B1030',bg2:'#4E2055',glow:'#6E2F77',soft:'#EFE3F1',tint:'#E6D6E9'},
  amber:{bg1:'#5A3208',bg2:'#8C5A12',glow:'#B87A1F',soft:'#F6ECDC',tint:'#F1E2CB'},
  teal:{bg1:'#0C2E31',bg2:'#155055',glow:'#1F7178',soft:'#E1EFEF',tint:'#D5E8E8'},
  wine:{bg1:'#3A0E1C',bg2:'#661C31',glow:'#8B2842',soft:'#F3E4E8',tint:'#EDD6DC'},
  olive:{bg1:'#2A2C10',bg2:'#4B5020',glow:'#6B7330',soft:'#EDEFDF',tint:'#E5E8CF'},
  rose:{bg1:'#4A1220',bg2:'#7A2438',glow:'#A03349',soft:'#F5E5E9',tint:'#F0D8DE'},
};

/* ---------- categories ---------- */
const CATS = [
  {id:'all',     name:'الكل'},
  {id:'snacks',  name:'سناكس'},
  {id:'dairy',   name:'ألبان وأجبان'},
  {id:'grocery', name:'بقالة'},
  {id:'drinks',  name:'مشروبات'},
  {id:'bakery',  name:'مخبوزات'},
  {id:'produce', name:'خضار وفاكهة'},
  {id:'cleaning',name:'منظفات'},
];

/* ---------- products ---------- */
const PRODUCTS = [
  {id:'p1', name:'شيبسي بالملح', sub:'١٧٠ جرام', latin:'NOUR CRUNCH', price:15, stock:64, cat:'snacks', theme:'green', kind:'pouch', c1:'#2F6B3E', c2:'#1C4A29', c3:'#F2D34B', ink:'#F7F4E6'},
  {id:'p2', name:'شوكولاتة بالبندق', sub:'٤٠ جرام', latin:'HALAWA', price:22, stock:48, cat:'snacks', theme:'clay', kind:'bar', c1:'#7A3A1C', c2:'#5A2A12', c3:'#E9B85C', ink:'#F8EDE0'},
  {id:'p3', name:'لبن كامل الدسم', sub:'١ لتر', latin:'EL BARAKA', price:38, stock:52, cat:'dairy', theme:'navy', kind:'carton', c1:'#1E3A63', c2:'#122A4B', c3:'#EAF2FF', ink:'#F2F7FF'},
  {id:'p4', name:'جبنة بيضاء', sub:'٥٠٠ جرام', latin:'TIBA', price:64, stock:26, cat:'dairy', theme:'amber', kind:'box', c1:'#C8933A', c2:'#9A6E22', c3:'#FFF6E2', ink:'#5A3A08'},
  {id:'p5', name:'أرز مصري', sub:'١ كيلو', latin:'SANABEL', price:34, stock:80, cat:'grocery', theme:'amber', kind:'sack', c1:'#D9A94A', c2:'#B58325', c3:'#FFF8E7', ink:'#6B4408'},
  {id:'p6', name:'زيت عباد الشمس', sub:'١ لتر', latin:'EL REEF', price:78, stock:44, cat:'grocery', theme:'olive', kind:'bottle', c1:'#C9C64A', c2:'#8E8B1E', c3:'#FFFDE6', ink:'#3A3A10'},
  {id:'p7', name:'شاي فتلة', sub:'١٠٠ فتلة', latin:'SOFRA', price:48, stock:64, cat:'grocery', theme:'wine', kind:'box', c1:'#8B2842', c2:'#661C31', c3:'#FFE9EE', ink:'#FFF2F5'},
  {id:'p8', name:'عصير مانجو', sub:'١ لتر', latin:'BOSTAN', price:29, stock:58, cat:'drinks', theme:'amber', kind:'carton', c1:'#E8A02A', c2:'#C07812', c3:'#FFF6E2', ink:'#5A3208'},
  {id:'p9', name:'مياه معدنية', sub:'١.٥ لتر', latin:'SAFI', price:8, stock:120, cat:'drinks', theme:'navy', kind:'bottle', c1:'#BFE3F5', c2:'#8CC7E6', c3:'#FFFFFF', ink:'#123B5A'},
  {id:'p10', name:'مكرونة اسباجتي', sub:'٤٠٠ جرام', latin:'SANABEL', price:18, stock:96, cat:'grocery', theme:'amber', kind:'box', c1:'#E7C25A', c2:'#C39A2A', c3:'#FFF9E9', ink:'#6B4408'},
  {id:'p11', name:'صلصة طماطم', sub:'٣٢٠ جرام', latin:'EL BEIT', price:24, stock:40, cat:'grocery', theme:'rose', kind:'jar', c1:'#C0392B', c2:'#8E2419', c3:'#FFE6E1', ink:'#FFF3F0'},
  {id:'p12', name:'عسل نحل', sub:'٥٠٠ جرام', latin:'NAHLA', price:135, stock:18, cat:'grocery', theme:'amber', kind:'jar', c1:'#E0A32A', c2:'#B47A0E', c3:'#FFF6DA', ink:'#5A3A08'},
  {id:'p13', name:'بسكويت بالتمر', sub:'٢٠٠ جرام', latin:'SOFRA', price:26, stock:52, cat:'snacks', theme:'clay', kind:'box', c1:'#B4713A', c2:'#8A4F1F', c3:'#FBEEDF', ink:'#4A2410'},
  {id:'p14', name:'قهوة تركي', sub:'١٠٠ جرام', latin:'BUNN', price:56, stock:36, cat:'grocery', theme:'clay', kind:'pouch', c1:'#5A3A22', c2:'#3D2413', c3:'#E7C79A', ink:'#F6E9D8'},
  {id:'p15', name:'طماطم بلدي', sub:'١ كيلو', latin:'FRESH', price:14, stock:70, cat:'produce', theme:'green', kind:'tomato', c1:'#D33A2C', c2:'#A32418', c3:'#4E9B3A', ink:'#FFF'},
  {id:'p16', name:'موز بلدي', sub:'١ كيلو', latin:'FRESH', price:22, stock:42, cat:'produce', theme:'olive', kind:'banana', c1:'#EFC63A', c2:'#C9A011', c3:'#4E9B3A', ink:'#3A3A10'},
  {id:'p17', name:'برتقان', sub:'١ كيلو', latin:'FRESH', price:18, stock:34, cat:'produce', theme:'amber', kind:'orange', c1:'#F08A24', c2:'#C4640A', c3:'#4E9B3A', ink:'#FFF'},
  {id:'p18', name:'صابون سائل', sub:'١ لتر', latin:'NADAFA', price:42, stock:30, cat:'cleaning', theme:'teal', kind:'jug', c1:'#2AA6A6', c2:'#127D7D', c3:'#E6FFFF', ink:'#083A3A'},
  {id:'p19', name:'كلور', sub:'١ لتر', latin:'NADAFA', price:19, stock:64, cat:'cleaning', theme:'teal', kind:'jug', c1:'#E8E8E8', c2:'#BFBFBF', c3:'#F7FFFF', ink:'#1A5C5C'},
  {id:'p20', name:'عيش فينو', sub:'٥ قطع', latin:'EL HARA', price:10, stock:88, cat:'bakery', theme:'amber', kind:'bread', c1:'#E3B366', c2:'#B98A38', c3:'#FFF4DC', ink:'#5A3A08'},
];

