/* ============================================================
 * FreelanceRPG — клиентская логика.
 * Данные приходят из локального API (server.js + SQLite).
 * Если сервер недоступен, сайт работает в демо-режиме на мок-данных.
 * ============================================================ */

/* ---------- Мок-данные (демо-режим / fallback) ---------- */
let skills = [
  {id:'sk1',name:'React'},{id:'sk2',name:'TypeScript'},{id:'sk3',name:'Next.js'},
  {id:'sk4',name:'Node.js'},{id:'sk5',name:'PostgreSQL'},{id:'sk6',name:'Figma'},
  {id:'sk7',name:'TailwindCSS'},{id:'sk8',name:'Python'},{id:'sk9',name:'Rust'},
  {id:'sk10',name:'WebAssembly'},{id:'sk11',name:'Docker'},{id:'sk12',name:'GraphQL'},
  {id:'sk13',name:'Motion Design'},{id:'sk14',name:'Бренд-стратегия'},
  {id:'sk15',name:'ML / PyTorch'},{id:'sk16',name:'Go'},
  {id:'sk17',name:'HTML'},{id:'sk18',name:'CSS'},{id:'sk19',name:'JavaScript'},{id:'sk20',name:'C++'},
];

const specIconMap = {
  'Fullstack-разработчик':'code-2','Frontend-разработчик':'monitor',
  'Backend-разработчик':'database','Дизайнер':'palette','QA-инженер':'bug',
  'Копирайтер':'pen-line','Data Scientist':'bar-chart-3','Mobile-разработчик':'smartphone',
  'Системный аналитик':'workflow','DevOps-инженер':'server'
};

let specialists = [
  {id:'s1',name:'Эльдар Воронин',handle:'@codeblade',specialization:'Fullstack-разработчик',level:78,xp:18450,xpToNextLevel:25000,rank:1,rating:4.97,reviewsCount:203,completedProjects:213,earnings:842000,avatarInitials:'ЭВ',grad:'grad-1',skills:[skills[0],skills[1],skills[2],skills[6],skills[9]],isOnline:true,bio:'Fullstack-разработчик с 9-летним опытом. Люблю SSR и не боюсь легаси.'},
  {id:'s2',name:'Мира Звездина',handle:'@miravex',specialization:'Дизайнер',level:64,xp:9200,xpToNextLevel:16000,rank:2,rating:4.92,reviewsCount:158,completedProjects:168,earnings:615000,avatarInitials:'МЗ',grad:'grad-2',skills:[skills[5],skills[6],skills[12],skills[13]],isOnline:true,bio:'Превращаю хаос требований в чистые интерфейсы. Дизайн-системы — моя стихия.'},
  {id:'s3',name:'Григорий Камов',handle:'@grimforge',specialization:'Backend-разработчик',level:71,xp:14200,xpToNextLevel:20000,rank:3,rating:4.89,reviewsCount:187,completedProjects:197,earnings:728000,avatarInitials:'ГК',grad:'grad-3',skills:[skills[3],skills[4],skills[10],skills[15]],isOnline:false,bio:'Высоконагруженные бэкенды. PostgreSQL — мой основной инструмент.'},
  {id:'s4',name:'Лиэн Тенина',handle:'@liennight',specialization:'QA-инженер',level:55,xp:7100,xpToNextLevel:12500,rank:4,rating:4.95,reviewsCount:134,completedProjects:142,earnings:489000,avatarInitials:'ЛТ',grad:'grad-4',skills:[skills[1],skills[2],skills[7]],isOnline:true,bio:'E2E-тесты, автотесты, нагрузочное тестирование. Охочусь на баги системно.'},
  {id:'s5',name:'Олег Песков',handle:'@orikbard',specialization:'Копирайтер',level:49,xp:5600,xpToNextLevel:10000,rank:5,rating:4.88,reviewsCount:112,completedProjects:118,earnings:396000,avatarInitials:'ОП',grad:'grad-5',skills:[skills[13],skills[6]],isOnline:false,bio:'Превращаю фичи в истории, а истории — в продажи. Контент-стратегия и копирайтинг.'},
  {id:'s6',name:'Селена Алимова',handle:'@selenaml',specialization:'Data Scientist',level:60,xp:8800,xpToNextLevel:15000,rank:6,rating:4.91,reviewsCount:124,completedProjects:131,earnings:552000,avatarInitials:'СА',grad:'grad-6',skills:[skills[7],skills[14],skills[1]],isOnline:true,bio:'Дистиллирую смысл из данных. ML-модели, рекомендательные системы, аналитика.'},
];

let currentUser = {
  id:'me', name:'Артём Кулешов', handle:'@you', specialization:'Frontend-разработчик',
  level:23, xp:4200, xpToNextLevel:8000, rank:142, rating:4.8, reviewsCount:21,
  completedProjects:27, completedOnTime:24, earnings:86000, avatarInitials:'АК',
  grad:'grad-5', isOnline:true, city:'Москва', joinedAt:'2024-03-18', responseTime:'2 часа',
  skills:[
    Object.assign({}, skills[16], {level:16}),
    Object.assign({}, skills[17], {level:15}),
    Object.assign({}, skills[18], {level:13}),
    Object.assign({}, skills[19], {level:10})
  ],
  bio:'Молодой специалист, начинаю свой путь на платформе. Берусь за заказы средней сложности.',
  unlockedAchievements:['a1','a2']
};

let reviews = [
  {id:'r1',author:'ООО «Серебряный Рог»',project:'Рефакторинг ядра авторизации',rating:5,date:'2025-01-18',text:'Всё сделал в срок, код чистый и понятный. Отдельное спасибо за документацию — вводить в курс дела почти не пришлось.'},
  {id:'r2',author:'ИП Бзик',project:'Лендинг для нового продукта',rating:5,date:'2025-01-09',text:'Быстро включился в задачу и предложил несколько решений по анимациям. После правок конверсия заметно выросла.'},
  {id:'r3',author:'Таверна «Деплой»',project:'Серия статей для блога',rating:4,date:'2024-12-21',text:'Хороший текст и соблюдение дедлайна. Местами пришлось править под наш тон, но в целом отличная работа.'}
];

let projects = [
  {id:'p1',title:'Восстановить работу легаси-портала на PHP',description:'Портал падает каждые 3 часа. Нужно переписать ядро авторизации и перенести на современный стек, не сломав продакшен.',clientName:'ООО «Серебряный Рог»',category:'Backend', budget:280000,difficulty:5,applicantsCount:14,deadlineDays:45,tags:['PHP','Рефакторинг','PostgreSQL','DevOps'],postedAt:'2025-01-12T09:00:00Z',requiredLevel:40},
  {id:'p2',title:'Доработать лендинг — страдает конверсия',description:'Лендинг для нового продукта. Дизайн есть, но конверсия 1.2%. Нужно оживить анимациями, ускорить и добавить социальные доказательства.',clientName:'ИП Бзик',category:'Frontend', budget:65000,difficulty:3,applicantsCount:8,deadlineDays:12,tags:['React','Framer Motion','Landing'],postedAt:'2025-01-18T14:30:00Z',requiredLevel:15},
  {id:'p3',title:'Разработать фирменный стиль для нового бренда',description:'Открыли новую компанию. Нужен логотип, фирменные цвета и набор иконок для соцсетей. Современный минималистичный стиль.',clientName:'Тихая Прибыль',category:'Дизайн', budget:38000,difficulty:2,applicantsCount:21,deadlineDays:7,tags:['Брендинг','Логотип','Иллюстрация'],postedAt:'2025-01-20T08:15:00Z',requiredLevel:5},
  {id:'p4',title:'Подготовить инфраструктуру к пиковому трафику',description:'Подготовить инфраструктуру к распродаже: автоскейлинг, WAF, мониторинг. Ожидаем х3 трафика.',clientName:'Маркетплейс «Все Товары»',category:'DevOps', budget:145000,difficulty:4,applicantsCount:6,deadlineDays:21,tags:['AWS','Kubernetes','Terraform','Мониторинг'],postedAt:'2025-01-15T11:00:00Z',requiredLevel:30},
  {id:'p5',title:'Провести UX-исследование пользователей',description:'Провести 12 глубинных интервью с нашими клиентами. Собрать инсайты и карту пути. Отчёт + презентация.',clientName:'FreelanceRPG Research',category:'Исследования', budget:72000,difficulty:3,applicantsCount:5,deadlineDays:18,tags:['UX-исследования','Интервью','Аналитика'],postedAt:'2025-01-19T16:45:00Z',requiredLevel:20},
  {id:'p6',title:'Разработать мобильное приложение-компаньон',description:'iOS + Android приложение для отслеживания заказов в пути. Push-уведомления, оффлайн-режим, тёмная тема.',clientName:'Странствующие Торговцы',category:'Mobile', budget:210000,difficulty:4,applicantsCount:11,deadlineDays:60,tags:['React Native','iOS','Android','Push'],postedAt:'2025-01-10T10:20:00Z',requiredLevel:35},
  {id:'p7',title:'Написать серию статей для блога',description:'Нужен лонгрид-сторителлинг для блога и серия постов. Тон — дерзкий, с юмором. Аудитория — разработчики.',clientName:'Таверна «Деплой»',category:'Контент', budget:24000,difficulty:2,applicantsCount:17,deadlineDays:10,tags:['Копирайтинг','SMM','Технический блог'],postedAt:'2025-01-21T09:30:00Z',requiredLevel:5},
  {id:'p8',title:'Построить модель предсказания оттока клиентов',description:'Построить модель предсказания оттока на основе активности. Данные за 2 года. Деплой в продакшен.',clientName:'FreelanceRPG Research',category:'Data Science', budget:195000,difficulty:5,applicantsCount:4,deadlineDays:35,tags:['Python','PyTorch','MLOps','Аналитика'],postedAt:'2025-01-14T13:10:00Z',requiredLevel:45},
];

let categories = [
  {id:'cat1',name:'Frontend',icon:'layout',projectsCount:342},
  {id:'cat2',name:'Backend',icon:'database',projectsCount:287},
  {id:'cat3',name:'Mobile',icon:'smartphone',projectsCount:156},
  {id:'cat4',name:'Дизайн',icon:'palette',projectsCount:421},
  {id:'cat5',name:'DevOps',icon:'server',projectsCount:98},
  {id:'cat6',name:'Data Science',icon:'bar-chart-3',projectsCount:74},
  {id:'cat7',name:'Контент',icon:'pen-line',projectsCount:213},
  {id:'cat8',name:'Исследования',icon:'search',projectsCount:62},
];

let achievements = [
  {id:'a1',name:'Первый заказ',description:'Завершите свой первый заказ',icon:'check-circle-2',unlockedCount:18420},
  {id:'a2',name:'Всегда вовремя',description:'Сдайте 10 заказов досрочно',icon:'clock',unlockedCount:5210},
  {id:'a3',name:'Активный отзыв',description:'Оставьте 50 отзывов',icon:'message-square',unlockedCount:1840},
  {id:'a4',name:'Сложный проект',description:'Возьмите заказ максимальной сложности',icon:'star',unlockedCount:312},
  {id:'a5',name:'Наставник',description:'Помогите 10 новичкам получить первый заказ',icon:'graduation-cap',unlockedCount:87},
  {id:'a6',name:'Ветеран платформы',description:'Достигните 100 уровня',icon:'trending-up',unlockedCount:12},
];

let platformStats = {
  totalSpecialists: 48213,
  activeProjects: 1853,
  completedProjects: 96480,
  totalEarnings: 1284000000
};

/* ---------- Состояние ---------- */
let API_MODE = false;   // сервер ответил, работаем с базой
let DEMO_MODE = false;  // сервер недоступен, работаем на моках
let myServices = [     // услуги текущего пользователя
  {id:'sv1',title:'Лендинг под ключ',description:'Соберу адаптивный лендинг на React: вёрстка по макету, анимации, подключение форм и аналитикой.', price:6500,deliveryDays:10},
  {id:'sv2',title:'Доработка интерфейса',description:'Исправлю баги и доработаю существующий интерфейс: адаптивность, состояния, доступность.',price:1800,deliveryDays:3}
];
let myApplications = [ // отклики текущего пользователя
  {id:'ap1',projectId:'p2',title:'Доработать лендинг — страдает конверсия',category:'Frontend', budget:65000,status:'open',deadlineDays:12,createdAt:'2025-01-18T15:00:00Z'},
  {id:'ap2',projectId:'p7',title:'Написать серию статей для блога',category:'Контент',budget:24000,status:'open',deadlineDays:10,createdAt:'2025-01-21T10:00:00Z'}
];
let serviceOffers = [ // публичный каталог услуг специалистов
  {id:'of1',title:'Лендинг под ключ',description:'Соберу адаптивный лендинг на React: вёрстка по макету, анимации, формы и аналитика.', price:6500,deliveryDays:10,userId:'s1',userName:'Эльдар Воронин',handle:'@codeblade',specialization:'Fullstack-разработчик',level:78,initials:'ЭВ',grad:'grad-1',rating:4.97,isOnline:true,tags:['Лендинг','React','Вёрстка','Аналитика']},
  {id:'of2',title:'Дизайн-система для продукта',description:'Соберу компоненты, токены и правила — команда перестанет рисовать кнопки заново.',price:12000,deliveryDays:21,userId:'s2',userName:'Мира Звездина',handle:'@miravex',specialization:'Дизайнер',level:64,initials:'МЗ',grad:'grad-2',rating:4.92,isOnline:true,tags:['Дизайн','Компоненты','Токены','Figma']},
  {id:'of3',title:'ML-модель под вашу задачу',description:'От подготовки данных до деплоя: метрики, baseline и понятная документация.',price:18000,deliveryDays:30,userId:'s6',userName:'Селена Алимова',handle:'@selenaml',specialization:'Data Scientist',level:60,initials:'СА',grad:'grad-6',rating:4.91,isOnline:true,tags:['ML','Python','Data Science','Деплой']}
];

/* ---------- Состояние фильтров ---------- */
let projectFilters = { tag: '', priceMin: '', priceMax: '', date: '', sort: 'new' };
let serviceFilters = { spec: '', price: '', date: '', sort: 'new', search: '', exact: false, tags: '' };

/* ---------- Утилиты ---------- */
function esc(value){
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function formatMoney(n){
  n = Number(n) || 0;
  if(n>=1e9) return (n/1e9).toFixed(1)+'B ₽';
  if(n>=1e6) return (n/1e6).toFixed(1)+'M ₽';
  if(n>=1e3) return Math.round(n/1e3)+'K ₽';
  return n+' ₽';
}
function timeAgo(iso){
  const d = new Date(iso);
  if(isNaN(d.getTime())) return 'недавно';
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if(days <= 0) return 'сегодня';
  if(days === 1) return 'вчера';
  if(days < 7) return days+' дн. назад';
  if(days < 31) return Math.floor(days/7)+' нед. назад';
  if(days < 365) return Math.floor(days/30)+' мес. назад';
  return Math.floor(days/365)+' г. назад';
}
function fmt(n){ return (Number(n)||0).toLocaleString('ru-RU'); }
function plural(n, one, few, many){
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if(a > 10 && a < 20) return many;
  if(b > 1 && b < 5) return few;
  if(b === 1) return one;
  return many;
}
function starsHTML(n){
  let s='<span class="stars">';
  for(let i=0;i<5;i++){ s+='<i data-lucide="star" class="icon '+(i<n?'on':'off')+'"></i>'; }
  return s+'</span>';
}
function icons(){
  /* Сначала — пиксельные иконки (Pixelarticons, локальный набор) */
  document.querySelectorAll('[data-lucide]').forEach(el=>{
    const name = el.getAttribute('data-lucide');
    const svg = window.PIXEL_ICONS && window.PIXEL_ICONS[name];
    if(!svg) return; /* нет в наборе — отдаём Lucide (фолбэк) */
    const holder = document.createElement('span');
    holder.innerHTML = svg;
    const node = holder.querySelector('svg');
    if(!node) return;
    node.setAttribute('class', el.getAttribute('class') || 'icon');
    node.setAttribute('data-pixel', '');
    const st = el.getAttribute('style');
    if(st) node.setAttribute('style', st);
    el.replaceWith(node);
  });
  if(window.lucide) lucide.createIcons({ nameAttr:'data-lucide', attrs:{ class:['icon','toast-icon'] } });
}
/* Тир уровня по FACEIT: уровни 1..100 сворачиваются в 10 зон с разными цветами */
function faceitTier(level){
  return Math.min(10, Math.max(1, Math.ceil((Number(level)||1)/10)));
}
/* Листание страниц навыков (по 2 навыка): со сменой направления анимации */
function showSkillsPage(dir){
  const list = document.getElementById('profileSkills');
  const pages = list ? Array.from(list.querySelectorAll('.skill-page')) : [];
  if(!pages.length) return;
  let idx = pages.findIndex(p=>p.classList.contains('active'));
  if(idx < 0) idx = 0;
  idx = (idx + (dir||1) + pages.length) % pages.length;
  list.dataset.dir = dir >= 1 ? 'next' : 'prev';
  pages.forEach((p, i)=>p.classList.toggle('active', i === idx));
  const label = document.getElementById('skillsPageLabel');
  if(label) label.textContent = (idx+1)+' / '+pages.length;
}
function pick(obj, key, fallback){
  return obj && obj[key] !== undefined && obj[key] !== null ? obj[key] : fallback;
}

/* ---------- Тост ---------- */
function toast(title, desc, type){
  type = type || 'success';
  const c = document.getElementById('toastContainer');
  if(!c) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const iconName = type === 'error' ? 'alert-circle' : (type === 'info' ? 'info' : 'check-circle-2');
  el.innerHTML = '<i data-lucide="'+iconName+'" class="toast-icon"></i><div class="toast-body"><div class="toast-title"></div><div class="toast-desc"></div></div>';
  el.querySelector('.toast-title').textContent = title;
  el.querySelector('.toast-desc').textContent = desc || '';
  c.appendChild(el);
  icons();
  setTimeout(()=>{
    el.style.transition='opacity .3s, transform .3s';
    el.style.opacity='0'; el.style.transform='translateX(1rem)';
    setTimeout(()=>el.remove(), 300);
  }, 3500);
}

/* ---------- API ---------- */
async function api(path, options){
  options = options || {};
  const res = await fetch(path, {
    method: options.method || 'GET',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* пустой ответ */ }
  if(!res.ok){
    const err = new Error((data && data.error) || 'Ошибка запроса. Попробуйте ещё раз.');
    err.status = res.status;
    throw err;
  }
  return data;
}

function applyBootstrap(data){
  if(!data) return;
  API_MODE = true;
  DEMO_MODE = false;
  if(data.platformStats) platformStats = Object.assign({}, platformStats, data.platformStats);
  if(Array.isArray(data.categories)) categories = data.categories;
  if(Array.isArray(data.achievements)) achievements = data.achievements;
  if(Array.isArray(data.projects)) projects = data.projects;
  if(Array.isArray(data.specialists)) specialists = data.specialists;
  if(Array.isArray(data.skills)) skills = data.skills;
  myApplications = Array.isArray(data.myApplications) ? data.myApplications : [];
  myServices = Array.isArray(data.services) ? data.services : [];
  serviceOffers = Array.isArray(data.serviceOffers) ? data.serviceOffers : [];
  reviews = Array.isArray(data.reviews) ? data.reviews : [];
  currentUser = data.user || null;
}

async function loadData(){
  try {
    const data = await api('/api/bootstrap');
    applyBootstrap(data);
  } catch (err) {
    API_MODE = false;
    DEMO_MODE = true;
    currentUser = currentUser || null;
  }
}

async function refreshData(){
  if(!API_MODE) return;
  try {
    const data = await api('/api/bootstrap');
    applyBootstrap(data);
    applyAuthUI();
    renderAll();
    icons();
  } catch (err) {
    /* данные обновятся при следующей загрузке */
  }
}

/* ---------- Авторизация ---------- */
function currentPage(){
  const name = location.pathname.split('/').pop();
  return (name || 'index.html') + location.search;
}
function loginUrl(next){
  return 'login.html?next=' + encodeURIComponent(next || currentPage());
}
function nextParam(){
  let raw = '';
  try { raw = new URLSearchParams(location.search).get('next') || ''; } catch (e) {}
  if(!raw) return '';
  if(/^[a-z0-9_.-]+\.html(\?[^#]*)?$/i.test(raw)) return raw;
  return '';
}
function requireAuth(message){
  if(currentUser) return true;
  if(API_MODE){
    toast('Нужно войти', message || 'Войдите в аккаунт, чтобы продолжить.', 'info');
    location.href = loginUrl();
  } else {
    toast('Демо-режим', 'Запустите сервер командой node server.js, чтобы войти в аккаунт.', 'info');
  }
  return false;
}

async function logoutUser(){
  if(!API_MODE){
    toast('Демо-режим', 'В демо-режиме вход и выход недоступны. Запустите node server.js.', 'info');
    return;
  }
  try { await api('/api/logout', { method: 'POST' }); } catch (e) {}
  currentUser = null;
  toast('Вы вышли из аккаунта', 'До новой встречи!');
  if(document.getElementById('profilePage') || document.getElementById('applicationsPage') || document.getElementById('servicesPage')){
    location.href = 'index.html';
    return;
  }
  await refreshData();
  if(!currentUser) applyAuthUI();
}

/* ---------- Переключение режима заказчик / исполнитель ---------- */
function syncRoleSwitch(){
  const wrap = document.getElementById('profileRoleSwitch');
  if(!wrap) return;
  const role = currentUser ? currentUser.role : null;
  wrap.querySelectorAll('[data-role]').forEach(btn=>{
    const active = btn.dataset.role === role;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.disabled = false;
  });
}

async function switchRole(role){
  if(!currentUser || currentUser.role === role) return;
  if(role !== 'client' && role !== 'specialist') return;

  const wrap = document.getElementById('profileRoleSwitch');
  if(wrap) wrap.querySelectorAll('[data-role]').forEach(btn=>{ btn.disabled = true; });

  const title = role === 'client' ? 'Режим заказчика' : 'Режим исполнителя';
  const text = role === 'client'
    ? 'Теперь вы размещаете заказы и ищете исполнителей.'
    : 'Теперь вы можете откликаться на заказы и предлагать услуги.';

  try {
    if(!API_MODE){
      currentUser.role = role;
      renderAll();
      applyAuthUI();
      syncRoleSwitch();
      toast(title, text);
      return;
    }

    const data = await api('/api/me/role', { method:'POST', body:{ role } });
    applyBootstrap(data);
    renderAll();
    applyAuthUI();
    syncRoleSwitch();
    toast(title, text);
  } catch(err){
    toast('Не удалось сменить режим', err.message, 'error');
    syncRoleSwitch();
  }
}

function setupRoleSwitch(){
  const wrap = document.getElementById('profileRoleSwitch');
  if(!wrap) return;
  wrap.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-role]');
    if(!btn || btn.disabled) return;
    switchRole(btn.dataset.role);
  });
  syncRoleSwitch();
}

/* ---------- Хедер: состояние входа ---------- */
function applyAuthUI(){
  const headerRight = document.querySelector('.header-right');
  const mobileMenu = document.getElementById('mobileMenu');
  if(!headerRight) return;

  document.querySelectorAll('[data-auth-control]').forEach(el=>el.remove());
  document.querySelectorAll('.header .btn-login, .header [data-guest-action="login"]').forEach(el=>el.remove());

  const badge = document.getElementById('userLevelBadge');

  if(currentUser){
    const isClient = currentUser.role === 'client';
    if(isClient){
      if(badge) badge.style.display = 'none';
    } else if(badge){
      badge.style.display = '';
      badge.textContent = currentUser.level;
      badge.classList.add('fct-'+faceitTier(currentUser.level));
      badge.href = 'profile.html';
      badge.title = 'Мой профиль';
    } else {
      const link = document.createElement('a');
      link.id = 'userLevelBadge';
      link.className = 'badge lvl-badge md fct-'+faceitTier(currentUser.level);
      link.href = 'profile.html';
      link.title = 'Мой профиль';
      link.setAttribute('aria-label', 'Мой профиль');
      link.textContent = currentUser.level;
      headerRight.insertBefore(link, headerRight.firstChild);
    }

    if(mobileMenu){
      const out = document.createElement('button');
      out.type = 'button';
      out.className = 'btn btn-ghost';
      out.style.marginTop = '.5rem';
      out.dataset.authControl = 'logout';
      out.innerHTML = '<i data-lucide="log-out" class="icon"></i>Выйти';
      out.addEventListener('click', ()=>{ mobileMenu.classList.remove('open'); logoutUser(); });
      mobileMenu.appendChild(out);
    }

    const quick = document.querySelector('.quick-links');
    if(quick){
      const out = document.createElement('button');
      out.type = 'button';
      out.className = 'quick-link';
      out.dataset.authControl = 'logout';
      out.innerHTML = '<i data-lucide="log-out" class="icon"></i>Выйти из аккаунта';
      out.addEventListener('click', logoutUser);
      quick.appendChild(out);
    }
  } else {
    if(badge) badge.style.display = 'none';

    const onLoginPage = !!document.getElementById('loginForm');
    if(!onLoginPage){
      const login = document.createElement('a');
      login.className = 'btn btn-ghost btn-sm btn-login';
      login.href = 'login.html';
      login.dataset.authControl = 'login';
      login.textContent = 'Войти';
      const themeBtn = document.getElementById('themeToggle');
      headerRight.insertBefore(login, themeBtn || null);

      if(mobileMenu){
        const mob = document.createElement('a');
        mob.className = 'btn btn-ghost';
        mob.href = 'login.html';
        mob.dataset.authControl = 'login-mobile';
        mob.style.marginTop = '.5rem';
        mob.innerHTML = '<i data-lucide="log-in" class="icon"></i>Войти';
        mobileMenu.appendChild(mob);
      }
    }
  }

  const cta = document.querySelector('.cta-actions a:first-child');
  if(cta){
    if(currentUser){
      cta.href = 'profile.html';
      cta.innerHTML = '<i data-lucide="user" class="icon" style="width:1.25rem;height:1.25rem"></i>Мой профиль';
    } else {
      cta.href = 'register.html';
      cta.innerHTML = '<i data-lucide="user-plus" class="icon" style="width:1.25rem;height:1.25rem"></i>Создать профиль';
    }
  }

  const ctaSecondary = document.querySelector('.cta-actions a:nth-child(2)');
  if(ctaSecondary){
    if(currentUser){
      ctaSecondary.href = 'projects.html';
      ctaSecondary.innerHTML = '<i data-lucide="file-text" class="icon" style="width:1.25rem;height:1.25rem"></i>Смотреть заказы';
    } else {
      ctaSecondary.href = 'login.html';
      ctaSecondary.innerHTML = '<i data-lucide="log-in" class="icon" style="width:1.25rem;height:1.25rem"></i>Войти';
    }
  }

  // Форма входа в футере: только для гостей и только когда на странице нет отдельной формы входа
  const footerLogin = document.getElementById('footerLoginForm');
  if(footerLogin){
    const hide = !!currentUser || !API_MODE || !!document.getElementById('loginForm');
    footerLogin.classList.toggle('hidden', hide);
  }

  icons();
}

/* ---------- Демо-уведомление ---------- */
function showDemoNotice(){
  if(document.querySelector('.demo-notice')) return;
  const el = document.createElement('div');
  el.className = 'demo-notice';
  el.innerHTML = '<i data-lucide="database" class="icon"></i>' +
    '<div><strong>Демо-режим.</strong> Сервер с базой данных не запущен, изменения не сохраняются. ' +
    'Запустите <code>node server.js</code> и откройте <a href="http://localhost:3000">localhost:3000</a>.</div>';
  document.body.insertBefore(el, document.body.firstChild);
  icons();
}

/* ---------- Рендер: статы платформы ---------- */
function renderStats(){
  const grid = document.getElementById('statsGrid');
  if(!grid) return;
  const items = [
    {label:'Специалистов', value: fmt(platformStats.totalSpecialists), icon:'users'},
    {label:'Активных заказов', value: fmt(platformStats.activeProjects), icon:'file-text'},
    {label:'Заказов выполнено', value: fmt(platformStats.completedProjects), icon:'check-circle-2'},
    {label:'Выплачено', value: formatMoney(platformStats.totalEarnings), icon:'wallet'}
  ];
  grid.innerHTML = items.map(s=>(
    '<div class="stat-card"><div class="stat-icon"><i data-lucide="'+s.icon+'" class="icon"></i></div>'+
    '<div class="stat-value mono">'+s.value+'</div><div class="stat-label">'+s.label+'</div></div>'
  )).join('');
}

/* ---------- Рендер: карточка профиля на главной ---------- */
function renderProfile(){
  const card = document.getElementById('profileCard');
  if(!card) return;

  if(!currentUser){
    card.innerHTML = (
      '<div class="card profile-card profile-card-guest">' +
        '<div class="profile-head">' +
          '<span class="label"><i data-lucide="user" class="icon" style="width:1rem;height:1rem"></i>Ваш профиль</span>' +
        '</div>' +
        '<div class="guest-profile-icon"><i data-lucide="user-round" class="icon"></i></div>' +
        '<h3>Вы ещё не вошли</h3>' +
        '<p class="guest-profile-text">Войдите или создайте аккаунт, чтобы видеть свой уровень, отклики, достижения и отзывы.</p>' +
        '<div class="guest-profile-actions">' +
          '<a class="btn btn-primary" href="login.html"><i data-lucide="log-in" class="icon" style="width:1rem;height:1rem"></i>Войти</a>' +
          '<a class="btn btn-ghost" href="register.html">Регистрация</a>' +
        '</div>' +
      '</div>'
    );
    icons();
    return;
  }

  const u = currentUser;
  const isClient = u.role === 'client';
  const myProjects = projects.filter(p => p.isMine || p.clientName === u.name);
  const icon = isClient ? 'briefcase' : (specIconMap[u.specialization] || 'user');
  const stats = isClient
    ? [
        {icon:'file-text', label:'Заказов', value:myProjects.length},
        {icon:'unlock', label:'Открытых', value:myProjects.filter(p=>p.status === 'open').length},
        {icon:'users', label:'Откликов', value:myProjects.reduce((s,p)=>s+(Number(p.applicantsCount)||0),0)},
        {icon:'wallet', label:'Бюджет', value:formatMoney(myProjects.reduce((s,p)=>s+(Number(p.budget)||0),0))}
      ]
    : [
        {icon:'trending-up', label:'Ранг', value:(u.rank ? '#'+u.rank : '—')},
        {icon:'check-circle-2', label:'Заказов', value:u.completedProjects},
        {icon:'star', label:'Рейтинг', value:Number(u.rating).toFixed(2)},
        {icon:'wallet', label:'Заработано', value:formatMoney(u.earnings)}
      ];
  card.innerHTML = (
    '<a class="card profile-card frpg-edge-top frpg-glow-hover" href="profile.html" aria-label="Открыть личный профиль">'+
      '<div class="profile-head">'+
        '<span class="label"><i data-lucide="user" class="icon" style="width:1rem;height:1rem"></i>Ваш профиль</span>'+
        (isClient
          ? '<span class="badge role-badge">Заказчик</span>'
          : '<span class="badge lvl-badge md solid fct-'+faceitTier(u.level)+'">'+u.level+'</span>')+
      '</div>'+
      '<div class="profile-top">'+
        '<div class="avatar lg '+esc(u.grad)+'">'+esc(u.avatarInitials)+'</div>'+
        '<div>'+
          '<h3>'+esc(u.name)+'</h3>'+
          '<div class="handle">'+esc(u.handle)+'</div>'+
          '<span class="spec-chip"><i data-lucide="'+icon+'" class="icon"></i>'+esc(isClient ? 'Заказчик' : (u.specialization || 'Специалист'))+'</span>'+
        '</div>'+
      '</div>'+
      (isClient ? '' :
        '<div class="progress">'+
          '<div class="progress-head"><span>До следующего уровня</span><span class="mono">'+fmt(u.xp)+' / '+fmt(u.xpToNextLevel)+'</span></div>'+
          '<div class="progress-track fct-'+faceitTier(u.level)+'"><div class="progress-fill" style="width:'+Math.min(100, Math.round((u.xp||0)/Math.max(1,u.xpToNextLevel)*100))+'%"></div></div>'+
        '</div>')+
      '<div class="stats-4">'+stats.map(s=>(
        '<div class="stat-box"><i data-lucide="'+s.icon+'" class="icon"></i><div class="v mono">'+s.value+'</div><div class="l">'+s.label+'</div></div>'
      )).join('')+'</div>'+
      '<div class="profile-open">Открыть профиль<i data-lucide="chevron-right" class="icon"></i></div>'+
    '</a>'
  );
  icons();
}

/* ---------- Рендер: категории ---------- */
function renderCategories(){
  const grid = document.getElementById('categoriesGrid');
  if(!grid) return;
  const total = document.getElementById('catTotal');
  if(total) total.textContent = categories.reduce((s,c)=>s+(Number(c.projectsCount)||0),0).toLocaleString('ru-RU')+' заказов';
  grid.innerHTML = categories.map(c=>(
    '<a class="cat-btn" href="projects.html">'+
      '<div class="cat-icon"><i data-lucide="'+esc(c.icon)+'" class="icon"></i></div>'+
      '<span class="cat-name">'+esc(c.name)+'</span>'+
      '<span class="cat-count">'+c.projectsCount+' заказов</span>'+
    '</a>'
  )).join('');
}

/* ---------- Рендер: заказы ---------- */
function projectButton(p){
  const guest = !currentUser;
  const locked = !guest && currentUser.level < p.requiredLevel;
  const applied = !guest && !!p.applied;

  if(applied){
    return '<button class="proj-cta done" type="button" data-pid="'+esc(p.id)+'" data-state="applied" disabled>'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="check" class="icon" style="width:1rem;height:1rem"></i>Отклик отправлен</span>'+
    '</button>';
  }
  if(!guest && p.isMine){
    return '<button class="proj-cta done" type="button" data-pid="'+esc(p.id)+'" data-state="mine" disabled>'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="user" class="icon" style="width:1rem;height:1rem"></i>Ваш заказ</span>'+
    '</button>';
  }
  if(guest){
    return '<button class="proj-cta locked" type="button" data-pid="'+esc(p.id)+'" data-state="guest">'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="log-in" class="icon" style="width:1rem;height:1rem"></i>Войти, чтобы откликнуться</span>'+
    '</button>';
  }
  if(locked){
    return '<button class="proj-cta locked" type="button" data-pid="'+esc(p.id)+'" data-state="locked">'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="lock" class="icon" style="width:1rem;height:1rem"></i>Требуется ур. '+p.requiredLevel+'</span>'+
    '</button>';
  }
  return '<button class="proj-cta ok" type="button" data-pid="'+esc(p.id)+'" data-state="ok">'+
    '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="chevron-right" class="icon" style="width:1rem;height:1rem"></i>Откликнуться</span>'+
    '<i data-lucide="chevron-right" class="icon" style="width:1rem;height:1rem"></i>'+
  '</button>';
}

function projectCardHTML(p, options){
  options = options || {};
  const tags = (p.tags || []).slice(0,4).map(t=>'<span class="tag">'+esc(t)+'</span>').join('');
  return (
    '<article class="proj-card frpg-glow-hover">'+
      '<div class="proj-meta-top"><span class="tag tag-primary">'+esc(p.category)+'</span><span>'+timeAgo(p.postedAt)+'</span></div>'+
      '<h3 class="proj-title">'+esc(p.title)+'</h3>'+
      '<p class="proj-desc">'+esc(p.description)+'</p>'+
      '<div class="proj-tags">'+tags+'</div>'+
      '<div class="proj-budget"><i data-lucide="wallet" class="icon"></i><span class="mono">'+formatMoney(p.budget)+'</span></div>'+
      '<div class="proj-meta-bottom">'+
        starsHTML(p.difficulty)+
        '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="users" class="icon" style="width:.875rem;height:.875rem"></i>'+p.applicantsCount+'</span>'+
        '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="clock" class="icon" style="width:.875rem;height:.875rem"></i>'+p.deadlineDays+' дн.</span>'+
      '</div>'+
      (options.guest
        ? '<button class="proj-cta locked" type="button" data-guest-cta="order">'+
            '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="lock" class="icon" style="width:1rem;height:1rem"></i>Войти, чтобы откликнуться</span>'+
          '</button>'
        : projectButton(p))+
    '</article>'
  );
}

function bindProjectActions(root){
  const scope = root || document;
  scope.querySelectorAll('.proj-cta[data-pid]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const p = projects.find(x=>String(x.id) === btn.dataset.pid);
      if(p) applyToProject(p, btn);
    });
  });
}

function renderProjects(){
  const grid = document.getElementById('projectsGrid');
  if(!grid) return;
  const list = filterAndSortProjects();
  grid.innerHTML = list.map(p=>projectCardHTML(p)).join('');
  bindProjectActions(grid);
  icons();
  updateProjectFilterTags();
}

function initProjectFilters(){
  const tagSel = document.getElementById('projectTagFilter');
  const priceMinInp = document.getElementById('projectPriceMinFilter');
  const priceMaxInp = document.getElementById('projectPriceFilter');
  const dateSel = document.getElementById('projectDateFilter');
  const sortSel = document.getElementById('projectSortFilter');
  const resetBtn = document.getElementById('resetProjectFilters');
  if(!tagSel || !priceMinInp || !priceMaxInp || !dateSel || !sortSel || !resetBtn) return;

  // Уникальные теги из всех проектов
  const tags = new Set();
  projects.forEach(p=> (p.tags || []).forEach(t=>tags.add(t)));
  const tagOptions = ['<option value="">Все теги</option>'] +
    [...tags].sort().map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
  tagSel.innerHTML = tagOptions;
  tagSel.value = projectFilters.tag;

  const apply = ()=>{
    projectFilters.tag = tagSel.value;
    projectFilters.priceMin = priceMinInp.value;
    projectFilters.priceMax = priceMaxInp.value;
    projectFilters.date = dateSel.value;
    projectFilters.sort = sortSel.value;
    renderProjects();
  };
  tagSel.addEventListener('change', apply);
  priceMinInp.addEventListener('input', apply);
  priceMaxInp.addEventListener('input', apply);
  dateSel.addEventListener('change', apply);
  sortSel.addEventListener('change', apply);
  resetBtn.addEventListener('click', ()=>{
    projectFilters = { tag: '', priceMin: '', priceMax: '', date: '', sort: 'new' };
    tagSel.value = ''; priceMinInp.value = ''; priceMaxInp.value = ''; dateSel.value = ''; sortSel.value = 'new';
    renderProjects();
  });
}

function updateProjectFilterTags(){
  const tagSel = document.getElementById('projectTagFilter');
  if(!tagSel) return;
  tagSel.value = projectFilters.tag;
}

function parsePriceRange(range){
  if(!range) return null;
  const parts = range.split('-').map(Number);
  if(parts.length === 2) return { min: parts[0], max: parts[1] };
  if(parts.length === 1) return { min: parts[0], max: Infinity };
  return null;
}

function filterAndSortProjects(){
  let list = [...projects];

  // Тег
  if(projectFilters.tag){
    list = list.filter(p=> (p.tags || []).includes(projectFilters.tag));
  }

  // Бюджет (от и до)
  const minBudget = Number(projectFilters.priceMin);
  const maxBudget = Number(projectFilters.priceMax);
  if(Number.isFinite(minBudget) || Number.isFinite(maxBudget)){
    list = list.filter(p=>{
      const b = Number(p.budget) || 0;
      if(Number.isFinite(minBudget) && b < minBudget) return false;
      if(Number.isFinite(maxBudget) && b > maxBudget) return false;
      return true;
    });
  }

  // Дата
  if(projectFilters.date){
    const days = Number(projectFilters.date);
    const cutoff = Date.now() - days * 86400000;
    list = list.filter(p=> new Date(p.postedAt).getTime() >= cutoff);
  }

  // Сортировка
  if(projectFilters.sort === 'new'){
    list.sort((a,b)=> new Date(b.postedAt) - new Date(a.postedAt));
  } else if(projectFilters.sort === 'old'){
    list.sort((a,b)=> new Date(a.postedAt) - new Date(b.postedAt));
  } else if(projectFilters.sort === 'budget-desc'){
    list.sort((a,b)=> Number(b.budget) - Number(a.budget));
  } else if(projectFilters.sort === 'budget-asc'){
    list.sort((a,b)=> Number(a.budget) - Number(b.budget));
  }

  return list;
}

async function applyToProject(p, btn){
  if(!requireAuth('Войдите, чтобы откликаться на заказы.')) return;

  if(currentUser.level < p.requiredLevel){
    toast('Заказ недоступен', 'Требуется уровень '+p.requiredLevel+'. Повысьте уровень и возвращайтесь.', 'error');
    return;
  }
  if(p.applied){
    toast('Отклик уже отправлен', 'Этот заказ уже в списке ваших откликов.', 'info');
    return;
  }

  if(!API_MODE){
    p.applied = true;
    p.applicantsCount = (p.applicantsCount || 0) + 1;
    toast('Отклик отправлен', '«'+p.title+'» добавлен в список ваших откликов.');
    renderProjects();
    return;
  }

  btn.disabled = true;
  try {
    const res = await api('/api/applications', { method:'POST', body:{ projectId: p.id } });
    p.applied = true;
    p.applicantsCount = res.applicantsCount;
    toast('Отклик отправлен', '«'+p.title+'» добавлен в список ваших откликов.');
    await refreshData();
  } catch (err) {
    btn.disabled = false;
    toast('Не удалось откликнуться', err.message, 'error');
    if(err.status === 401) setTimeout(()=>{ location.href = loginUrl(); }, 900);
  }
}

/* ---------- Рендер: специалисты ---------- */
function specialistCardHTML(s, options){
  options = options || {};
  const icon = specIconMap[s.specialization] || 'user';
  const cta = options.guest
    ? '<button class="spec-cta locked" type="button" data-guest-cta="specialist"><i data-lucide="lock" class="icon" style="width:1rem;height:1rem"></i>Написать — после входа</button>'
    : '<button class="spec-cta" type="button" data-sid="'+esc(s.id)+'"><i data-lucide="message-square" class="icon" style="width:1rem;height:1rem"></i>Написать</button>';
  return (
    '<article class="spec-card frpg-glow-hover">'+
      '<div class="spec-top">'+
        '<div class="spec-avatar-wrap">'+
          '<div class="spec-avatar '+esc(s.grad)+'">'+esc(s.avatarInitials)+'</div>'+
          (s.isOnline?'<span class="spec-online"></span>':'')+
        '</div>'+
        '<div class="spec-info">'+
          '<div class="spec-name-row"><span class="spec-name">'+esc(s.name)+'</span><span class="badge lvl-badge sm fct-'+faceitTier(s.level)+'">'+s.level+'</span></div>'+
          '<div class="spec-handle">'+esc(s.handle)+'</div>'+
          '<span class="spec-role"><i data-lucide="'+icon+'" class="icon"></i>'+esc(s.specialization || 'Специалист')+'</span>'+
        '</div>'+
        '<span class="spec-rank">#'+s.rank+'</span>'+
      '</div>'+
      '<div class="spec-rating">'+
        '<span class="stars-icon"><i data-lucide="star" class="icon"></i>'+Number(s.rating).toFixed(2)+'</span>'+
        '<span class="reviews">'+s.reviewsCount+' отзывов</span>'+
      '</div>'+
      '<p class="spec-bio">'+esc(s.bio || 'Специалист пока не заполнил описание.')+'</p>'+
      '<div class="spec-skills">'+(s.skills || []).slice(0,4).map(sk=>'<span class="tag">'+esc(sk.name)+'</span>').join('')+'</div>'+
      '<div class="spec-stats">'+
        '<div class="spec-stat"><i data-lucide="check-circle-2" class="icon emerald"></i><span class="v mono">'+s.completedProjects+'</span><span class="l">заказов</span></div>'+
        '<div class="spec-stat"><i data-lucide="wallet" class="icon primary"></i><span class="v mono">'+formatMoney(s.earnings)+'</span></div>'+
      '</div>'+
      cta+
    '</article>'
  );
}

function renderSpecialists(){
  const grid = document.getElementById('specialistsGrid');
  if(!grid) return;
  grid.innerHTML = specialists.map(s=>specialistCardHTML(s)).join('');
  grid.querySelectorAll('.spec-cta[data-sid]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const s = specialists.find(x=>String(x.id) === btn.dataset.sid);
      if(!s) return;
      if(!requireAuth('Войдите, чтобы написать специалисту.')) return;
      openMessageModal(s);
    });
  });
  icons();
}

/* ---------- Рендер: достижения ---------- */
function renderAchievements(){
  const grid = document.getElementById('achievementsGrid');
  if(!grid) return;
  grid.innerHTML = achievements.map(a=>(
    '<div class="ach-card frpg-glow-hover">'+
      '<div class="ach-icon"><i data-lucide="'+esc(a.icon)+'" class="icon"></i></div>'+
      '<div>'+
        '<div class="ach-name">'+esc(a.name)+'</div>'+
        '<p class="ach-desc">'+esc(a.description)+'</p>'+
        '<div class="ach-count"><i data-lucide="award" class="icon"></i>Получили <span class="num">'+fmt(a.unlockedCount)+'</span> специалистов</div>'+
      '</div>'+
    '</div>'
  )).join('');
  icons();
}

/* ---------- Рендер: страница профиля ---------- */
function renderProfilePage(){
  const page = document.getElementById('profilePage');
  if(!page) return;
  if(!currentUser) return;

  const u = currentUser;
  const isClient = u.role === 'client';
  const myProjects = projects
    .filter(p => p.isMine || p.clientName === u.name)
    .sort((a,b)=> new Date(b.postedAt) - new Date(a.postedAt));
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  };
  const toggle = (id, hide) => {
    const el = document.getElementById(id);
    if(el) el.classList.toggle('hidden', hide);
  };
  const joinedLabel = new Date(u.joinedAt).toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });

  toggle('profileLevel', isClient);
  toggle('profileLevelInline', isClient);
  ['profileXpPanel', 'profileSkillsPanel', 'profileAchievementsPanel', 'profileReviewsPanel']
    .forEach(id=>toggle(id, isClient));
  toggle('profileClientOrdersPanel', !isClient);
  toggle('profileResponseItem', isClient);
  toggle('profileRoleBadge', !isClient);

  const avatar = document.getElementById('profileAvatar');
  if(avatar){ avatar.textContent = u.avatarInitials; avatar.className = 'avatar xl ' + u.grad; }

  setText('profileName', u.name);
  if(!isClient){ 
    setText('profileLevel', u.level);
    setText('profileLevelInline', u.level);
    ['userLevelBadge','profileLevel','profileLevelInline'].forEach(id=>{
      const el = document.getElementById(id);
      if(el) el.classList.add('fct-'+faceitTier(u.level));
    });
  }
  setText('profileHandle', (u.handle || '') + ' · ' + (isClient ? 'Заказчик' : (u.specialization || 'Специалист')));
  setText('profileBioFull', u.bio || 'Пока без описания.');
  setText('profileLocation', u.city || 'Город не указан');
  setText('profileJoined', 'На платформе с ' + joinedLabel);

  if(isClient){
    setText('profileOnTime', 'Заказов размещено: ' + myProjects.length);
  } else {
    setText('profileResponse', 'Отвечает за ~' + u.responseTime);
    setText('profileOnTime', u.completedOnTime + ' из ' + u.completedProjects + ' заказов в срок');
    setText('profileXpText', fmt(u.xp) + ' / ' + fmt(u.xpToNextLevel) + ' XP');
    setText('profileNextLevel', 'До уровня ' + (u.level + 1) + ' — ' + fmt(Math.max(0, u.xpToNextLevel - u.xp)) + ' XP');

    const fill = document.getElementById('profileXpFill');
    const track = document.getElementById('profileXpTrack');
    if(track) track.classList.add('fct-'+faceitTier(u.level));
    if(fill) fill.style.width = Math.min(100, Math.round((u.xp||0) / Math.max(1,u.xpToNextLevel) * 100)) + '%';
  }

  const statBoxes = isClient
    ? [
        {icon:'file-text', label:'Всего заказов', value:myProjects.length},
        {icon:'unlock', label:'Открытых', value:myProjects.filter(p=>p.status === 'open').length},
        {icon:'users', label:'Откликов', value:myProjects.reduce((s,p)=>s+(Number(p.applicantsCount)||0),0)},
        {icon:'wallet', label:'Бюджет', value:formatMoney(myProjects.reduce((s,p)=>s+(Number(p.budget)||0),0))}
      ]
    : [
        {icon:'trending-up', label:'Ранг', value:(u.rank ? '#'+u.rank : '—')},
        {icon:'check-circle-2', label:'Заказов', value:u.completedProjects},
        {icon:'star', label:'Рейтинг', value:Number(u.rating).toFixed(2)},
        {icon:'wallet', label:'Заработано', value:formatMoney(u.earnings)}
      ];
  const statsEl = document.getElementById('profileStats');
  if(statsEl) statsEl.innerHTML = statBoxes.map(s=>(
    '<div class="stat-box"><i data-lucide="'+s.icon+'" class="icon"></i><div class="v mono">'+s.value+'</div><div class="l">'+s.label+'</div></div>'
  )).join('');

  if(isClient){
    setText('profileOrdersCount', myProjects.length ? myProjects.length + ' ' + plural(myProjects.length, 'заказ', 'заказа', 'заказов') : '');
    const ordersEl = document.getElementById('profileOrders');
    if(ordersEl){
      ordersEl.innerHTML = myProjects.length
        ? myProjects.map(p=>(
            '<article class="app-card">'+
              '<div class="app-card-main">'+
                '<div class="app-card-head">'+
                  '<h3>'+esc(p.title)+'</h3>'+
                  '<span class="app-status"><i data-lucide="circle-dot" class="icon"></i>'+(p.status === 'open' ? 'Открыт' : 'Закрыт')+'</span>'+
                '</div>'+
                '<div class="app-meta">'+
                  '<span><i data-lucide="folder" class="icon"></i>'+esc(p.category)+'</span>'+
                  '<span><i data-lucide="calendar" class="icon"></i>'+timeAgo(p.postedAt)+'</span>'+
                  '<span><i data-lucide="clock" class="icon"></i>срок '+p.deadlineDays+' дн.</span>'+
                  '<span><i data-lucide="users" class="icon"></i>'+p.applicantsCount+' '+plural(p.applicantsCount, 'отклик', 'отклика', 'откликов')+'</span>'+
                '</div>'+
              '</div>'+
              '<div class="app-card-side">'+
                '<span class="app-budget mono">'+formatMoney(p.budget)+'</span>'+
                '<a class="btn btn-ghost btn-sm" href="projects.html">К заказам</a>'+
              '</div>'+
            '</article>'
          )).join('')
        : '<div class="empty-state">'+
            '<div class="empty-state-icon"><i data-lucide="file-text" class="icon"></i></div>'+
            '<h3>Заказов пока нет</h3>'+
            '<p>Опишите задачу, укажите бюджет и срок — специалисты откликнутся.</p>'+
            '<button class="btn btn-primary" type="button" data-client-new-project><i data-lucide="plus" class="icon"></i>Разместить заказ</button>'+
          '</div>';
      ordersEl.querySelectorAll('[data-client-new-project]').forEach(btn=>{
        btn.addEventListener('click', openProjectModal);
      });
    }
  } else {
    const skillList = u.skills || [];
    const skillsEl = document.getElementById('profileSkills');
    if(skillsEl){
      if(skillList.length){
        /* Пагинация: по 3 навыка на страницу, от высокого уровня к низкому */
        const sorted = skillList.slice().sort((a, b)=>(Number(b.level)||0) - (Number(a.level)||0));
        const pages = [];
        for(let i=0;i<sorted.length;i+=3) pages.push(sorted.slice(i, i+3));
        skillsEl.innerHTML = pages.map((page, i)=>(
          '<div class="skill-page'+(i===0?' active':'')+'">'+page.map(sk=>{
            const lvl = Math.max(1, Math.min(10, Math.round(Number(sk.level) || 1))); /* максимум 10 */
            const tier = lvl; /* шкала навыка уже 1–10 — тир совпадает с уровнем */
            return '<div class="skill-level">'+
              '<div class="skill-ring fct-'+tier+'" style="--p:'+(lvl*10)+'%">'+
                '<span class="skill-ring-num">'+lvl+'</span>'+
              '</div>'+
              '<span class="tag tag-primary skill-tag">'+esc(sk.name)+'</span>'+
            '</div>';
          }).join('')+'</div>'
        )).join('');
        const label = document.getElementById('skillsPageLabel');
        if(label) label.textContent = '1 / '+pages.length;
      } else {
        skillsEl.innerHTML = '<p class="empty-note">Навыки не выбраны. <a href="services.html">Добавьте навыки и уровни</a>.</p>';
        const label = document.getElementById('skillsPageLabel');
        if(label) label.textContent = '';
      }
      icons();
    }
    setText('profileSkillsCount', skillList.length ? skillList.length + ' ' + plural(skillList.length, 'навык', 'навыка', 'навыков') : '');

    const unlocked = u.unlockedAchievements || [];
    const achEl = document.getElementById('profileAchievements');
    if(achEl) achEl.innerHTML = achievements.map(a=>{
      const ok = unlocked.includes(a.id);
      return (
        '<div class="ach-mini'+(ok?'':' locked')+'">'+
          '<div class="ach-mini-icon"><i data-lucide="'+(ok?esc(a.icon):'lock')+'" class="icon"></i></div>'+
          '<div><div class="ach-mini-name">'+esc(a.name)+'</div><div class="ach-mini-desc">'+esc(a.description)+'</div></div>'+
        '</div>'
      );
    }).join('');
    setText('profileAchievementsCount', unlocked.length + ' из ' + achievements.length);

    setText('profileReviewsCount', u.reviewsCount + ' отзывов');
    const reviewsEl = document.getElementById('profileReviews');
    if(reviewsEl){
      reviewsEl.innerHTML = reviews.length
        ? reviews.map(r=>(
            '<div class="review">'+
              '<div class="review-head"><span class="review-author">'+esc(r.author)+'</span><span class="review-date">'+timeAgo(r.date)+'</span></div>'+
              '<div class="review-project">'+esc(r.project)+'</div>'+
              '<div class="review-stars">'+'<i data-lucide="star" class="icon"></i>'.repeat(r.rating)+'</div>'+
              '<p class="review-text">'+esc(r.text)+'</p>'+
            '</div>'
          )).join('')
        : '<p class="empty-note">Отзывов пока нет. Выполните первый заказ, чтобы получить отзыв.</p>';
    }
  }

  const actionsEl = document.getElementById('profileActions');
  if(actionsEl){
    actionsEl.innerHTML = isClient
      ? '<a href="services-catalog.html"><i data-lucide="briefcase" class="icon"></i>Просмотреть список услуг</a>'+
        '<a href="projects.html"><i data-lucide="file-text" class="icon"></i>Разместить заказ</a>'
      : '<a href="projects.html"><i data-lucide="file-text" class="icon"></i>Просмотреть каталог заказов</a>'+
        '<a href="applications.html"><i data-lucide="send" class="icon"></i>Мои отклики</a>'+
        '<a href="services.html"><i data-lucide="briefcase" class="icon"></i>Мои услуги</a>';
  }

  const online = document.querySelector('.online-dot');
  if(online) online.style.display = u.isOnline ? '' : 'none';

  syncRoleSwitch();

  icons();
}

/* ---------- Рендер: гостевая страница ---------- */
function renderGuestPage(){
  const ordersEl = document.getElementById('guestOrders');
  const specsEl = document.getElementById('guestSpecialists');
  if(!ordersEl && !specsEl) return;
  const guest = !currentUser;

  if(ordersEl){
    const latest = [...projects]
      .sort((a,b)=> new Date(b.postedAt) - new Date(a.postedAt))
      .slice(0,3);
    ordersEl.innerHTML = latest.map(p=>projectCardHTML(p, { guest })).join('');
    if(!guest) bindProjectActions(ordersEl);
  }

  if(specsEl){
    const top = [...specialists].sort((a,b)=>a.rank-b.rank).slice(0,3);
    specsEl.innerHTML = top.map(s=>specialistCardHTML(s, { guest })).join('');
    specsEl.querySelectorAll('.spec-cta[data-sid]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const s = specialists.find(x=>String(x.id) === btn.dataset.sid);
        if(!s) return;
        if(!requireAuth('Войдите, чтобы написать специалисту.')) return;
        openMessageModal(s);
      });
    });
  }
  icons();
}

/* ---------- Рендер: каталог услуг ---------- */
function renderServiceOffers(){
  const grid = document.getElementById('serviceOffers');
  if(!grid) return;
  const list = filterAndSortServices();

  const countEl = document.getElementById('serviceOffersCount');
  if(countEl){
    countEl.textContent = list.length
      ? list.length + ' ' + plural(list.length, 'услуга', 'услуги', 'услуг') + ' в каталоге'
      : '';
  }

  if(!list.length){
    grid.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1">'+
        '<div class="empty-state-icon"><i data-lucide="briefcase" class="icon"></i></div>'+
        '<h3>Услуг пока нет</h3>'+
        '<p>Попробуйте изменить фильтры или загляните в каталог заказов.</p>'+
        '<a class="btn btn-primary" href="projects.html"><i data-lucide="file-text" class="icon"></i>К заказам</a>'+
      '</div>';
    icons();
    return;
  }

  grid.innerHTML = list.map(o=>(
    '<article class="offer-card frpg-glow-hover">'+
      '<div class="offer-top">'+
        '<span class="tag tag-primary">Услуга</span>'+
        '<span class="offer-price mono">'+formatMoney(o.price)+'</span>'+
      '</div>'+
      '<h3 class="offer-title">'+esc(o.title)+'</h3>'+
      '<p class="offer-desc">'+esc(o.description)+'</p>'+
      (o.tags && o.tags.length ? '<div class="offer-tags">'+o.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>' : '')+
      '<div class="offer-meta">'+
        '<span><i data-lucide="clock" class="icon"></i>'+o.deliveryDays+' дн.</span>'+
        '<span><i data-lucide="star" class="icon"></i>'+Number(o.rating || 0).toFixed(2)+'</span>'+
      '</div>'+
      '<div class="offer-author">'+
        '<div class="avatar sm '+esc(o.grad)+'">'+esc(o.initials)+'</div>'+
        '<div class="offer-author-info">'+
          '<span class="offer-author-name">'+esc(o.userName)+'</span>'+
          '<span class="offer-author-role">'+esc(o.specialization || 'Специалист')+' · ур. '+esc(o.level)+'</span>'+
        '</div>'+
      '</div>'+
      '<button class="btn btn-ghost btn-sm btn-block" type="button" data-offer-user="'+esc(o.userId)+'">'+
        '<i data-lucide="message-square" class="icon"></i>'+(currentUser ? 'Написать специалисту' : 'Написать — после входа')+
      '</button>'+
    '</article>'
  )).join('');

  grid.querySelectorAll('[data-offer-user]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      if(!requireAuth('Войдите, чтобы написать специалисту.')) return;
      const offer = list.find(o=>String(o.userId) === btn.dataset.offerUser);
      if(!offer) return;
      const spec = specialists.find(s=>String(s.id) === String(offer.userId)) || {
        id: offer.userId,
        name: offer.userName,
        specialization: offer.specialization
      };
      openMessageModal(spec);
    });
  });

  icons();
  updateServiceFilterSpecs();
}

function initServiceFilters(){
  const specSel = document.getElementById('serviceSpecFilter');
  const tagSel = document.getElementById('serviceTagFilter');
  const searchInp = document.getElementById('serviceSearchFilter');
  const exactChk = document.getElementById('serviceExactFilter');
  const priceSel = document.getElementById('servicePriceFilter');
  const dateSel = document.getElementById('serviceDateFilter');
  const sortSel = document.getElementById('serviceSortFilter');
  const resetBtn = document.getElementById('resetServiceFilters');
  if(!specSel || !tagSel || !searchInp || !exactChk || !priceSel || !dateSel || !sortSel || !resetBtn) return;

  // Уникальные специализации и теги из каталога услуг
  const specs = new Set();
  const tags = new Set();
  serviceOffers.forEach(o=>{
    if(o.specialization) specs.add(o.specialization);
    (o.tags || []).forEach(t=>tags.add(t));
  });
  const specOptions = ['<option value="">Все специализации</option>'] +
    [...specs].sort().map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('');
  const tagOptions = ['<option value="">Все теги</option>'] +
    [...tags].sort().map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
  specSel.innerHTML = specOptions;
  tagSel.innerHTML = tagOptions;
  specSel.value = serviceFilters.spec;
  tagSel.value = serviceFilters.tags;
  searchInp.value = serviceFilters.search;
  exactChk.checked = serviceFilters.exact;

  const apply = ()=>{
    serviceFilters.spec = specSel.value;
    serviceFilters.tags = tagSel.value;
    serviceFilters.search = searchInp.value;
    serviceFilters.exact = exactChk.checked;
    serviceFilters.price = priceSel.value;
    serviceFilters.date = dateSel.value;
    serviceFilters.sort = sortSel.value;
    renderServiceOffers();
  };
  specSel.addEventListener('change', apply);
  tagSel.addEventListener('change', apply);
  searchInp.addEventListener('input', apply);
  exactChk.addEventListener('change', apply);
  priceSel.addEventListener('change', apply);
  dateSel.addEventListener('change', apply);
  sortSel.addEventListener('change', apply);
  resetBtn.addEventListener('click', ()=>{
    serviceFilters = { spec: '', price: '', date: '', sort: 'new', search: '', exact: false, tags: '' };
    specSel.value = ''; tagSel.value = ''; searchInp.value = ''; exactChk.checked = false;
    priceSel.value = ''; dateSel.value = ''; sortSel.value = 'new';
    renderServiceOffers();
  });
}

function updateServiceFilterSpecs(){
  const specSel = document.getElementById('serviceSpecFilter');
  if(!specSel) return;
  specSel.value = serviceFilters.spec;
  const tagSel = document.getElementById('serviceTagFilter');
  if(tagSel) tagSel.value = serviceFilters.tags;
  const searchInp = document.getElementById('serviceSearchFilter');
  if(searchInp) searchInp.value = serviceFilters.search;
  const exactChk = document.getElementById('serviceExactFilter');
  if(exactChk) exactChk.checked = serviceFilters.exact;
}

function filterAndSortServices(){
  let list = [...serviceOffers];

  // Специализация
  if(serviceFilters.spec){
    list = list.filter(o=> o.specialization === serviceFilters.spec);
  }

  // Теги
  if(serviceFilters.tags){
    list = list.filter(o=> (o.tags || []).includes(serviceFilters.tags));
  }

  // Поиск
  if(serviceFilters.search){
    const q = serviceFilters.exact ? serviceFilters.search : serviceFilters.search.toLowerCase();
    list = list.filter(o=>{
      const title = o.title || '';
      const desc = o.description || '';
      const tags = (o.tags || []).join(' ');
      if(serviceFilters.exact){
        return title === q || desc === q || tags === q;
      }
      const haystack = (title + ' ' + desc + ' ' + tags).toLowerCase();
      return haystack.includes(q);
    });
  }

  // Цена
  const pr = parsePriceRange(serviceFilters.price);
  if(pr){
    list = list.filter(o=> o.price >= pr.min && o.price <= pr.max);
  }

  // Дата создания (если есть)
  if(serviceFilters.date){
    const days = Number(serviceFilters.date);
    const cutoff = Date.now() - days * 86400000;
    list = list.filter(o=> o.createdAt ? new Date(o.createdAt).getTime() >= cutoff : true);
  }

  // Сортировка
  if(serviceFilters.sort === 'new'){
    list.sort((a,b)=> (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0));
  } else if(serviceFilters.sort === 'price-asc'){
    list.sort((a,b)=> oPrice(a) - oPrice(b));
  } else if(serviceFilters.sort === 'price-desc'){
    list.sort((a,b)=> oPrice(b) - oPrice(a));
  }

  return list;
}

function oPrice(o){ return Number(o.price) || 0; }

/* ---------- Рендер: страница регистрации ---------- */
function renderRegisterPage(){
  const statsEl = document.getElementById('authStats');
  if(!statsEl) return;
  const items = [
    {label:'Специалистов', value: fmt(platformStats.totalSpecialists), icon:'users'},
    {label:'Заказов', value: fmt(platformStats.activeProjects), icon:'file-text'}
  ];
  statsEl.innerHTML = items.map(s=>(
    '<div class="stat-box"><i data-lucide="'+s.icon+'" class="icon"></i><div class="v mono">'+s.value+'</div><div class="l">'+s.label+'</div></div>'
  )).join('');
  icons();
}

/* ---------- Рендер: мои отклики ---------- */
function applicationCardHTML(a){
  return (
    '<article class="app-card">'+
      '<div class="app-card-main">'+
        '<div class="app-card-head">'+
          '<h3>'+esc(a.title)+'</h3>'+
          '<span class="app-status"><i data-lucide="check" class="icon"></i>Отклик отправлен</span>'+
        '</div>'+
        '<div class="app-meta">'+
          '<span><i data-lucide="folder" class="icon"></i>'+esc(a.category)+'</span>'+
          '<span><i data-lucide="calendar" class="icon"></i>'+timeAgo(a.createdAt)+'</span>'+
          '<span><i data-lucide="clock" class="icon"></i>срок '+a.deadlineDays+' дн.</span>'+
        '</div>'+
      '</div>'+
      '<div class="app-card-side">'+
        '<span class="app-budget mono">'+formatMoney(a.budget)+'</span>'+
        '<a class="btn btn-ghost btn-sm" href="projects.html">К заказам</a>'+
      '</div>'+
    '</article>'
  );
}

function renderApplicationsPage(){
  const listEl = document.getElementById('applicationsList');
  if(!listEl) return;
  const countEl = document.getElementById('applicationsCount');
  if(countEl) countEl.textContent = myApplications.length ? 'Всего: ' + myApplications.length : '';
  listEl.innerHTML = myApplications.length
    ? myApplications.map(applicationCardHTML).join('')
    : '<div class="empty-state">'+
        '<div class="empty-state-icon"><i data-lucide="send" class="icon"></i></div>'+
        '<h3>Откликов пока нет</h3>'+
        '<p>Найдите подходящий заказ и откликнитесь — он появится здесь.</p>'+
        '<a class="btn btn-primary" href="projects.html"><i data-lucide="file-text" class="icon"></i>Просмотреть каталог заказов</a>'+
      '</div>';
  icons();
}

/* ---------- Рендер: мои услуги ---------- */
function serviceCardHTML(s){
  return (
    '<article class="service-card">'+
      '<div class="service-card-head">'+
        '<h3>'+esc(s.title)+'</h3>'+
        '<button class="icon-btn" type="button" data-service-delete="'+esc(s.id)+'" aria-label="Удалить услугу" title="Удалить услугу">'+
          '<i data-lucide="trash-2" class="icon"></i>'+
        '</button>'+
      '</div>'+
      '<p class="service-desc">'+esc(s.description)+'</p>'+
      '<div class="service-meta">'+
        '<span class="service-price mono">'+formatMoney(s.price)+'</span>'+
        '<span class="service-days"><i data-lucide="clock" class="icon"></i>'+s.deliveryDays+' дн.</span>'+
      '</div>'+
    '</article>'
  );
}

function renderServicesPage(){
  const listEl = document.getElementById('servicesList');
  if(!listEl) return;
  const countEl = document.getElementById('servicesCount');
  if(countEl) countEl.textContent = myServices.length ? 'Всего: ' + myServices.length : '';
  listEl.innerHTML = myServices.length
    ? '<div class="services-grid">'+myServices.map(serviceCardHTML).join('')+'</div>'
    : '<div class="empty-state">'+
        '<div class="empty-state-icon"><i data-lucide="briefcase" class="icon"></i></div>'+
        '<h3>Услуг пока нет</h3>'+
        '<p>Опишите, что вы делаете, укажите цену и срок — заказчики увидят ваши услуги.</p>'+
        '<button class="btn btn-primary" type="button" data-add-service><i data-lucide="plus" class="icon"></i>Добавить услугу</button>'+
      '</div>';
  renderSkillEditor();
  icons();
}

function renderSkillEditor(){
  const box = document.getElementById('skillEditor');
  if(!box) return;
  const mine = new Map(((currentUser && currentUser.skills) || []).map(s=>[s.id, Math.max(1, Number(s.level) || 1)]));
  box.innerHTML = skills.map(sk=>{
    const checked = mine.has(sk.id);
    const lvl = checked ? mine.get(sk.id) : 1;
    return '<label class="skill-editor-row">'+
      '<input type="checkbox" name="skill" value="'+esc(sk.id)+'"'+(checked?' checked':'')+' />'+
      '<span class="skill-editor-name">'+esc(sk.name)+'</span>'+
      '<input type="number" class="skill-level-input" min="1" max="10" step="1" value="'+lvl+'"'+(checked?'':' disabled')+' aria-label="Уровень навыка '+esc(sk.name)+'" />'+
    '</label>';
  }).join('');
  const counter = document.getElementById('skillEditorCount');
  if(counter) counter.textContent = mine.size + ' из 12';
  box.querySelectorAll('.skill-editor-row input[type="checkbox"]').forEach(cb=>{
    cb.addEventListener('change', ()=>{
      const row = cb.closest('.skill-editor-row');
      const levelInput = row.querySelector('.skill-level-input');
      levelInput.disabled = !cb.checked;
      if(!cb.checked) levelInput.value = 1;
      const picked = box.querySelectorAll('input[type="checkbox"]:checked').length;
      if(counter) counter.textContent = picked + ' из 12';
    });
  });
  icons();
}

function renderAll(){
  renderStats();
  renderProfile();
  renderCategories();
  renderProjects();
  renderSpecialists();
  renderAchievements();
  renderProfilePage();
  renderApplicationsPage();
  renderServicesPage();
  renderGuestPage();
  renderServiceOffers();
  renderRegisterPage();
}

/* ---------- Модальные окна ---------- */
function closeModal(){
  const root = document.getElementById('modalRoot');
  if(root) root.innerHTML = '';
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', modalKeydown);
}
function modalKeydown(e){
  if(e.key === 'Escape') closeModal();
}
function openModal(opts){
  closeModal();
  let root = document.getElementById('modalRoot');
  if(!root){
    root = document.createElement('div');
    root.id = 'modalRoot';
    document.body.appendChild(root);
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = (
    '<div class="modal '+(opts.wide?'modal-wide':'')+'" role="dialog" aria-modal="true" aria-labelledby="modalTitle">'+
      '<div class="modal-head">'+
        '<div>'+
          '<h2 id="modalTitle"></h2>'+
          (opts.subtitle ? '<p class="modal-subtitle"></p>' : '')+
        '</div>'+
        '<button type="button" class="modal-close" data-modal-close aria-label="Закрыть"><i data-lucide="x" class="icon"></i></button>'+
      '</div>'+
      '<form class="modal-form" novalidate>'+
        '<div class="modal-body"></div>'+
        '<div class="modal-error hidden" role="alert"></div>'+
        '<div class="modal-foot">'+
          '<button type="button" class="btn btn-ghost" data-modal-close>Отмена</button>'+
          '<button type="submit" class="btn btn-primary">'+esc(opts.submitText || 'Сохранить')+'</button>'+
        '</div>'+
      '</form>'+
    '</div>'
  );
  overlay.querySelector('#modalTitle').textContent = opts.title;
  if(opts.subtitle) overlay.querySelector('.modal-subtitle').textContent = opts.subtitle;
  overlay.querySelector('.modal-body').innerHTML = opts.body;
  root.appendChild(overlay);
  document.body.classList.add('modal-open');

  overlay.addEventListener('mousedown', (e)=>{ if(e.target === overlay) closeModal(); });
  overlay.querySelectorAll('[data-modal-close]').forEach(b=>b.addEventListener('click', closeModal));

  const form = overlay.querySelector('.modal-form');
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const errEl = overlay.querySelector('.modal-error');
    const label = btn.textContent;
    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = 'Отправка...';
    try {
      await opts.onSubmit(new FormData(form), form);
      closeModal();
    } catch (err) {
      errEl.textContent = err.message || 'Не удалось сохранить. Попробуйте ещё раз.';
      errEl.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  document.addEventListener('keydown', modalKeydown);
  icons();
  const first = overlay.querySelector('input:not([type="hidden"]), textarea, select');
  if(first) first.focus({ preventScroll: true });
}

function formValue(formData, name){
  const v = formData.get(name);
  return v === null ? '' : String(v).trim();
}

function openMessageModal(specialist){
  openModal({
    title: 'Написать специалисту',
    subtitle: specialist.name + ' · ' + (specialist.specialization || 'специалист'),
    submitText: 'Отправить сообщение',
    body:
      '<label class="field">'+
        '<span class="field-label">Сообщение</span>'+
        '<textarea name="text" rows="5" maxlength="2000" placeholder="Здравствуйте! Хочу обсудить заказ..." required></textarea>'+
      '</label>'+
      '<p class="modal-hint">Сообщение сохранится в базе и будет доступно специалисту во входящих.</p>',
    onSubmit: async (fd)=>{
      const text = formValue(fd, 'text');
      if(text.length < 1) throw new Error('Введите сообщение.');
      if(!API_MODE){
        toast('Сообщение отправлено', specialist.name + ' получил ваше сообщение. Ответ придёт в чат.');
        return;
      }
      await api('/api/messages', { method:'POST', body:{ toUserId: specialist.id, text } });
      toast('Сообщение отправлено', specialist.name + ' получил ваше сообщение.');
    }
  });
}

function openProjectModal(){
  const catOptions = categories.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  const difficultyOptions = [1,2,3,4,5].map(n=>'<option value="'+n+'"'+(n===3?' selected':'')+'>'+n+' — '+['очень просто','просто','средне','сложно','очень сложно'][n-1]+'</option>').join('');
  openModal({
    title: 'Разместить заказ',
    subtitle: 'Заказ появится в каталоге и в вашем профиле.',
    submitText: 'Опубликовать заказ',
    wide: true,
    body:
      '<div class="modal-grid">'+
        '<label class="field modal-field-full"><span class="field-label">Название заказа</span>'+
          '<input name="title" maxlength="120" placeholder="Например: Доработать лендинг" required /></label>'+
        '<label class="field"><span class="field-label">Категория</span>'+
          '<select name="category">'+catOptions+'</select></label>'+
        '<label class="field"><span class="field-label">Бюджет, ₽</span>'+
          '<input name="budget" type="number" min="1000" max="100000000" step="1000" placeholder="50000" required /></label>'+
        '<label class="field"><span class="field-label">Срок, дней</span>'+
          '<input name="deadlineDays" type="number" min="1" max="365" placeholder="14" required /></label>'+
        '<label class="field"><span class="field-label">Сложность</span>'+
          '<select name="difficulty">'+difficultyOptions+'</select></label>'+
        '<label class="field modal-field-full"><span class="field-label">Навыки (через запятую)</span>'+
          '<input name="tags" maxlength="160" placeholder="React, TypeScript" /></label>'+
        '<label class="field modal-field-full"><span class="field-label">Описание</span>'+
          '<textarea name="description" rows="5" maxlength="1200" placeholder="Что нужно сделать, какие требования и ожидания..." required></textarea></label>'+
      '</div>'+
      '<p class="modal-hint">Требуемый уровень рассчитывается автоматически: сложность × 10.</p>',
    onSubmit: async (fd)=>{
      const payload = {
        title: formValue(fd, 'title'),
        description: formValue(fd, 'description'),
        category: formValue(fd, 'category'),
        budget: Number(formValue(fd, 'budget')),
        deadlineDays: Number(formValue(fd, 'deadlineDays')),
        difficulty: Number(formValue(fd, 'difficulty')),
        tags: formValue(fd, 'tags').split(',').map(t=>t.trim()).filter(Boolean)
      };
      if(payload.title.length < 5) throw new Error('Название — минимум 5 символов.');
      if(payload.description.length < 20) throw new Error('Описание — минимум 20 символов.');
      if(!Number.isFinite(payload.budget) || payload.budget < 100) throw new Error('Укажите бюджет от 100 ₽.');
      if(!Number.isFinite(payload.deadlineDays) || payload.deadlineDays < 1) throw new Error('Укажите срок в днях.');

      if(!API_MODE){
        projects.unshift({
          id:'p'+Date.now(), title:payload.title, description:payload.description,
          clientName:currentUser ? currentUser.name : 'Вы',
          category:payload.category, budget:payload.budget, difficulty:payload.difficulty,
          applicantsCount:0, deadlineDays:payload.deadlineDays,
          tags:payload.tags, postedAt:new Date().toISOString(),
          requiredLevel:payload.difficulty*10,
          isMine: !!(currentUser && currentUser.role === 'client')
        });
        platformStats.activeProjects += 1;
        renderProjects();
        renderGuestPage();
        renderStats();
        toast('Заказ опубликован', '«'+payload.title+'» появился в каталоге.');
        return;
      }

      await api('/api/projects', { method:'POST', body:payload });
      toast('Заказ опубликован', '«'+payload.title+'» появился в каталоге.');
      await refreshData();
    }
  });
}

function openServiceModal(){
  if(!requireAuth('Войдите, чтобы добавить услугу.')) return;
  openModal({
    title: 'Новая услуга',
    subtitle: 'Услуга появится на странице «Мои услуги».',
    submitText: 'Добавить услугу',
    wide: true,
    body:
      '<div class="modal-grid">'+
        '<label class="field modal-field-full"><span class="field-label">Название</span>'+
          '<input name="title" maxlength="100" placeholder="Лендинг под ключ" required /></label>'+
        '<label class="field"><span class="field-label">Цена, ₽</span>'+
          '<input name="price" type="number" min="500" step="500" placeholder="65000" required /></label>'+
        '<label class="field"><span class="field-label">Срок, дней</span>'+
          '<input name="deliveryDays" type="number" min="1" max="365" placeholder="10" required /></label>'+
        '<label class="field modal-field-full"><span class="field-label">Описание</span>'+
          '<textarea name="description" rows="4" maxlength="600" placeholder="Что входит в услугу, что получит заказчик" required></textarea></label>'+
      '</div>',
    onSubmit: async (fd)=>{
      const payload = {
        title: formValue(fd, 'title'),
        description: formValue(fd, 'description'),
        price: Number(formValue(fd, 'price')),
        deliveryDays: Number(formValue(fd, 'deliveryDays'))
      };
      if(payload.title.length < 5) throw new Error('Название — минимум 5 символов.');
      if(payload.description.length < 10) throw new Error('Описание — минимум 10 символов.');
      if(!Number.isFinite(payload.price) || payload.price < 50) throw new Error('Цена — минимум 50 ₽.');
      if(!Number.isFinite(payload.deliveryDays) || payload.deliveryDays < 1) throw new Error('Срок — минимум 1 день.');

      if(!API_MODE){
        myServices = [{ id:'local-' + Date.now(), ...payload }, ...myServices];
        renderServicesPage();
        toast('Услуга добавлена', 'Демо-режим: изменения не сохранятся.', 'info');
        return;
      }
      const res = await api('/api/services', { method:'POST', body: payload });
      if(res && Array.isArray(res.services)) myServices = res.services;
      renderServicesPage();
      toast('Услуга добавлена', '«'+payload.title+'» появилась в списке.');
    }
  });
}

async function deleteMyService(id){
  const service = myServices.find(s=>String(s.id) === String(id));
  if(!service) return;
  if(!confirm('Удалить услугу «' + service.title + '»?')) return;
  if(!API_MODE){
    myServices = myServices.filter(s=>String(s.id) !== String(id));
    renderServicesPage();
    toast('Услуга удалена', 'Демо-режим: изменения не сохранятся.', 'info');
    return;
  }
  try {
    const res = await api('/api/services/' + encodeURIComponent(id), { method:'DELETE' });
    if(res && Array.isArray(res.services)) myServices = res.services;
    renderServicesPage();
    toast('Услуга удалена', '«'+service.title+'» больше не показывается заказчикам.');
  } catch (err) {
    toast('Не удалось удалить', err.message, 'error');
  }
}

async function saveSkillLevels(){
  if(!currentUser) return;
  const box = document.getElementById('skillEditor');
  const btn = document.getElementById('saveSkillsBtn');
  if(!box) return;

  const chosen = [];
  box.querySelectorAll('.skill-editor-row').forEach(row=>{
    const cb = row.querySelector('input[type="checkbox"]');
    if(!cb || !cb.checked) return;
    const levelInput = row.querySelector('.skill-level-input');
    const level = Math.max(1, Math.min(10, Number(levelInput.value) || 1));
    chosen.push({ id: cb.value, level });
  });
  if(chosen.length > 12){
    toast('Слишком много навыков', 'Выберите не больше 12 навыков.', 'error');
    return;
  }

  if(!API_MODE){
    currentUser.skills = chosen.map(x=>{
      const base = skills.find(s=>s.id === x.id) || { id:x.id, name:x.id };
      return Object.assign({}, base, { level:x.level });
    });
    renderProfilePage();
    renderSkillEditor();
    toast('Навыки обновлены', 'Демо-режим: изменения не сохранятся.', 'info');
    return;
  }

  const label = btn ? btn.innerHTML : '';
  if(btn){ btn.disabled = true; btn.textContent = 'Сохраняем...'; }
  try {
    const res = await api('/api/me', { method:'PATCH', body:{ skills: chosen } });
    if(res && res.user) currentUser = res.user;
    toast('Навыки сохранены', chosen.length ? 'Уровни обновлены в профиле.' : 'Список навыков очищен.');
    renderProfilePage();
    renderSkillEditor();
  } catch (err) {
    toast('Не удалось сохранить', err.message, 'error');
  } finally {
    if(btn){ btn.disabled = false; btn.innerHTML = label; icons(); }
  }
}

function setupServicesPage(){
  document.addEventListener('click', (e)=>{
    const add = e.target.closest('#addServiceBtn, [data-add-service]');
    if(add){
      e.preventDefault();
      openServiceModal();
      return;
    }
    const del = e.target.closest('[data-service-delete]');
    if(del){
      e.preventDefault();
      deleteMyService(del.getAttribute('data-service-delete'));
    }
  });

  const saveBtn = document.getElementById('saveSkillsBtn');
  if(saveBtn) saveBtn.addEventListener('click', saveSkillLevels);
}

/* ---------- Гостевые действия ---------- */
function setupGuestActions(){
  document.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-guest-cta], [data-guest-action]');
    if(!el) return;
    e.preventDefault();
    const key = el.getAttribute('data-guest-cta') || el.getAttribute('data-guest-action');
    const mobileMenu = document.getElementById('mobileMenu');
    if(mobileMenu) mobileMenu.classList.remove('open');

    if(key === 'order'){
      location.href = currentUser ? 'projects.html' : loginUrl('projects.html');
      return;
    }
    if(key === 'specialist'){
      location.href = currentUser ? 'specialists.html' : loginUrl('specialists.html');
      return;
    }
    if(key === 'login'){
      location.href = loginUrl();
      return;
    }
    if(key === 'register'){
      location.href = 'register.html';
    }
  });
}

/* ---------- Регистрация ---------- */
function passwordLevel(value){
  if(!value) return 0;
  let score = 0;
  if(value.length >= 8) score++;
  if(value.length >= 12) score++;
  if(/[A-ZА-ЯЁ]/.test(value) && /[a-zа-яё]/.test(value)) score++;
  if(/\d/.test(value) && /[^A-Za-zА-Яа-яЁё0-9\s]/.test(value)) score++;
  return Math.min(3, Math.max(1, score));
}
function isValidEmail(value){
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
function isValidNick(value){
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]{2,19}$/.test(value);
}

function setupRegisterForm(){
  const form = document.getElementById('registerForm');
  if(!form) return;

  const firstNameField = document.getElementById('firstNameField');
  const lastNameField = document.getElementById('lastNameField');
  const nickField = document.getElementById('nickField');
  const emailField = document.getElementById('emailField');
  const passwordField = document.getElementById('passwordField');
  const termsField = document.getElementById('termsField');
  const firstNameInput = document.getElementById('regFirstName');
  const lastNameInput = document.getElementById('regLastName');
  const nickInput = document.getElementById('regNick');
  const emailInput = document.getElementById('regEmail');
  const passwordInput = document.getElementById('regPassword');
  const termsInput = document.getElementById('regTerms');
  const pwToggle = document.getElementById('pwToggle');
  const pwMeter = document.getElementById('pwMeter');
  const pwHint = document.getElementById('pwHint');
  const submit = document.getElementById('registerSubmit');
  const success = document.getElementById('registerSuccess');
  const successText = document.getElementById('registerSuccessText');

  const pwHints = {
    0: ['Используйте 8+ символов, цифры и заглавные буквы.', ''],
    1: ['Слабый пароль — добавьте цифры и заглавные буквы.', 'weak'],
    2: ['Средний пароль — можно надёжнее.', 'medium'],
    3: ['Надёжный пароль.', 'strong']
  };

  form.querySelectorAll('.role-option input').forEach(input=>{
    input.addEventListener('change', ()=>{
      form.querySelectorAll('.role-option').forEach(opt=>{
        opt.classList.toggle('active', opt.querySelector('input').checked);
      });
    });
  });

  if(pwToggle && passwordInput){
    pwToggle.addEventListener('click', ()=>{
      const show = passwordInput.type === 'password';
      passwordInput.type = show ? 'text' : 'password';
      const icon = document.getElementById('pwToggleIcon') || pwToggle.querySelector('svg');
      if(icon) icon.setAttribute('data-lucide', show ? 'eye-off' : 'eye');
      pwToggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
      icons();
    });
  }

  if(passwordInput && pwMeter && pwHint){
    passwordInput.addEventListener('input', ()=>{
      const level = passwordLevel(passwordInput.value);
      pwMeter.setAttribute('data-level', level);
      const hint = pwHints[level];
      pwHint.textContent = hint[0];
      pwHint.className = 'pw-hint' + (hint[1] ? ' ' + hint[1] : '');
      if(passwordInput.value.length >= 8){
        passwordField.classList.remove('invalid');
        passwordInput.removeAttribute('aria-invalid');
      }
    });
  }

  [
    [firstNameInput, firstNameField, v => v.trim().length >= 2],
    [lastNameInput, lastNameField, v => v.trim().length >= 2],
    [nickInput, nickField, v => isValidNick(v.trim().replace(/^@+/, ''))]
  ].forEach(([input, field, check])=>{
    if(!input) return;
    input.addEventListener('input', ()=>{
      if(check(input.value)){
        field.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
      }
    });
  });
  if(emailInput) emailInput.addEventListener('input', ()=>{
    if(isValidEmail(emailInput.value.trim())){
      emailField.classList.remove('invalid');
      emailInput.removeAttribute('aria-invalid');
    }
  });
  if(termsInput) termsInput.addEventListener('change', ()=>{
    if(termsInput.checked){
      termsField.classList.remove('invalid');
      termsInput.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const nickname = nickInput.value.trim().replace(/^@+/, '');
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    const okFirstName = firstName.length >= 2;
    const okLastName = lastName.length >= 2;
    const okNick = isValidNick(nickname);
    const okEmail = isValidEmail(email);
    const okPassword = password.length >= 8;
    const okTerms = termsInput.checked;

    firstNameField.classList.toggle('invalid', !okFirstName);
    lastNameField.classList.toggle('invalid', !okLastName);
    nickField.classList.toggle('invalid', !okNick);
    emailField.classList.toggle('invalid', !okEmail);
    passwordField.classList.toggle('invalid', !okPassword);
    termsField.classList.toggle('invalid', !okTerms);

    [
      [firstNameInput, okFirstName], [lastNameInput, okLastName], [nickInput, okNick],
      [emailInput, okEmail], [passwordInput, okPassword], [termsInput, okTerms]
    ].forEach(([input, ok])=>{
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    });

    if(!okFirstName || !okLastName || !okNick || !okEmail || !okPassword || !okTerms){
      const first = [
        [okFirstName, firstNameInput], [okLastName, lastNameInput], [okNick, nickInput],
        [okEmail, emailInput], [okPassword, passwordInput], [okTerms, termsInput]
      ].find(x=>!x[0]);
      if(first) first[1].focus();
      toast('Проверьте форму', 'Некоторые поля заполнены неверно.', 'error');
      return;
    }

    const roleInput = form.querySelector('input[name="role"]:checked');
    const role = roleInput ? roleInput.value : 'specialist';
    const label = submit ? submit.innerHTML : '';

    if(API_MODE){
      if(submit){ submit.disabled = true; submit.textContent = 'Создаём аккаунт...'; }
      try {
        const data = await api('/api/register', { method:'POST', body:{ firstName, lastName, nickname, email, password, role, terms:true } });
        applyBootstrap(data);
        applyAuthUI();
        renderAll();
      } catch (err) {
        if(submit){ submit.disabled = false; submit.innerHTML = label; }
        if(/ник/i.test(err.message)){
          nickField.classList.add('invalid');
          nickInput.setAttribute('aria-invalid', 'true');
          nickInput.focus();
        } else if(err.status === 409 || /email/i.test(err.message)){
          emailField.classList.add('invalid');
          emailInput.setAttribute('aria-invalid', 'true');
          emailInput.focus();
        }
        toast('Не удалось создать аккаунт', err.message, 'error');
        return;
      }
    }

    if(successText){
      successText.textContent = role === 'client'
        ? 'Добро пожаловать, ' + firstName + '! Теперь можно размещать заказы и искать специалистов.'
        : 'Добро пожаловать, ' + firstName + '! Теперь можно откликаться на заказы и расти в уровне.';
    }
    const formBlock = document.getElementById('authFormBlock');
    if(formBlock) formBlock.classList.add('hidden');
    else form.classList.add('hidden');
    if(success) success.classList.remove('hidden');
    toast('Аккаунт создан', 'Добро пожаловать на FreelanceRPG, ' + firstName + '!');
    icons();
    if(success){
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior:'smooth', block:'center' });
    }
  });
}

/* ---------- Вход ---------- */
function setupLoginForm(){
  const form = document.getElementById('loginForm');
  if(!form) return;

  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const errorBox = document.getElementById('loginError');
  const submit = document.getElementById('loginSubmit');
  const demoBtn = document.getElementById('demoLoginBtn');
  const demoClientBtn = document.getElementById('demoClientLoginBtn');

  const fillDemo = (email, password)=>{
    emailInput.value = email;
    passwordInput.value = password;
    emailInput.dispatchEvent(new Event('input', { bubbles:true }));
    passwordInput.dispatchEvent(new Event('input', { bubbles:true }));
    form.requestSubmit();
  };

  const showError = (message)=>{
    if(errorBox){ errorBox.textContent = message; errorBox.classList.remove('hidden'); }
    toast('Не удалось войти', message, 'error');
  };

  const pwToggle = document.getElementById('loginPwToggle');
  if(pwToggle){
    pwToggle.addEventListener('click', ()=>{
      const show = passwordInput.type === 'password';
      passwordInput.type = show ? 'text' : 'password';
      const icon = document.getElementById('loginPwIcon') || pwToggle.querySelector('svg');
      if(icon) icon.setAttribute('data-lucide', show ? 'eye-off' : 'eye');
      pwToggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
      icons();
    });
  }

  [emailInput, passwordInput].forEach(input=>{
    if(!input) return;
    input.addEventListener('input', ()=>{
      input.classList.remove('invalid');
      const field = input.closest('.field');
      if(field) field.classList.remove('invalid');
      if(errorBox) errorBox.classList.add('hidden');
    });
  });

  if(demoBtn){
    demoBtn.addEventListener('click', ()=>{
      fillDemo('demo@freelancerpg.ru', 'demo1234');
    });
  }

  if(demoClientBtn){
    demoClientBtn.addEventListener('click', ()=>{
      fillDemo('client@freelancerpg.ru', 'client1234');
    });
  }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if(errorBox) errorBox.classList.add('hidden');

    if(!isValidEmail(email)){ showError('Введите корректный email.'); emailInput.focus(); return; }
    if(password.length < 1){ showError('Введите пароль.'); passwordInput.focus(); return; }

    if(!API_MODE){
      toast('Демо-режим', 'Сервер не запущен. Выполните node server.js и откройте localhost:3000.', 'info');
      return;
    }

    const label = submit.innerHTML;
    submit.disabled = true;
    submit.textContent = 'Входим...';
    try {
      const data = await api('/api/login', { method:'POST', body:{ email, password } });
      applyBootstrap(data);
      toast('Добро пожаловать', data.user ? data.user.name : 'Вы вошли в аккаунт.');
      location.href = nextParam() || 'profile.html';
    } catch (err) {
      submit.disabled = false;
      submit.innerHTML = label;
      showError(err.message);
    }
  });
}

/* ---------- Вход из футера ---------- */
function setupFooterLogin(){
  const form = document.getElementById('footerLoginForm');
  if(!form) return;
  // На странице уже есть полноценная форма входа — футерная не нужна
  if(document.getElementById('loginForm')) return;
  if(!API_MODE) return;

  const emailInput = document.getElementById('footerLoginEmail');
  const passwordInput = document.getElementById('footerLoginPassword');
  const errorBox = document.getElementById('footerLoginError');
  const submit = form.querySelector('button[type="submit"]');
  if(!emailInput || !passwordInput) return;

  const showError = (message)=>{
    if(errorBox){ errorBox.textContent = message; errorBox.classList.remove('hidden'); }
  };

  [emailInput, passwordInput].forEach(input=>{
    input.addEventListener('input', ()=>{
      input.classList.remove('invalid');
      if(errorBox) errorBox.classList.add('hidden');
    });
  });

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if(errorBox) errorBox.classList.add('hidden');
    [emailInput, passwordInput].forEach(input=>{
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
    });

    if(!isValidEmail(email)){
      emailInput.classList.add('invalid');
      emailInput.setAttribute('aria-invalid', 'true');
      showError('Введите корректный email.');
      emailInput.focus();
      return;
    }
    if(password.length < 1){
      passwordInput.classList.add('invalid');
      passwordInput.setAttribute('aria-invalid', 'true');
      showError('Введите пароль.');
      passwordInput.focus();
      return;
    }

    const label = submit ? submit.innerHTML : '';
    if(submit){ submit.disabled = true; submit.textContent = 'Входим...'; }
    try {
      const data = await api('/api/login', { method:'POST', body:{ email, password } });
      applyBootstrap(data);
      applyAuthUI();
      toast('Добро пожаловать', data.user ? data.user.name : 'Вы вошли в аккаунт.');

      const target = nextParam();
      if(target) location.href = target;
      else if(document.getElementById('registerForm')) location.href = 'profile.html';
      else location.reload();
    } catch (err) {
      showError(err.message);
      if(submit){ submit.disabled = false; submit.innerHTML = label; }
    }
  });
}

/* ---------- Тема ---------- */
function applyTheme(theme){
  const html = document.documentElement;
  if(theme==='dark') html.classList.add('dark');
  else html.classList.remove('dark');
  const iconEl = document.getElementById('themeIcon');
  if(iconEl) iconEl.setAttribute('data-lucide', theme==='dark' ? 'sun' : 'moon');
  icons();
  try { localStorage.setItem('frpg-theme', theme); } catch(e){}
}
function toggleTheme(){
  const isDark = document.documentElement.classList.contains('dark');
  applyTheme(isDark ? 'light' : 'dark');
}

/* ---------- Навигация / меню ---------- */
function setupNav(){
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if(menuBtn && mobileMenu){
    menuBtn.addEventListener('click', ()=>mobileMenu.classList.toggle('open'));
    mobileMenu.querySelectorAll('a').forEach(a=>{
      a.addEventListener('click', ()=>mobileMenu.classList.remove('open'));
    });
  }

  const openProject = ()=>{
    if(mobileMenu) mobileMenu.classList.remove('open');
    if(!requireAuth('Войдите, чтобы разместить заказ.')) return;
    openProjectModal();
  };
  const newProject = document.getElementById('newProjectBtn');
  if(newProject) newProject.addEventListener('click', openProject);
  const newProjectMobile = document.getElementById('newProjectBtnMobile');
  if(newProjectMobile) newProjectMobile.addEventListener('click', openProject);

  const shareProfileBtn = document.getElementById('shareProfileBtn');
  if(shareProfileBtn) shareProfileBtn.addEventListener('click', ()=>{
    const done = ()=>toast('Ссылка скопирована', 'Теперь можно поделиться профилем.');
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(location.href).then(done, done);
    } else {
      done();
    }
  });
}

/* ---------- Роутер страниц ---------- */
async function route(){
  const path = location.pathname.split('/').pop();
  const name = path || 'index.html';

  applyAuthUI();

  if(name === 'project.html'){
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if(!id){
      toast('Заказ не указан', '', 'error');
      location.href = 'projects.html';
      return;
    }
    try {
      const project = await api(`/api/project?id=${id}`);
      renderProjectPage(project);
      const apps = await api(`/api/project/applications?projectId=${id}`);
      renderProjectApplications(apps.applications || []);
    } catch (e){
      toast('Не удалось загрузить заказ', e.message, 'error');
    }
    return;
  }

  if(name === 'specialist.html'){
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if(!id){
      toast('Специалист не указан', '', 'error');
      location.href = 'specialists.html';
      return;
    }
    try {
      const spec = specialists.find(s=>String(s.id) === String(id));
      if(!spec){
        throw new Error('Не найден в кэше');
      }
      renderSpecialistPage(spec);
    } catch(e){
      toast('Не удалось загрузить профиль', e.message, 'error');
    }
    return;
  }

  if(name === 'messages.html'){
    renderMessagesPage();
    return;
  }

  if(name === 'settings.html'){
    renderSettingsPage();
    return;
  }
}

/* ---------- Рендер: карточка заказа ---------- */
function renderProjectPage(p){
  const page = document.getElementById('projectPage');
  if(!page) return;
  const el = (id,v)=>{ const e=document.getElementById(id); if(e) e.textContent = v; };
  el('projectTitle', p.title);
  el('projectDescription', p.description || 'Без описания.');
  el('projectMeta', `${p.category} · ${p.deadlineDays} дн. · сложность ${p.difficulty}`);
  el('projectBudget', formatMoney(p.budget));
  el('projectDeadline', `${p.deadlineDays} дн.`);
  el('projectLevel', `ур. ${p.requiredLevel}`);
  el('projectApplicants', p.applicantsCount);
  el('projectStatus', p.status === 'open' ? 'Открыт' : (p.status === 'closed' ? 'Закрыт' : 'Завершён'));
  el('projectClient', p.clientName ? p.clientName : '—');

  const tagsEl = document.getElementById('projectTags');
  if(tagsEl) tagsEl.innerHTML = (p.tags || []).map(t=>`<span class="tag">${esc(t)}</span>`).join('');

  const applyBtn = document.getElementById('projectApplyBtn');
  const clientLink = document.getElementById('projectClientLink');
  const appSection = document.getElementById('projectApplicationsSection');

  if(applyBtn){
    const guest = !currentUser;
    applyBtn.disabled = guest;
    applyBtn.onclick = ()=>{
      if(guest){ location.href = loginUrl('project.html?id=' + p.id); return; }
      applyToProject(p, applyBtn);
    };
    if(currentUser && currentUser.role === 'client' && p.author && String(p.author.id) === String(currentUser.id)){
      applyBtn.style.display = 'none';
    }
  }

  if(clientLink && p.author){
    clientLink.href = `messages.html?with=${p.author.id}`;
    clientLink.style.display = currentUser ? '' : 'none';
  }

  if(appSection){
    if(currentUser && currentUser.role === 'client' && p.author && String(p.author.id) === String(currentUser.id)){
      appSection.classList.remove('hidden');
    } else {
      appSection.classList.add('hidden');
    }
  }
}

function renderProjectApplications(list){
  const el = document.getElementById('projectApplicationsList');
  if(!el) return;
  el.innerHTML = list.length
    ? list.map(a=>(
        '<article class="app-card">'+
          '<div class="app-card-main">'+
            '<div class="app-card-head"><h3>'+esc(a.user.name)+'</h3><span class="app-status"><i data-lucide="user" class="icon"></i>ур. '+a.user.level+'</span></div>'+
            '<div class="app-meta">'+
              '<span><i data-lucide="star" class="icon"></i>'+Number(a.user.rating||0).toFixed(2)+'</span>'+
              '<span><i data-lucide="calendar" class="icon"></i>'+timeAgo(a.createdAt)+'</span>'+
            '</div>'+
            '<p style="margin-top:.5rem;opacity:.9;">'+esc(a.message||'Без комментария.')+'</p>'+
          '</div>'+
          '<div class="app-card-side">'+
            '<a class="btn btn-ghost btn-sm" href="specialist.html?id='+esc(a.user.id)+'">Профиль</a>'+
          '</div>'+
        '</article>'
      )).join('')
    : '<div class="empty-state"><p>Откликов пока нет.</p></div>';
  icons();
}

/* ---------- Рендер: публичный профиль специалиста ---------- */
function renderSpecialistPage(s){
  const page = document.getElementById('specialistPage');
  if(!page) return;
  const set=(id,v)=>{ const e=document.getElementById(id); if(e) e.textContent = v; };
  set('specName', s.name);
  set('specAvatar', s.avatarInitials || '??');
  set('specHandle', s.handle || '@user');
  set('specSpec', s.specialization || 'Специалист');
  set('specLevel', s.level);
  const onlineDot = document.getElementById('specOnline');
  if(onlineDot) onlineDot.style.display = s.isOnline ? '' : 'none';
  set('specBio', s.bio || 'Специалист пока не заполнил описание.');

  const statsEl = document.getElementById('specStats');
  if(statsEl){
    statsEl.innerHTML = [
      {icon:'check-circle-2', label:'Заказов', value:s.completedProjects},
      {icon:'star', label:'Рейтинг', value:Number(s.rating).toFixed(2)},
      {icon:'reviews', label:'Отзывов', value:s.reviewsCount},
      {icon:'wallet', label:'Заработано', value:formatMoney(s.earnings)}
    ].map(x=>`<div class="stat-box"><i data-lucide="${x.icon}" class="icon"></i><div class="v mono">${x.value}</div><div class="l">${x.label}</div></div>`).join('');
  }

  const skillsEl = document.getElementById('specSkills');
  if(skillsEl && s.skills){
    skillsEl.innerHTML = (s.skills || []).map(sk=>`
      <div class="skill-level">
        <div class="skill-ring fct-${Math.max(1,Math.min(10,Math.round(Number(sk.level||1))))}" style="--p:${Math.max(1,Math.min(10,Math.round(Number(sk.level||1))))*10}%">
          <span class="skill-ring-num">${sk.level}</span>
        </div>
        <span class="tag tag-primary skill-tag">${esc(sk.name)}</span>
      </div>
    `).join('');
  }

  const achEl = document.getElementById('specAchievements');
  if(achEl && s.unlockedAchievements){
    const unlocked = s.unlockedAchievements || [];
    achEl.innerHTML = achievements.map(a=>{
      const ok = unlocked.includes(a.id);
      return `<div class="ach-mini${ok?'':'locked'}"><div class="ach-mini-icon"><i data-lucide="${ok?esc(a.icon):'lock'}" class="icon"></i></div><div><div class="ach-mini-name">${esc(a.name)}</div><div class="ach-mini-desc">${esc(a.description)}</div></div></div>`;
    }).join('');
  }

  const btn = document.getElementById('specMessageBtn');
  if(btn){
    btn.disabled = !currentUser;
    btn.onclick = ()=>{
      if(!currentUser){ location.href = loginUrl('specialist.html?id=' + s.id); return; }
      location.href = `messages.html?with=${s.id}`;
    };
  }
  icons();
}

/* ---------- Рендер: чат ---------- */
let chatWith = null;
let chatInterval = null;

function renderMessagesPage(){
  const page = document.getElementById('messagesPage');
  if(!page) return;
  if(!currentUser){
    page.innerHTML = '<div class="empty-state"><h3>Войдите, чтобы писать сообщения.</h3><p>Откройте чат из профиля специалиста или заказчика.</p><a class="btn btn-primary" href="login.html">Войти</a></div>';
    return;
  }

  const usersEl = document.getElementById('chatUsers');
  const msgsEl = document.getElementById('chatMessages');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSendBtn');

  async function loadUsers(){
    try {
      const data = await api('/api/bootstrap');
      const specs = data.specialists || [];
      usersEl.innerHTML = specs.map(s=>`
        <div class="chat-user-item${chatWith===String(s.id)?' active':''}" data-id="${s.id}">
          <div>${s.name} <span style="opacity:.7;font-size:.875rem;">· ${s.specialization||'специалист'}</span></div>
          <span style="font-size:.75rem;">ур.${s.level}</span>
        </div>
      `).join('');
      usersEl.querySelectorAll('.chat-user-item').forEach(item=>{
        item.onclick = ()=>{
          chatWith = item.dataset.id;
          usersEl.querySelectorAll('.chat-user-item').forEach(x=>x.classList.remove('active'));
          item.classList.add('active');
          input.disabled = false;
          sendBtn.disabled = false;
          input.focus();
          loadMessages();
        };
      });
    } catch(e){
      usersEl.innerHTML = '<p style="opacity:.7;">Не удалось загрузить список.</p>';
    }
  }

  async function loadMessages(){
    if(!chatWith) return;
    try {
      const data = await api(`/api/messages?with=${chatWith}`);
      msgsEl.innerHTML = (data.messages || []).map(m=>{
        const me = String(m.fromId) === String(currentUser.id);
        return `<div class="chat-msg ${me?'me':'them'}"><div class="chat-msg-meta">${me?'Вы':(currentUser.name||'Собеседник')} · ${timeAgo(m.createdAt)}</div><div>${esc(m.text)}</div></div>`;
      }).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    } catch(e){
      msgsEl.innerHTML = '<p style="opacity:.7;">Не удалось загрузить сообщения.</p>';
    }
  }

  input.oninput = ()=>{ sendBtn.disabled = !input.value.trim(); };
  sendBtn.onclick = async ()=>{
    if(!chatWith || !input.value.trim()) return;
    try {
      await api('/api/messages', { method:'POST', body:{ toUserId: chatWith, text: input.value.trim() } });
      input.value = '';
      sendBtn.disabled = true;
      loadMessages();
    } catch(e){
      toast('Не удалось отправить', e.message, 'error');
    }
  };

  loadUsers();
  if(chatInterval) clearInterval(chatInterval);
  chatInterval = setInterval(loadMessages, 5000);
}

/* ---------- Рендер: настройки ---------- */
function renderSettingsPage(){
  const page = document.getElementById('settingsPage');
  if(!page) return;
  if(!currentUser){
    page.innerHTML = '<div class="empty-state"><h3>Войдите, чтобы открыть настройки.</h3><a class="btn btn-primary" href="login.html">Войти</a></div>';
    return;
  }

  const lvl = document.getElementById('setLevel');
  const xp = document.getElementById('setXP');
  const proj = document.getElementById('setProjects');
  const rate = document.getElementById('setRating');

  if(lvl) lvl.textContent = currentUser.level;
  if(xp) xp.textContent = currentUser.xp + ' / ' + currentUser.xpToNextLevel + ' XP';
  if(proj) proj.textContent = currentUser.completedProjects;
  if(rate) rate.textContent = Number(currentUser.rating || 0).toFixed(2);

  const nameInp = document.getElementById('setName');
  const nickInp = document.getElementById('setNick');
  const specInp = document.getElementById('setSpec');
  const cityInp = document.getElementById('setCity');
  const bioInp = document.getElementById('setBio');
  if(nameInp) nameInp.value = currentUser.name || '';
  if(nickInp) nickInp.value = (currentUser.handle || '').replace(/^@/,'');
  if(specInp) specInp.value = currentUser.specialization || '';
  if(cityInp) cityInp.value = currentUser.city || '';
  if(bioInp) bioInp.value = currentUser.bio || '';

  const profForm = document.getElementById('settingsProfileForm');
  if(profForm){
    profForm.onsubmit = async (e)=>{
      e.preventDefault();
      try {
        const res = await api('/api/me', { method:'PATCH', body:{
          name: nameInp.value.trim(),
          nickname: nickInp.value.trim(),
          specialization: specInp.value.trim(),
          city: cityInp.value.trim(),
          bio: bioInp.value.trim()
        }});
        if(res && res.user) currentUser = res.user;
        toast('Профиль обновлён', 'Данные сохранены.');
      } catch(err){
        toast('Не удалось сохранить', err.message, 'error');
      }
    };
  }

  const pwdForm = document.getElementById('settingsPasswordForm');
  if(pwdForm){
    pwdForm.onsubmit = async (e)=>{
      e.preventDefault();
      const oldPwd = document.getElementById('setOldPwd').value;
      const newPwd = document.getElementById('setNewPwd').value;
      const newPwd2 = document.getElementById('setNewPwd2').value;
      if(newPwd !== newPwd2){ toast('Пароли не совпадают', '', 'error'); return; }
      if(newPwd.length < 8){ toast('Пароль слишком короткий', '', 'error'); return; }
      try {
        await api('/api/me/password', { method:'PATCH', body:{ oldPassword: oldPwd, newPassword: newPwd } });
        toast('Пароль изменён', 'Теперь используйте новый пароль для входа.');
        pwdForm.reset();
      } catch(err){
        toast('Не удалось сменить пароль', err.message, 'error');
      }
    };
  }
}

/* ---------- Инициализация ---------- */
async function init(){
  let theme = 'dark';
  try { theme = localStorage.getItem('frpg-theme') || 'dark'; } catch(e){}
  applyTheme(theme);

  await loadData();

  if(DEMO_MODE) showDemoNotice();

  // Страница входа: уже авторизован — сразу дальше
  if(document.getElementById('loginForm') && currentUser){
    location.replace(nextParam() || 'profile.html');
    return;
  }

  // Личные страницы доступны только после входа
  const guardedPage = ['profilePage', 'applicationsPage', 'servicesPage', 'messagesPage', 'settingsPage']
    .map(id=>document.getElementById(id))
    .find(Boolean);
  if(guardedPage && API_MODE && !currentUser){
    location.replace(loginUrl(location.pathname.split('/').pop() || 'profile.html'));
    return;
  }

  renderAll();
  initProjectFilters();
  initServiceFilters();
  applyAuthUI();
  await route();

  const themeToggle = document.getElementById('themeToggle');
  if(themeToggle) themeToggle.addEventListener('click', toggleTheme);

  setupNav();
  setupGuestActions();
  setupRegisterForm();
  setupLoginForm();
  setupFooterLogin();
  setupServicesPage();
  setupRoleSwitch();

  /* Пагинация навыков: страницы листаются стрелками */
  const skillsPrev = document.getElementById('skillsPrev');
  const skillsNext = document.getElementById('skillsNext');
  if(skillsPrev) skillsPrev.addEventListener('click', ()=>showSkillsPage(-1));
  if(skillsNext) skillsNext.addEventListener('click', ()=>showSkillsPage(1));

  icons();
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
