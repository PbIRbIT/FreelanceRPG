/* ============================================================
 * FreelanceRPG — клиентская логика.
 * Данные приходят из локального API (server.js + SQLite).
 * Если сервер недоступен, сайт работает в демо-режиме на мок-данных.
 * ============================================================ */

/* ---------- Мок-данные (демо-режим / fallback) ---------- */
let skills = [
  {id:'gd1',name:'Программирование'},{id:'gd2',name:'Геймдизайн'},
  {id:'gd3',name:'2D-арт и UI'},{id:'gd4',name:'3D и анимация'},
  {id:'gd5',name:'Звук и музыка'},{id:'gd6',name:'Нарратив и локализация'},
  {id:'gd7',name:'QA и плейтесты'},{id:'gd8',name:'Продюсирование'}
];

/* Направление с уровнем — для мок-данных */
function dir(id, level){
  const base = skills.find(s=>s.id === id) || { id, name:id };
  return Object.assign({}, base, { level });
}

const specIconMap = {
  'Unity-разработчик':'gamepad-2','UI-дизайнер':'palette',
  'Сетевой программист':'network','QA-инженер':'bug',
  'Нарративный дизайнер':'pen-line','Геймдизайнер':'puzzle',
  '3D-художник':'box','Звукорежиссёр':'music','Продюсер':'clipboard-list',
  // старые значения — для профилей, ещё не переведённых на геймдев-роли
  'Fullstack-разработчик':'code-2','Frontend-разработчик':'monitor',
  'Backend-разработчик':'database','Дизайнер':'palette',
  'Копирайтер':'pen-line','Data Scientist':'bar-chart-3','Mobile-разработчик':'smartphone',
  'Системный аналитик':'workflow','DevOps-инженер':'server'
};

let specialists = [
  {id:'s1',name:'Эльдар Воронин',handle:'@codeblade',specialization:'Unity-разработчик',level:78,xp:18450,xpToNextLevel:25000,rank:1,rating:4.97,reviewsCount:203,completedProjects:213,earnings:842000,avatarInitials:'ЭВ',grad:'grad-1',skills:[dir('gd1',8),dir('gd2',5),dir('gd7',4)],isOnline:true,bio:'Unity-разработчик с 9-летним опытом. Собираю вертикальные срезы и оптимизирую сборки.'},
  {id:'s2',name:'Мира Звездина',handle:'@miravex',specialization:'UI-дизайнер',level:64,xp:9200,xpToNextLevel:16000,rank:2,rating:4.92,reviewsCount:158,completedProjects:168,earnings:615000,avatarInitials:'МЗ',grad:'grad-2',skills:[dir('gd3',7),dir('gd4',6),dir('gd2',4)],isOnline:true,bio:'UI-дизайнер игровых интерфейсов. Делаю читаемый HUD и удобные меню.'},
  {id:'s3',name:'Григорий Камов',handle:'@grimforge',specialization:'Сетевой программист',level:71,xp:14200,xpToNextLevel:20000,rank:3,rating:4.89,reviewsCount:187,completedProjects:197,earnings:728000,avatarInitials:'ГК',grad:'grad-3',skills:[dir('gd1',8),dir('gd7',5),dir('gd8',3)],isOnline:false,bio:'Мультиплеер и серверная логика: синхронизация, матчмейкинг, оптимизация.'},
  {id:'s4',name:'Лиэн Тенина',handle:'@liennight',specialization:'QA-инженер',level:55,xp:7100,xpToNextLevel:12500,rank:4,rating:4.95,reviewsCount:134,completedProjects:142,earnings:489000,avatarInitials:'ЛТ',grad:'grad-4',skills:[dir('gd7',7),dir('gd1',4),dir('gd2',4)],isOnline:true,bio:'Плейтесты, баг-репорты и регрессия. Проверяю игры до релиза.'},
  {id:'s5',name:'Олег Песков',handle:'@orikbard',specialization:'Нарративный дизайнер',level:49,xp:5600,xpToNextLevel:10000,rank:5,rating:4.88,reviewsCount:112,completedProjects:118,earnings:396000,avatarInitials:'ОП',grad:'grad-5',skills:[dir('gd6',7),dir('gd2',4)],isOnline:false,bio:'Пишу лор, сценарии и диалоги. Помогаю миру игры звучать цельно.'},
  {id:'s6',name:'Селена Алимова',handle:'@selenaml',specialization:'Геймдизайнер',level:60,xp:8800,xpToNextLevel:15000,rank:6,rating:4.91,reviewsCount:124,completedProjects:131,earnings:552000,avatarInitials:'СА',grad:'grad-6',skills:[dir('gd1',6),dir('gd2',6),dir('gd8',4)],isOnline:true,bio:'Баланс, экономика и прогрессия. Считаю метрики и собираю понятные правила.'},
];

let currentUser = {
  id:'me', name:'Артём Кулешов', handle:'@you', specialization:'Unity-разработчик',
  level:23, xp:4200, xpToNextLevel:8000, rank:142, rating:4.8, reviewsCount:21,
  completedProjects:27, completedOnTime:24, earnings:86000, balance:17200, avatarInitials:'АК',
  grad:'grad-5', isOnline:true, city:'Москва', joinedAt:'2024-03-18', responseTime:'2 часа',
  skills:[
    dir('gd1', 6),
    dir('gd2', 4),
    dir('gd3', 3),
    dir('gd7', 2)
  ],
  bio:'Молодой специалист, начинаю свой путь в геймдеве. Берусь за задачи средней сложности.',
  unlockedAchievements:['a1','a2']
};

let reviews = [
  {id:'r1',author:'ООО «Серебряный Рог»',project:'Вертикальный срез игры на Unity',rating:5,date:'2025-01-18',text:'Всё сделал в срок, код чистый и понятный. Отдельное спасибо за документацию — вводить в курс дела почти не пришлось.'},
  {id:'r2',author:'ИП Бзик',project:'Настройка боевой системы',rating:5,date:'2025-01-09',text:'Быстро включился в задачу и предложил несколько решений по анимациям. После правок бои стали заметно отзывчивее.'},
  {id:'r3',author:'Таверна «Деплой»',project:'Лор и диалоги для RPG',rating:4,date:'2024-12-21',text:'Хороший текст и соблюдение дедлайна. Местами пришлось править под наш тон, но в целом отличная работа.'}
];

let chats = [];
let projectChats = [];
let orderChats = [];

let projects = [
  {id:'p1',title:'Собрать вертикальный срез игры на Unity',description:'Нужен играбельный вертикальный срез: управление персонажем, боевая система, один уровень и сохранение прогресса. Проект на Unity, целевая платформа — PC.',clientName:'ООО «Серебряный Рог»',category:'Программирование', budget:280000,difficulty:5,applicantsCount:14,deadlineDays:45,tags:['Unity','C#','Прототип','Оптимизация'],postedAt:'2025-01-12T09:00:00Z',requiredLevel:40},
  {id:'p2',title:'Доработать боевую систему — страдает баланс',description:'Есть прототип экшена, но бои ощущаются вяло: нужно настроить тайминги, урон и обратную связь. Ожидаем более отзывчивый геймплей.',clientName:'ИП Бзик',category:'Геймдизайн', budget:65000,difficulty:3,applicantsCount:8,deadlineDays:12,tags:['Механики','Баланс','Анимация'],postedAt:'2025-01-18T14:30:00Z',requiredLevel:15},
  {id:'p3',title:'Разработать визуальный стиль для инди-игры',description:'Нужен концепт-арт, палитра, иконки и UI-кит в едином стиле. Жанр — фэнтезийный рогалик, аудитория — PC и консоли.',clientName:'Тихая Прибыль',category:'2D-арт и UI', budget:38000,difficulty:2,applicantsCount:21,deadlineDays:7,tags:['Концепт-арт','Иконки','Спрайты'],postedAt:'2025-01-20T08:15:00Z',requiredLevel:5},
  {id:'p4',title:'Настроить выделенные серверы для мультиплеера',description:'Подготовить инфраструктуру к запуску сетевой игры: матчмейкинг, синхронизация, автоскейлинг и мониторинг нагрузки.',clientName:'Маркетплейс «Все Товары»',category:'Программирование', budget:145000,difficulty:4,applicantsCount:6,deadlineDays:21,tags:['Мультиплеер','Оптимизация','C++'],postedAt:'2025-01-15T11:00:00Z',requiredLevel:30},
  {id:'p5',title:'Провести плейтест и собрать обратную связь',description:'Нужно провести 12 игровых сессий с фокус-группой, собрать телеметрию и карту проблем. Итог — отчёт и приоритеты правок.',clientName:'FreelanceRPG Research',category:'QA и плейтесты', budget:72000,difficulty:3,applicantsCount:5,deadlineDays:18,tags:['Плейтест','Механики','Баланс'],postedAt:'2025-01-19T16:45:00Z',requiredLevel:20},
  {id:'p6',title:'Портировать игру на мобильные устройства',description:'iOS + Android: адаптация управления, оптимизация под слабые устройства, push-уведомления и оффлайн-режим.',clientName:'Странствующие Торговцы',category:'Программирование', budget:210000,difficulty:4,applicantsCount:11,deadlineDays:60,tags:['Unity','Мультиплеер','Оптимизация'],postedAt:'2025-01-10T10:20:00Z',requiredLevel:35},
  {id:'p7',title:'Написать лор и диалоги для RPG',description:'Нужен сценарий побочной линии, диалоги с ветвлением и локализация на английский. Тон — тёмное фэнтези с юмором.',clientName:'Таверна «Деплой»',category:'Нарратив и локализация', budget:24000,difficulty:2,applicantsCount:17,deadlineDays:10,tags:['Сценарий','Лор','Диалоги'],postedAt:'2025-01-21T09:30:00Z',requiredLevel:5},
  {id:'p8',title:'Собрать систему экономики и прогрессии',description:'Спроектировать экономику метапрогрессии: валюты, награды, крафт и баланс. Нужны таблицы, симуляция и рекомендации.',clientName:'FreelanceRPG Research',category:'Геймдизайн', budget:195000,difficulty:5,applicantsCount:4,deadlineDays:35,tags:['Экономика','Баланс','Планирование'],postedAt:'2025-01-14T13:10:00Z',requiredLevel:45},
];

/* Заказы — мини-поручения для одного исполнителя */
let orders = [
  {id:'o1',title:'Настроить импорт ассетов в Unity',description:'Нужно навести порядок в папках проекта и настроить автоматический импорт спрайтов с нужными настройками.',clientName:'Студия «Тихий Лес»',category:'Программирование',budget:6000,deadlineDays:3,tags:['Unity','Оптимизация'],postedAt:'2025-01-21T12:00:00Z',status:'open',authorId:'s1',assigneeId:null,assigneeName:'',isMine:false,isAssignee:false},
  {id:'o2',title:'Нарисовать 6 иконок способностей',description:'Комплект квадратных иконок в едином стиле: огонь, лёд, лечение, щит, рывок и ярость. PNG 256×256.',clientName:'ИП Вереск',category:'2D-арт и UI',budget:9000,deadlineDays:5,tags:['Иконки','UI/UX'],postedAt:'2025-01-20T09:30:00Z',status:'open',authorId:'s2',assigneeId:null,assigneeName:'',isMine:false,isAssignee:false},
  {id:'o3',title:'Вычитать и причесать диалоги NPC',description:'Есть черновой текст на 40 реплик — нужна вычитка, единый тон и разметка для движка.',clientName:'Таверна «Деплой»',category:'Нарратив и локализация',budget:4500,deadlineDays:4,tags:['Диалоги','Лор'],postedAt:'2025-01-19T16:10:00Z',status:'taken',authorId:'s3',assigneeId:'s4',assigneeName:'Лиэн Тенина',isMine:false,isAssignee:false},
  {id:'o4',title:'Собрать короткий трек для босса',description:'Нужен зацикленный боевой трек на 60–90 секунд в тёмном фэнтези-настроении. Формат WAV + OGG.',clientName:'ООО «Серебряный Рог»',category:'Звук и музыка',budget:15000,deadlineDays:7,tags:['Саундтрек','SFX'],postedAt:'2025-01-18T11:45:00Z',status:'open',authorId:'s5',assigneeId:null,assigneeName:'',isMine:false,isAssignee:false}
];

let categories = [
  {id:'cat1',name:'Программирование',icon:'code-2',projectsCount:342},
  {id:'cat2',name:'Геймдизайн',icon:'gamepad-2',projectsCount:287},
  {id:'cat3',name:'2D-арт и UI',icon:'palette',projectsCount:156},
  {id:'cat4',name:'3D и анимация',icon:'box',projectsCount:421},
  {id:'cat5',name:'Звук и музыка',icon:'music',projectsCount:98},
  {id:'cat6',name:'Нарратив и локализация',icon:'book-open',projectsCount:74},
  {id:'cat7',name:'QA и плейтесты',icon:'bug',projectsCount:213},
  {id:'cat8',name:'Продюсирование',icon:'clipboard-list',projectsCount:62},
];

let tagCatalog = [
  {category:'Программирование', tags:['Unity','Unreal Engine','Godot','C#','C++','Мультиплеер','Оптимизация','Прототип']},
  {category:'Геймдизайн', tags:['Механики','Баланс','Левел-дизайн','Экономика','Нарративный дизайн','Прототип']},
  {category:'2D-арт и UI', tags:['Спрайты','Концепт-арт','UI/UX','Иконки','Анимация','Окружение']},
  {category:'3D и анимация', tags:['Моделирование','Риггинг','Анимация','Текстуры','Освещение','Окружение']},
  {category:'Звук и музыка', tags:['Саундтрек','SFX','Озвучка','Аудиомикс','Эмбиент']},
  {category:'Нарратив и локализация', tags:['Сценарий','Лор','Диалоги','Локализация','Копирайтинг']},
  {category:'QA и плейтесты', tags:['Плейтест','Автотесты','Баг-репорты','Баланс','Регрессия']},
  {category:'Продюсирование', tags:['Планирование','Издатель','Маркетинг','Комьюнити','Документация']},
];

let projectRoles = ['Программист','Геймдизайнер','2D-художник','3D-художник','Звукорежиссёр','Сценарист','QA-тестировщик','Продюсер','Участник'];

let achievements = [
  {id:'a1',name:'Первый заказ',description:'Завершите свой первый заказ',icon:'check-circle-2',unlockedCount:18420,points:100,kind:'general'},
  {id:'a2',name:'Всегда вовремя',description:'Сдайте 10 заказов досрочно',icon:'clock',unlockedCount:5210,points:100,kind:'general'},
  {id:'a3',name:'Активный отзыв',description:'Оставьте 50 отзывов',icon:'message-square',unlockedCount:1840,points:100,kind:'general'},
  {id:'a4',name:'Сложный проект',description:'Возьмите заказ максимальной сложности',icon:'star',unlockedCount:312,points:100,kind:'general'},
  {id:'a5',name:'Наставник',description:'Помогите 10 новичкам получить первый заказ',icon:'graduation-cap',unlockedCount:87,points:100,kind:'general'},
  {id:'a6',name:'Ветеран платформы',description:'Достигните 100 уровня',icon:'trending-up',unlockedCount:12,points:500,kind:'general'},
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
  {id:'sv1',title:'Игровой прототип на Unity',description:'Соберу играбельный прототип: управление, базовые механики, UI и сборка под ПК.', price:65000,deliveryDays:10,category:'Программирование',tags:['Unity','C#','Прототип']},
  {id:'sv2',title:'Геймдизайн-консультация',description:'Разберу механики, баланс и экономику вашей игры, дам рекомендации по развитию.',price:5000,deliveryDays:1,category:'Геймдизайн',tags:['Механики','Баланс','Экономика']}
];
let myApplications = [ // отклики текущего пользователя
  {id:'ap1',projectId:'p2',title:'Доработать боевую систему — страдает баланс',category:'Геймдизайн', budget:65000,status:'open',deadlineDays:12,createdAt:'2025-01-18T15:00:00Z'},
  {id:'ap2',projectId:'p7',title:'Написать лор и диалоги для RPG',category:'Нарратив и локализация',budget:24000,status:'open',deadlineDays:10,createdAt:'2025-01-21T10:00:00Z'}
];
let serviceOffers = [ // публичный каталог услуг специалистов
  {id:'of1',title:'Игровой прототип на Unity',description:'Соберу играбельный прототип: управление, базовые механики, UI и сборка под ПК. Отдам исходники и инструкцию по запуску.', price:65000,deliveryDays:10,userId:'s1',userName:'Эльдар Воронин',handle:'@codeblade',specialization:'Unity-разработчик',level:78,initials:'ЭВ',grad:'grad-1',rating:4.97,isOnline:true,category:'Программирование',tags:['Unity','C#','Прототип']},
  {id:'of2',title:'UI-кит для игры',description:'Соберу компоненты интерфейса, иконки и состояния — команда перестанет рисовать кнопки заново.',price:12000,deliveryDays:21,userId:'s2',userName:'Мира Звездина',handle:'@miravex',specialization:'UI-дизайнер',level:64,initials:'МЗ',grad:'grad-2',rating:4.92,isOnline:true,category:'2D-арт и UI',tags:['UI/UX','Иконки','Спрайты']},
  {id:'of3',title:'Мультиплеер и оптимизация',description:'Настрою сетевой режим, синхронизацию игроков и оптимизирую производительность сборки.',price:18000,deliveryDays:30,userId:'s6',userName:'Селена Алимова',handle:'@selenaml',specialization:'Сетевой программист',level:60,initials:'СА',grad:'grad-6',rating:4.91,isOnline:true,category:'Программирование',tags:['Мультиплеер','Оптимизация','C++']}
];

/* ---------- Состояние фильтров ---------- */
let projectFilters = { category: '', visibility: 'all', tag: '', priceMin: '', priceMax: '', date: '', sort: 'new' };
let orderFilters = { category: '', status: 'all', sort: 'new' };
let profileOrderTab = 'all';
let serviceFilters = { category: '', price: '', date: '', sort: 'new', search: '', exact: false, tags: '' };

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
  if(Array.isArray(data.orders)) orders = data.orders;
  if(Array.isArray(data.specialists)) specialists = data.specialists;
  if(Array.isArray(data.skills)) skills = data.skills;
  if(Array.isArray(data.tagCatalog) && data.tagCatalog.length) tagCatalog = data.tagCatalog;
  if(Array.isArray(data.projectRoles) && data.projectRoles.length) projectRoles = data.projectRoles;
  myApplications = Array.isArray(data.myApplications) ? data.myApplications : [];
  myServices = Array.isArray(data.services) ? data.services : [];
  serviceOffers = Array.isArray(data.serviceOffers) ? data.serviceOffers : [];
  reviews = Array.isArray(data.reviews) ? data.reviews : [];
  chats = Array.isArray(data.chats) ? data.chats : [];
  projectChats = Array.isArray(data.projectChats) ? data.projectChats : [];
  orderChats = Array.isArray(data.orderChats) ? data.orderChats : [];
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

/* ---------- Хедер: состояние входа ---------- */
function applyAuthUI(){
  const headerRight = document.querySelector('.header-right');
  const mobileMenu = document.getElementById('mobileMenu');
  if(!headerRight) return;

  document.querySelectorAll('[data-auth-control]').forEach(el=>el.remove());
  document.querySelectorAll('.header .btn-login, .header [data-guest-action="login"]').forEach(el=>el.remove());

  const badge = document.getElementById('userLevelBadge');

  if(currentUser){
    if(badge){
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

    const balanceEl = document.getElementById('headerBalance');
    if(balanceEl){
      const balanceValue = document.getElementById('headerBalanceValue');
      const balanceLabel = formatMoney(currentUser.balance);
      balanceEl.classList.remove('hidden');
      balanceEl.title = 'Баланс: ' + balanceLabel;
      balanceEl.setAttribute('aria-label', 'Баланс: ' + balanceLabel);
      if(balanceValue) balanceValue.textContent = balanceLabel;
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
    const balanceEl = document.getElementById('headerBalance');
    if(balanceEl) balanceEl.classList.add('hidden');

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
      ctaSecondary.innerHTML = '<i data-lucide="file-text" class="icon" style="width:1.25rem;height:1.25rem"></i>Смотреть проекты';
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
    {label:'Активных проектов', value: fmt(platformStats.activeProjects), icon:'file-text'},
    {label:'Проектов завершено', value: fmt(platformStats.completedProjects), icon:'check-circle-2'},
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
  const icon = specIconMap[u.specialization] || 'user';
  const stats = [
    {icon:'star', label:'Рейтинг', value:Number(u.rating).toFixed(2)},
    {icon:'message-square', label:'Отзывы', value:u.reviewsCount || 0},
    {icon:'layers', label:'Направлений', value:(u.skills || []).length},
    {icon:'zap', label:'Опыт', value:fmt(u.xp || 0)}
  ];
  card.innerHTML = (
    '<a class="card profile-card frpg-edge-top frpg-glow-hover" href="profile.html" aria-label="Открыть личный профиль">'+
      '<div class="profile-head">'+
        '<span class="label"><i data-lucide="user" class="icon" style="width:1rem;height:1rem"></i>Ваш профиль</span>'+
        '<span class="badge lvl-badge md solid fct-'+faceitTier(u.level)+'">'+u.level+'</span>'+
      '</div>'+
      '<div class="profile-top">'+
        '<div class="avatar lg '+esc(u.grad)+'">'+esc(u.avatarInitials)+'</div>'+
        '<div>'+
          '<h3>'+esc(u.name)+'</h3>'+
          '<div class="handle">'+esc(u.handle)+'</div>'+
          '<span class="spec-chip"><i data-lucide="'+icon+'" class="icon"></i>'+esc(u.specialization || 'Пользователь')+'</span>'+
        '</div>'+
      '</div>'+
      '<div class="progress">'+
        '<div class="progress-head"><span>До следующего уровня</span><span class="mono">'+fmt(u.xp)+' / '+fmt(u.xpToNextLevel)+'</span></div>'+
        '<div class="progress-track fct-'+faceitTier(u.level)+'"><div class="progress-fill" style="width:'+Math.min(100, Math.round((u.xp||0)/Math.max(1,u.xpToNextLevel)*100))+'%"></div></div>'+
      '</div>'+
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
  if(total) total.textContent = categories.reduce((s,c)=>s+(Number(c.projectsCount)||0),0).toLocaleString('ru-RU')+' проектов';
  grid.innerHTML = categories.map(c=>(
    '<a class="cat-btn" href="projects.html?category='+encodeURIComponent(c.name)+'">'+
      '<div class="cat-icon"><i data-lucide="'+esc(c.icon)+'" class="icon"></i></div>'+
      '<span class="cat-name">'+esc(c.name)+'</span>'+
      '<span class="cat-count">'+c.projectsCount+' проектов</span>'+
    '</a>'
  )).join('');
}

/* ---------- Рендер: заказы ---------- */
function projectButton(p){
  const guest = !currentUser;
  const applied = !guest && !!p.applied;

  if(applied){
    return '<button class="proj-cta done" type="button" data-pid="'+esc(p.id)+'" data-state="applied" disabled>'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="check" class="icon" style="width:1rem;height:1rem"></i>Отклик отправлен</span>'+
    '</button>';
  }
  if(!guest && p.isMine){
    return '<button class="proj-cta done" type="button" data-pid="'+esc(p.id)+'" data-state="mine" disabled>'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="user" class="icon" style="width:1rem;height:1rem"></i>Ваш проект</span>'+
    '</button>';
  }
  if(guest){
    return '<button class="proj-cta locked" type="button" data-pid="'+esc(p.id)+'" data-state="guest">'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="log-in" class="icon" style="width:1rem;height:1rem"></i>Войти, чтобы откликнуться</span>'+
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
  const isPrivate = p.visibility === 'private';
  const visBadge = isPrivate
    ? '<span class="tag tag-private"><i data-lucide="lock" class="icon"></i>Закрытый</span>'
    : '<span class="tag tag-public"><i data-lucide="globe" class="icon"></i>Публичный</span>';
  const members = Number(p.membersCount || 0);
  return (
    '<article class="proj-card frpg-glow-hover" tabindex="0" role="link" data-href="project.html?id='+encodeURIComponent(p.id)+'">'+
      '<a class="proj-title-link" href="project.html?id='+encodeURIComponent(p.id)+'"><h3 class="proj-title">'+esc(p.title)+'</h3></a>'+
      '<div class="proj-meta-top">'+
        '<span class="proj-time" style="display:inline-flex;align-items:center;gap:.3rem;white-space:nowrap">'+
          '<i data-lucide="clock" class="icon" style="width:.875rem;height:.875rem"></i>'+timeAgo(p.postedAt)+
        '</span>'+
        '<span class="proj-meta-right" style="display:inline-flex;align-items:center;gap:.375rem;flex-wrap:wrap;justify-content:flex-end">'+
          '<span class="tag tag-primary">'+esc(p.category)+'</span>'+visBadge+
        '</span>'+
      '</div>'+
      '<p class="proj-desc">'+esc(p.description)+'</p>'+
      '<div class="proj-tags">'+tags+'</div>'+
      '<div class="proj-budget"><i data-lucide="wallet" class="icon"></i><span class="mono">'+formatMoney(p.budget)+'</span></div>'+
      '<div class="proj-meta-bottom">'+
        (p.xpReward ? '<span title="Опыт за выполнение проекта" style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="zap" class="icon" style="width:.875rem;height:.875rem"></i>'+fmt(p.xpReward)+' XP</span>' : '')+
        '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="users" class="icon" style="width:.875rem;height:.875rem"></i>'+p.applicantsCount+'</span>'+
        (members ? '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="user-check" class="icon" style="width:.875rem;height:.875rem"></i>'+members+'</span>' : '')+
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

  // Вся карточка кликабельна — открывает страницу проекта, кроме кнопок и ссылок
  scope.querySelectorAll('.proj-card[data-href]').forEach(card=>{
    const open = ()=>{ location.href = card.dataset.href; };
    card.addEventListener('click', e=>{
      if(e.target.closest('a, button')) return;
      open();
    });
    card.addEventListener('keydown', e=>{
      if(e.key !== 'Enter' && e.key !== ' ') return;
      if(e.target.closest('a, button')) return;
      e.preventDefault();
      open();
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
  const categorySel = document.getElementById('projectCategoryFilter');
  const tagSel = document.getElementById('projectTagFilter');
  const visibilitySel = document.getElementById('projectVisibilityFilter');
  const priceMinInp = document.getElementById('projectPriceMinFilter');
  const priceMaxInp = document.getElementById('projectPriceFilter');
  const dateSel = document.getElementById('projectDateFilter');
  const sortSel = document.getElementById('projectSortFilter');
  const resetBtn = document.getElementById('resetProjectFilters');
  if(!tagSel || !priceMinInp || !priceMaxInp || !dateSel || !sortSel || !resetBtn) return;

  // Категории и теги — только из единой геймдев-таксономии, как в форме проекта
  const categoryNames = new Set();
  (categories || []).forEach(c=> categoryNames.add(c.name));
  const categoryOptions = ['<option value="">Все категории</option>'] +
    [...categoryNames].map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('');
  if(categorySel){
    categorySel.innerHTML = categoryOptions;
    const fromUrl = new URLSearchParams(location.search).get('category');
    if(fromUrl && categoryNames.has(fromUrl)) projectFilters.category = fromUrl;
    categorySel.value = projectFilters.category;
  }

  const tags = new Set();
  (tagCatalog || []).forEach(group=> (group.tags || []).forEach(t=>tags.add(t)));
  const tagOptions = ['<option value="">Все теги</option>'] +
    [...tags].sort((a,b)=>a.localeCompare(b,'ru')).map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
  tagSel.innerHTML = tagOptions;
  tagSel.value = projectFilters.tag;
  const visFromUrl = new URLSearchParams(location.search).get('visibility');
  if(visFromUrl && ['public', 'private', 'mine'].includes(visFromUrl)) projectFilters.visibility = visFromUrl;
  if(visibilitySel) visibilitySel.value = projectFilters.visibility;

  const applyFilters = ()=>{
    projectFilters.category = categorySel ? categorySel.value : '';
    projectFilters.visibility = visibilitySel ? visibilitySel.value : 'all';
    projectFilters.tag = tagSel.value;
    projectFilters.priceMin = priceMinInp.value;
    projectFilters.priceMax = priceMaxInp.value;
    projectFilters.date = dateSel.value;
    projectFilters.sort = sortSel.value;
    renderProjects();
  };
  if(categorySel) categorySel.addEventListener('change', applyFilters);
  if(visibilitySel) visibilitySel.addEventListener('change', applyFilters);
  tagSel.addEventListener('change', applyFilters);
  priceMinInp.addEventListener('input', applyFilters);
  priceMaxInp.addEventListener('input', applyFilters);
  dateSel.addEventListener('change', applyFilters);
  sortSel.addEventListener('change', applyFilters);
  resetBtn.addEventListener('click', ()=>{
    projectFilters = { category: '', visibility: 'all', tag: '', priceMin: '', priceMax: '', date: '', sort: 'new' };
    if(categorySel) categorySel.value = '';
    if(visibilitySel) visibilitySel.value = 'all';
    tagSel.value = ''; priceMinInp.value = ''; priceMaxInp.value = ''; dateSel.value = ''; sortSel.value = 'new';
    renderProjects();
  });

  // Применяем категорию из адреса (?category=...) и синхронизируем остальные фильтры
  applyFilters();
}

function updateProjectFilterTags(){
  const tagSel = document.getElementById('projectTagFilter');
  if(!tagSel) return;
  tagSel.value = projectFilters.tag;
}

/* ---------- Рендер: заказы (мини-поручения) ---------- */
function orderStatusMeta(status){
  if(status === 'taken') return { label:'В работе', cls:'tag-private', icon:'clock' };
  if(status === 'completed') return { label:'Завершён', cls:'tag-public', icon:'check' };
  if(status === 'cancelled') return { label:'Отменён', cls:'tag-cancelled', icon:'x' };
  return { label:'Открыт', cls:'tag-public', icon:'globe' };
}

function orderActionsHTML(o){
  if(!currentUser){
    return '<button class="proj-cta locked" type="button" data-order-login>'+
      '<span style="display:inline-flex;align-items:center;gap:.5rem"><i data-lucide="log-in" class="icon" style="width:1rem;height:1rem"></i>Войти, чтобы взять заказ</span></button>';
  }

  const buttons = [];
  if(o.status === 'open'){
    if(o.isMine){
      buttons.push('<button class="btn btn-ghost btn-sm" type="button" style="flex:1" data-order-cancel="'+esc(o.id)+'"><i data-lucide="x" class="icon"></i>Отменить</button>');
    } else {
      buttons.push('<button class="btn btn-primary btn-sm" type="button" style="flex:1" data-order-take="'+esc(o.id)+'"><i data-lucide="hand" class="icon"></i>Взять заказ</button>');
    }
  } else if(o.status === 'taken'){
    if(o.isMine){
      buttons.push('<button class="btn btn-primary btn-sm" type="button" style="flex:1" data-order-complete="'+esc(o.id)+'"><i data-lucide="check-check" class="icon"></i>Завершить</button>');
      buttons.push('<button class="btn btn-ghost btn-sm" type="button" style="flex:1" data-order-cancel="'+esc(o.id)+'"><i data-lucide="x" class="icon"></i>Отменить</button>');
    } else if(o.isAssignee){
      buttons.push('<button class="btn btn-ghost btn-sm" type="button" style="flex:1" disabled title="Завершить заказ может только заказчик"><i data-lucide="clock" class="icon"></i>Ожидает подтверждения</button>');
    } else {
      buttons.push('<button class="btn btn-ghost btn-sm" type="button" style="flex:1" disabled><i data-lucide="lock" class="icon"></i>Уже в работе</button>');
    }
  }

  if(!buttons.length) return '';
  return '<div class="order-actions" style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.75rem">'+buttons.join('')+'</div>';
}

function orderCardHTML(o){
  const tags = (o.tags || []).slice(0,4).map(t=>'<span class="tag">'+esc(t)+'</span>').join('');
  const st = orderStatusMeta(o.status);
  const assignee = o.assigneeName
    ? '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="user-check" class="icon" style="width:.875rem;height:.875rem"></i>'+esc(o.assigneeName)+'</span>'
    : '';
  return (
    '<article class="proj-card frpg-glow-hover" tabindex="0" role="button" data-order-card="'+esc(o.id)+'" aria-label="Открыть заказ: '+esc(o.title)+'">'+
      '<h3 class="proj-title">'+esc(o.title)+'</h3>'+
      '<div class="proj-meta-top">'+
        '<span class="proj-time" style="display:inline-flex;align-items:center;gap:.3rem;white-space:nowrap">'+
          '<i data-lucide="clock" class="icon" style="width:.875rem;height:.875rem"></i>'+timeAgo(o.postedAt)+
        '</span>'+
        '<span class="proj-meta-right" style="display:inline-flex;align-items:center;gap:.375rem;flex-wrap:wrap;justify-content:flex-end">'+
          '<span class="tag tag-primary">'+esc(o.category)+'</span>'+
          '<span class="tag '+st.cls+'"><i data-lucide="'+st.icon+'" class="icon"></i>'+st.label+'</span>'+
        '</span>'+
      '</div>'+
      '<p class="proj-desc">'+esc(o.description)+'</p>'+
      '<div class="proj-tags">'+tags+'</div>'+
      '<div class="proj-budget"><i data-lucide="wallet" class="icon"></i><span class="mono">'+formatMoney(o.budget)+'</span></div>'+
      '<div class="proj-meta-bottom">'+
        '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="building-2" class="icon" style="width:.875rem;height:.875rem"></i>'+esc(o.clientName)+'</span>'+
        assignee+
        '<span style="display:inline-flex;align-items:center;gap:.25rem"><i data-lucide="timer" class="icon" style="width:.875rem;height:.875rem"></i>'+o.deadlineDays+' дн.</span>'+
      '</div>'+
      orderActionsHTML(o)+
    '</article>'
  );
}

function renderOrders(){
  const grid = document.getElementById('ordersGrid');
  if(!grid) return;

  // Завершённые заказы остаются в профиле, но не показываются в каталоге заказов.
  let list = orders.filter(o=>o.status !== 'completed');
  if(orderFilters.category) list = list.filter(o=>o.category === orderFilters.category);
  if(orderFilters.status === 'mine') list = list.filter(o=>o.isMine || o.isAssignee);
  else if(orderFilters.status !== 'all') list = list.filter(o=>o.status === orderFilters.status);
  if(orderFilters.sort === 'old') list.sort((a,b)=>new Date(a.postedAt)-new Date(b.postedAt));
  else if(orderFilters.sort === 'budget-desc') list.sort((a,b)=>b.budget-a.budget);
  else if(orderFilters.sort === 'budget-asc') list.sort((a,b)=>a.budget-b.budget);
  else list.sort((a,b)=>new Date(b.postedAt)-new Date(a.postedAt));

  if(!list.length){
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>Заказов пока нет</h3><p>Создайте первое мини-поручение или сбросьте фильтры.</p></div>';
    icons();
    return;
  }
  grid.innerHTML = list.map(orderCardHTML).join('');
  bindOrderActions(grid);
  icons();
}

function bindOrderActions(root){
  const scope = root || document;
  scope.querySelectorAll('[data-order-login]').forEach(btn=>{
    btn.addEventListener('click', ()=>location.href = loginUrl('orders.html'));
  });
  scope.querySelectorAll('[data-order-take]').forEach(btn=>{
    btn.addEventListener('click', ()=>takeOrder(btn.dataset.orderTake, btn));
  });
  scope.querySelectorAll('[data-order-complete]').forEach(btn=>{
    btn.addEventListener('click', ()=>finishOrder(btn.dataset.orderComplete, btn));
  });
  scope.querySelectorAll('[data-order-cancel]').forEach(btn=>{
    btn.addEventListener('click', ()=>cancelOrder(btn.dataset.orderCancel, btn));
  });
  scope.querySelectorAll('[data-order-card]').forEach(card=>{
    const open = ()=>openOrderDetails(card.dataset.orderCard);
    card.addEventListener('click', e=>{
      if(e.target.closest('a, button')) return;
      open();
    });
    card.addEventListener('keydown', e=>{
      if(e.key !== 'Enter' && e.key !== ' ') return;
      if(e.target.closest('a, button')) return;
      e.preventDefault();
      open();
    });
  });
}

function initOrderFilters(){
  const categorySel = document.getElementById('orderCategoryFilter');
  const statusSel = document.getElementById('orderStatusFilter');
  const sortSel = document.getElementById('orderSortFilter');
  const resetBtn = document.getElementById('resetOrderFilters');
  if(!categorySel || !statusSel || !sortSel || !resetBtn) return;

  categorySel.innerHTML = '<option value="">Все категории</option>' +
    categories.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  const statusFromUrl = new URLSearchParams(location.search).get('status');
  if(statusFromUrl && ['all','open','taken','mine'].includes(statusFromUrl)){
    orderFilters.status = statusFromUrl;
  }
  categorySel.value = orderFilters.category;
  statusSel.value = orderFilters.status;
  sortSel.value = orderFilters.sort;

  const apply = ()=>{
    orderFilters.category = categorySel.value;
    orderFilters.status = statusSel.value;
    orderFilters.sort = sortSel.value;
    renderOrders();
  };
  categorySel.addEventListener('change', apply);
  statusSel.addEventListener('change', apply);
  sortSel.addEventListener('change', apply);
  resetBtn.addEventListener('click', ()=>{
    orderFilters = { category:'', status:'all', sort:'new' };
    categorySel.value = '';
    statusSel.value = 'all';
    sortSel.value = 'new';
    renderOrders();
  });

  renderOrders();
}

function openOrderModal(){
  const catOptions = categories.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  openModal({
    title: 'Новый заказ',
    subtitle: 'Мини-поручение для одного исполнителя: без команды, приглашений и общего чата.',
    submitText: 'Опубликовать заказ',
    body:
      '<div class="modal-grid">'+
        '<label class="field modal-field-full"><span class="field-label">Что нужно сделать</span>'+
          '<input name="title" maxlength="120" placeholder="Например: нарисовать 6 иконок способностей" required /></label>'+
        '<label class="field"><span class="field-label">Категория</span>'+
          '<select name="category">'+catOptions+'</select></label>'+
        '<label class="field"><span class="field-label">Бюджет, ₽</span>'+
          '<input name="budget" type="number" min="100" max="500000" step="500" placeholder="5000" required /></label>'+
        '<label class="field"><span class="field-label">Срок, дней</span>'+
          '<input name="deadlineDays" type="number" min="1" max="30" placeholder="3" required /></label>'+
        '<label class="field modal-field-full"><span class="field-label">Описание</span>'+
          '<textarea name="description" rows="4" maxlength="800" placeholder="Коротко опишите результат, формат и требования..." required></textarea></label>'+
      '</div>',
    onSubmit: async (fd)=>{
      const payload = {
        title: formValue(fd, 'title'),
        description: formValue(fd, 'description'),
        category: formValue(fd, 'category'),
        budget: Number(formValue(fd, 'budget')),
        deadlineDays: Number(formValue(fd, 'deadlineDays'))
      };
      if(payload.title.length < 5) throw new Error('Название — минимум 5 символов.');
      if(payload.description.length < 10) throw new Error('Описание — минимум 10 символов.');
      if(!Number.isFinite(payload.budget) || payload.budget < 100) throw new Error('Укажите бюджет от 100 ₽.');
      if(!Number.isFinite(payload.deadlineDays) || payload.deadlineDays < 1) throw new Error('Укажите срок в днях.');

      if(!API_MODE){
        orders.unshift({
          id:'o'+Date.now(), title:payload.title, description:payload.description,
          clientName: currentUser ? currentUser.name : 'Вы',
          category:payload.category, budget:payload.budget, deadlineDays:payload.deadlineDays,
          tags:[], postedAt:new Date().toISOString(), status:'open',
          authorId: currentUser ? currentUser.id : null, assigneeId:null,
          isMine:!!currentUser, isAssignee:false
        });
        renderOrders();
        toast('Заказ опубликован', '«'+payload.title+'» появился в каталоге.');
        return;
      }

      await api('/api/orders', { method:'POST', body:payload });
      toast('Заказ опубликован', '«'+payload.title+'» появился в каталоге заказов.');
      await refreshData();
      renderOrders();
    }
  });
}

async function takeOrder(id, btn){
  if(!requireAuth('Войдите, чтобы взять заказ.')) return;
  if(btn) btn.disabled = true;
  try {
    await api('/api/orders/'+encodeURIComponent(id)+'/take', { method:'POST' });
    closeModal();
    toast('Заказ взят', 'Теперь он закреплён за вами. Свяжитесь с заказчиком в чатах.');
    await refreshData();
    renderOrders();
  } catch(e){
    if(btn) btn.disabled = false;
    toast('Не удалось взять заказ', e.message, 'error');
  }
}

async function finishOrder(id, btn){
  if(btn) btn.disabled = true;
  try {
    await api('/api/orders/'+encodeURIComponent(id), { method:'PATCH', body:{ status:'completed' } });
    closeModal();
    toast('Заказ завершён', 'Поручение отмечено выполненным.');
    await refreshData();
    renderOrders();
  } catch(e){
    if(btn) btn.disabled = false;
    toast('Не удалось завершить заказ', e.message, 'error');
  }
}

async function cancelOrder(id, btn){
  if(btn) btn.disabled = true;
  try {
    await api('/api/orders/'+encodeURIComponent(id), { method:'PATCH', body:{ status:'cancelled' } });
    closeModal();
    toast('Заказ отменён', 'Заказ больше не показывается как активный.');
    await refreshData();
    renderOrders();
  } catch(e){
    if(btn) btn.disabled = false;
    toast('Не удалось отменить заказ', e.message, 'error');
  }
}

function orderDetailItem(icon, label, value){
  return '<div class="order-detail-item">'+
    '<span class="order-detail-label"><i data-lucide="'+icon+'" class="icon"></i>'+label+'</span>'+
    '<span class="order-detail-value">'+esc(value)+'</span>'+
  '</div>';
}

function orderDetailHTML(o){
  const st = orderStatusMeta(o.status);
  const roleLabel = o.isMine ? 'Вы заказчик' : (o.isAssignee ? 'Вы исполнитель' : '');
  const actions = [];

  if(!currentUser){
    actions.push('<button class="btn btn-primary btn-sm" type="button" data-order-login><i data-lucide="log-in" class="icon"></i>Войти, чтобы взять заказ</button>');
  } else if(o.status === 'open' && !o.isMine){
    actions.push('<button class="btn btn-primary btn-sm" type="button" data-order-take="'+esc(o.id)+'"><i data-lucide="hand" class="icon"></i>Взять заказ</button>');
  } else if(o.status === 'taken' && o.isMine){
    actions.push('<button class="btn btn-primary btn-sm" type="button" data-order-complete="'+esc(o.id)+'"><i data-lucide="check-check" class="icon"></i>Завершить заказ</button>');
  }

  if(currentUser && o.isMine && (o.status === 'open' || o.status === 'taken')){
    actions.push('<button class="btn btn-ghost btn-sm" type="button" data-order-cancel="'+esc(o.id)+'"><i data-lucide="x" class="icon"></i>Отменить заказ</button>');
  }

  /* Чат заказа доступен только заказчику и исполнителю. */
  if(currentUser && o.assigneeId && (o.isMine || o.isAssignee)){
    const chatLabel = o.status === 'taken'
      ? (o.isMine ? 'Написать исполнителю' : 'Написать заказчику')
      : 'Чат заказа';
    actions.push('<a class="btn btn-ghost btn-sm" href="messages.html?order='+encodeURIComponent(o.id)+'"><i data-lucide="message-square" class="icon"></i>'+chatLabel+'</a>');
  }

  return '<div class="order-detail">'+
    '<div class="order-detail-head">'+
      '<span class="tag tag-primary">'+esc(o.category)+'</span>'+
      '<span class="tag '+st.cls+'"><i data-lucide="'+st.icon+'" class="icon"></i>'+st.label+'</span>'+
      (roleLabel ? '<span class="tag">'+roleLabel+'</span>' : '')+
    '</div>'+
    '<p class="order-detail-desc">'+esc(o.description)+'</p>'+
    '<div class="order-detail-grid">'+
      orderDetailItem('wallet', 'Бюджет', formatMoney(o.budget))+
      orderDetailItem('timer', 'Срок', o.deadlineDays+' дн.')+
      orderDetailItem('building-2', 'Заказчик', o.clientName)+
      orderDetailItem('user-check', 'Исполнитель', o.assigneeName || 'Пока не назначен')+
      orderDetailItem('calendar', 'Опубликован', timeAgo(o.postedAt))+
      orderDetailItem('circle-dot', 'Статус', st.label)+
    '</div>'+
    (o.status === 'taken' && o.isAssignee
      ? '<p class="modal-hint">Заказ завершает заказчик после проверки работы. Как только он подтвердит выполнение, заказ получит статус «Завершён».</p>'
      : '')+
    (actions.length ? '<div class="order-detail-actions">'+actions.join('')+'</div>' : '')+
  '</div>';
}

function openOrderDetails(id){
  const order = orders.find(o=>String(o.id) === String(id));
  if(!order){
    toast('Заказ не найден', 'Возможно, он был удалён.', 'error');
    return;
  }
  openModal({
    title: order.title,
    subtitle: 'Заказ №' + order.id + ' · ' + order.category,
    submitText: 'Закрыть',
    hideCancel: true,
    body: orderDetailHTML(order),
    onSubmit: ()=>{}
  });
  const root = document.getElementById('modalRoot');
  if(root) bindOrderActions(root);
}

function profileOrderCardHTML(o){
  const st = orderStatusMeta(o.status);
  const roleLabel = o.isMine ? 'Создан вами' : 'Взят вами';
  const roleIcon = o.isMine ? 'user' : 'hand';
  const counterpart = o.isMine
    ? (o.assigneeName ? 'Исполнитель: ' + o.assigneeName : 'Исполнитель не назначен')
    : 'Заказчик: ' + o.clientName;
  return (
    '<article class="app-card profile-order-card" data-profile-order="'+esc(o.id)+'" tabindex="0" role="button" aria-label="Открыть заказ: '+esc(o.title)+'">'+
      '<div class="app-card-main">'+
        '<div class="app-card-head">'+
          '<h3>'+esc(o.title)+'</h3>'+
          '<span class="app-status '+st.cls+'"><i data-lucide="'+st.icon+'" class="icon"></i>'+st.label+'</span>'+
          '<span class="tag"><i data-lucide="'+roleIcon+'" class="icon"></i>'+roleLabel+'</span>'+
        '</div>'+
        '<div class="app-meta">'+
          '<span><i data-lucide="folder" class="icon"></i>'+esc(o.category)+'</span>'+
          '<span><i data-lucide="calendar" class="icon"></i>'+timeAgo(o.postedAt)+'</span>'+
          '<span><i data-lucide="clock" class="icon"></i>срок '+o.deadlineDays+' дн.</span>'+
          '<span><i data-lucide="'+(o.isMine ? 'user-check' : 'building-2')+'" class="icon"></i>'+esc(counterpart)+'</span>'+
        '</div>'+
      '</div>'+
      '<div class="app-card-side">'+
        '<span class="app-budget mono">'+formatMoney(o.budget)+'</span>'+
        '<button class="btn btn-ghost btn-sm" type="button" data-profile-order-open="'+esc(o.id)+'"><i data-lucide="external-link" class="icon"></i>Открыть</button>'+
      '</div>'+
    '</article>'
  );
}

function bindProfileOrderCards(root){
  root.querySelectorAll('[data-profile-order-open]').forEach(btn=>{
    btn.addEventListener('click', ()=>openOrderDetails(btn.dataset.profileOrderOpen));
  });
  root.querySelectorAll('[data-profile-order]').forEach(card=>{
    const open = ()=>openOrderDetails(card.dataset.profileOrder);
    card.addEventListener('click', e=>{
      if(e.target.closest('a, button')) return;
      open();
    });
    card.addEventListener('keydown', e=>{
      if(e.key !== 'Enter' && e.key !== ' ') return;
      if(e.target.closest('a, button')) return;
      e.preventDefault();
      open();
    });
  });
}

function renderProfileOrders(){
  const listEl = document.getElementById('profileUserOrders');
  if(!listEl) return;

  const mine = (orders || []).filter(o=>o.isMine || o.isAssignee);
  const created = mine.filter(o=>o.isMine);
  const taken = mine.filter(o=>o.isAssignee);
  const counts = { all: mine.length, created: created.length, taken: taken.length };
  const labels = { all: 'Все', created: 'Созданные', taken: 'Взятые' };

  const tabs = document.getElementById('profileOrderTabs');
  if(tabs){
    tabs.querySelectorAll('[data-profile-order-tab]').forEach(btn=>{
      const key = btn.dataset.profileOrderTab || 'all';
      const active = key === profileOrderTab;
      btn.textContent = labels[key] + ' (' + counts[key] + ')';
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  let list = profileOrderTab === 'created' ? created : (profileOrderTab === 'taken' ? taken : mine);
  const statusRank = (status)=> status === 'taken' ? 0 : (status === 'open' ? 1 : (status === 'completed' ? 2 : 3));
  list = [...list].sort((a,b)=>{
    const diff = statusRank(a.status) - statusRank(b.status);
    if(diff) return diff;
    return new Date(b.postedAt) - new Date(a.postedAt);
  });

  const countEl = document.getElementById('profileUserOrdersCount');
  if(countEl) countEl.textContent = list.length ? list.length + ' ' + plural(list.length, 'заказ', 'заказа', 'заказов') : '';

  if(!list.length){
    const text = profileOrderTab === 'created'
      ? 'Вы ещё не создали ни одного заказа.'
      : (profileOrderTab === 'taken'
        ? 'Вы ещё не взяли ни одного заказа.'
        : 'Вы пока не создавали и не брали заказы.');
    listEl.innerHTML = '<div class="empty-state" style="margin-bottom:0">'+
      '<div class="empty-state-icon"><i data-lucide="zap" class="icon"></i></div>'+
      '<h3>Заказов пока нет</h3>'+
      '<p>'+text+'</p>'+
      '<a class="btn btn-primary" href="orders.html">К каталогу заказов</a>'+
    '</div>';
    icons();
    return;
  }

  listEl.innerHTML = list.map(profileOrderCardHTML).join('');
  bindProfileOrderCards(listEl);
  icons();
}

function initProfileOrderTabs(){
  const tabs = document.getElementById('profileOrderTabs');
  if(!tabs) return;
  tabs.addEventListener('click', e=>{
    const btn = e.target.closest('[data-profile-order-tab]');
    if(!btn) return;
    profileOrderTab = btn.dataset.profileOrderTab || 'all';
    renderProfileOrders();
  });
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

  // Категория (направление)
  if(projectFilters.category){
    list = list.filter(p=> p.category === projectFilters.category);
  }

  // Доступ: публичные / закрытые / мои проекты
  if(projectFilters.visibility === 'public'){
    list = list.filter(p=> (p.visibility || 'public') === 'public');
  } else if(projectFilters.visibility === 'private'){
    list = list.filter(p=> p.visibility === 'private');
  } else if(projectFilters.visibility === 'mine'){
    list = list.filter(p=> p.isMine || p.isMember);
  }

  // Тег
  if(projectFilters.tag){
    list = list.filter(p=> (p.tags || []).includes(projectFilters.tag));
  }

  // Бюджет (от и до)
  const minBudget = projectFilters.priceMin === '' ? NaN : Number(projectFilters.priceMin);
  const maxBudget = projectFilters.priceMax === '' ? NaN : Number(projectFilters.priceMax);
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
  if(!requireAuth('Войдите, чтобы откликаться на проекты.')) return;

  if(p.applied){
    toast('Отклик уже отправлен', 'Этот проект уже в списке ваших откликов.', 'info');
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
    '<article class="spec-card frpg-glow-hover" tabindex="0" role="link" data-href="specialist.html?id='+encodeURIComponent(s.id)+'">'+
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
      cta+
    '</article>'
  );
}

function bindSpecialistCards(scope){
  scope.querySelectorAll('.spec-cta[data-sid]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const s = specialists.find(x=>String(x.id) === btn.dataset.sid);
      if(!s) return;
      if(!requireAuth('Войдите, чтобы написать специалисту.')) return;
      openMessageModal(s);
    });
  });

  // Вся карточка кликабельна — открывает профиль специалиста, кроме кнопок и ссылок
  scope.querySelectorAll('.spec-card[data-href]').forEach(card=>{
    const open = ()=>{ location.href = card.dataset.href; };
    card.addEventListener('click', e=>{
      if(e.target.closest('a, button')) return;
      open();
    });
    card.addEventListener('keydown', e=>{
      if(e.key !== 'Enter' && e.key !== ' ') return;
      if(e.target.closest('a, button')) return;
      e.preventDefault();
      open();
    });
  });
}

function renderSpecialists(){
  const grid = document.getElementById('specialistsGrid');
  if(!grid) return;
  grid.innerHTML = specialists.map(s=>specialistCardHTML(s)).join('');
  bindSpecialistCards(grid);
  icons();
}

/* ---------- Рендер: достижения ---------- */
function renderAchievements(){
  const grid = document.getElementById('achievementsGrid');
  if(!grid) return;
  const general = achievements.filter(a=> a.kind !== 'skill');
  grid.innerHTML = general.map(a=>(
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

let achievementFilter = 'all';

function renderAchievementsPage(){
  const page = document.getElementById('achievementsPage');
  if(!page) return;

  const list = Array.isArray(achievements) ? achievements : [];
  const unlockedList = currentUser && Array.isArray(currentUser.unlockedAchievements)
    ? currentUser.unlockedAchievements
    : [];
  const unlocked = new Set(unlockedList.map(String));
  const totalPoints = list.reduce((sum, a)=> sum + (Number(a.points) || 100), 0);
  const earnedPoints = list.reduce((sum, a)=>{
    return unlocked.has(String(a.id)) ? sum + (Number(a.points) || 100) : sum;
  }, 0);
  const unlockedCount = list.filter(a=> unlocked.has(String(a.id))).length;

  const summary = document.getElementById('achSummary');
  if(summary){
    if(currentUser){
      const level = Math.min(100, 1 + Math.floor(earnedPoints / 100));
      const levelStep = 100;
      const inLevel = Math.max(0, earnedPoints - (level - 1) * levelStep);
      const progress = level >= 100 ? 100 : Math.max(0, Math.min(100, Math.round(inLevel / levelStep * 100)));
      const toNext = level >= 100
        ? 'Достигнут максимальный уровень аккаунта'
        : 'До уровня ' + (level + 1) + ' — ' + Math.max(0, levelStep - inLevel) + ' очков';
      summary.innerHTML =
        '<div class="ach-summary-card">'+
          '<div class="ach-summary-main">'+
            '<div class="ach-summary-level">'+
              '<span class="ach-summary-level-label">Уровень аккаунта</span>'+
              '<strong class="fct-'+faceitTier(level)+'">'+level+'</strong>'+
            '</div>'+
            '<div class="ach-summary-info">'+
              '<h2>'+fmt(earnedPoints)+' очков опыта</h2>'+
              '<p>Открыто '+unlockedCount+' из '+list.length+' достижений. Каждые 100 очков повышают уровень аккаунта.</p>'+
            '</div>'+
          '</div>'+
          '<div class="ach-summary-progress">'+
            '<div class="ach-summary-progress-head"><span>'+toNext+'</span><span class="mono">'+inLevel+' / '+levelStep+'</span></div>'+
            '<div class="progress-track fct-'+faceitTier(level)+'"><div class="progress-fill" style="width:'+progress+'%"></div></div>'+
          '</div>'+
        '</div>';
    } else {
      summary.innerHTML =
        '<div class="ach-summary-card ach-summary-guest">'+
          '<div class="ach-summary-main">'+
            '<div class="ach-summary-icon"><i data-lucide="award" class="icon"></i></div>'+
            '<div class="ach-summary-info">'+
              '<h2>Достижения дают опыт</h2>'+
              '<p>Всего за все достижения можно получить '+fmt(totalPoints)+' очков. Войдите, чтобы открывать их и повышать уровень аккаунта.</p>'+
            '</div>'+
          '</div>'+
          '<div class="ach-summary-actions">'+
            '<a class="btn btn-primary btn-sm" href="login.html?next='+encodeURIComponent('achievements.html')+'">Войти</a>'+
            '<a class="btn btn-ghost btn-sm" href="register.html">Регистрация</a>'+
          '</div>'+
        '</div>';
    }
  }

  const tabs = document.getElementById('achTabs');
  if(tabs){
    tabs.querySelectorAll('[data-ach-filter]').forEach(btn=>{
      const value = btn.getAttribute('data-ach-filter') || 'all';
      btn.classList.toggle('active', value === achievementFilter);
      btn.onclick = ()=>{
        achievementFilter = value;
        renderAchievementsPage();
      };
    });
  }

  const filtered = list.filter(a=>{
    const isUnlocked = unlocked.has(String(a.id));
    if(achievementFilter === 'unlocked') return isUnlocked;
    if(achievementFilter === 'locked') return !isUnlocked;
    if(achievementFilter === 'general') return a.kind !== 'skill';
    if(achievementFilter === 'skill') return a.kind === 'skill';
    return true;
  });

  const count = document.getElementById('achToolbarCount');
  if(count){
    count.textContent = 'Показано ' + filtered.length + ' из ' + list.length +
      (currentUser ? ' · открыто ' + unlockedCount : '');
  }

  const listEl = document.getElementById('achievementsList');
  if(!listEl) return;
  if(!filtered.length){
    listEl.innerHTML = '<div class="empty-state ach-empty"><h3>Здесь пока пусто</h3><p>Попробуйте выбрать другой фильтр.</p></div>';
    icons();
    return;
  }

  listEl.innerHTML = filtered.map(a=>{
    const ok = unlocked.has(String(a.id));
    const points = Number(a.points) || 100;
    const skill = a.kind === 'skill' && a.skillName
      ? '<span class="tag"><i data-lucide="layers" class="icon"></i>'+esc(a.skillName)+'</span>'
      : '';
    return (
      '<article class="ach-page-card '+(ok?'unlocked':'locked')+'">'+
        '<div class="ach-page-top">'+
          '<div class="ach-page-icon"><i data-lucide="'+esc(a.icon || 'award')+'" class="icon"></i></div>'+
          '<span class="ach-page-points">+'+fmt(points)+' очков опыта</span>'+
        '</div>'+
        '<h3 class="ach-page-name">'+esc(a.name)+'</h3>'+
        '<p class="ach-page-desc">'+esc(a.description)+'</p>'+
        '<div class="ach-page-meta">'+
          '<span class="ach-status '+(ok?'is-unlocked':'is-locked')+'"><i data-lucide="'+(ok?'check-circle-2':'lock')+'" class="icon"></i>'+(ok?'Открыто':'Закрыто')+'</span>'+
          skill+
        '</div>'+
      '</article>'
    );
  }).join('');
  icons();
}

/* ---------- Рендер: страница профиля ---------- */
function renderProfilePage(){
  const page = document.getElementById('profilePage');
  if(!page) return;
  if(!currentUser) return;

  const u = currentUser;
  const myProjects = projects
    .filter(p => p.isMine || p.clientName === u.name)
    .sort((a,b)=> new Date(b.postedAt) - new Date(a.postedAt));
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if(el) el.textContent = value;
  };
  const joinedLabel = new Date(u.joinedAt).toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });

  setText('profileName', u.name);
  setText('profileLevel', u.level);
  setText('profileLevelInline', u.level);
  ['userLevelBadge','profileLevel','profileLevelInline'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.classList.add('fct-'+faceitTier(u.level));
  });
  setText('profileHandle', (u.handle || '') + (u.specialization ? ' · ' + u.specialization : ''));
  setText('profileBioFull', u.bio || 'Пока без описания.');
  setText('profileJoined', 'На платформе с ' + joinedLabel);
  setText('profileXpText', fmt(u.xp) + ' / ' + fmt(u.xpToNextLevel) + ' XP');
  setText('profileNextLevel', 'До уровня ' + (u.level + 1) + ' — ' + fmt(Math.max(0, u.xpToNextLevel - u.xp)) + ' XP');
  const fill = document.getElementById('profileXpFill');
  const track = document.getElementById('profileXpTrack');
  if(track) track.classList.add('fct-'+faceitTier(u.level));
  if(fill) fill.style.width = Math.min(100, Math.round((u.xp||0) / Math.max(1,u.xpToNextLevel) * 100)) + '%';

  const ordersEl = document.getElementById('profileOrders');
  setText('profileOrdersCount', myProjects.length ? myProjects.length + ' ' + plural(myProjects.length, 'проект', 'проекта', 'проектов') : '');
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
              '<a class="btn btn-ghost btn-sm" href="projects.html">К проектам</a>'+
            '</div>'+
          '</article>'
        )).join('')
      : '<div class="empty-state">'+
          '<div class="empty-state-icon"><i data-lucide="file-text" class="icon"></i></div>'+
          '<h3>Проектов пока нет</h3>'+
          '<p>Опишите задачу, укажите бюджет и срок — пользователи откликнутся.</p>'+
          '<button class="btn btn-primary" type="button" data-client-new-project><i data-lucide="plus" class="icon"></i>Создать проект</button>'+
        '</div>';
    ordersEl.querySelectorAll('[data-client-new-project]').forEach(btn=>{
      btn.addEventListener('click', openProjectModal);
    });
  }

  renderProfileOrders();

  const actionsEl = document.getElementById('profileActions');
  if(actionsEl){
    actionsEl.innerHTML =
      '<a href="projects.html"><i data-lucide="file-text" class="icon"></i>Просмотреть каталог проектов</a>'+
      '<a href="orders.html?status=mine"><i data-lucide="zap" class="icon"></i>Мои заказы в каталоге</a>'+
      '<a href="applications.html"><i data-lucide="send" class="icon"></i>Мои отклики</a>'+
      '<a href="services.html"><i data-lucide="briefcase" class="icon"></i>Мои услуги</a>'+
      '<a href="achievements.html"><i data-lucide="award" class="icon"></i>Достижения и опыт</a>'+
      '<button class="btn btn-ghost btn-sm" type="button" id="profileNewProjectBtn"><i data-lucide="plus" class="icon"></i>Создать проект</button>';
    const np = document.getElementById('profileNewProjectBtn');
    if(np) np.addEventListener('click', ()=> openProjectModal());
  }

  const skillList = u.skills || [];
  const skillsEl = document.getElementById('profileSkills');
  if(skillsEl){
    if(skillList.length){
      const sorted = skillList.slice().sort((a, b)=>(Number(b.level)||0) - (Number(a.level)||0));
      const pages = [];
      for(let i=0;i<sorted.length;i+=4) pages.push(sorted.slice(i, i+4));
      skillsEl.innerHTML = pages.map((page, i)=>(
        '<div class="skill-page'+(i===0?' active':'')+'">'+page.map(sk=>{
          const lvl = Math.max(1, Math.min(10, Math.round(Number(sk.level) || 1)));
          const tier = lvl;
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
      skillsEl.innerHTML = '<p class="empty-note">Направления не выбраны. <a href="settings.html">Выберите направления в настройках</a>.</p>';
      const label = document.getElementById('skillsPageLabel');
      if(label) label.textContent = '1 / 1';
    }
  }
  setText('profileSkillsCount', skillList.length ? skillList.length + ' ' + plural(skillList.length, 'направление', 'направления', 'направлений') : '');

  const reviewList = Array.isArray(u.reviews) ? u.reviews : (Array.isArray(reviews) ? reviews : []);
  setText('profileReviewsRating', '★ ' + Number(u.rating || 0).toFixed(2));
  setText('profileReviewsCount', u.reviewsCount + ' ' + plural(u.reviewsCount, 'отзыв', 'отзыва', 'отзывов'));
  const reviewsEl = document.getElementById('profileReviews');
  if(reviewsEl){
    if(!reviewList.length){
      reviewsEl.innerHTML = '<p class="empty-note">Отзывов пока нет.</p>';
    } else {
    reviewsEl.innerHTML = reviewList.map(r=>{
      return (
        '<div class="review">'+
          '<div class="review-head"><span class="review-author">'+esc(r.author)+'</span><span class="review-date">'+timeAgo(r.date)+'</span></div>'+
          '<div class="review-project">'+esc(r.project)+'</div>'+
          '<div class="review-stars">'+'<i data-lucide="star" class="icon"></i>'.repeat(r.rating)+'</div>'+
          '<p class="review-text">'+esc(r.text)+'</p>'+
        '</div>'
      );
    }).join('')
      ;
    }
  }

  const online = document.querySelector('.online-dot');
  if(online) online.style.display = u.isOnline ? '' : 'none';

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
    bindProjectActions(ordersEl);
  }

  if(specsEl){
    const top = [...specialists].sort((a,b)=>a.rank-b.rank).slice(0,3);
    specsEl.innerHTML = top.map(s=>specialistCardHTML(s, { guest })).join('');
    bindSpecialistCards(specsEl);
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
        '<p>Попробуйте изменить фильтры или загляните в каталог проектов.</p>'+
        '<a class="btn btn-primary" href="projects.html"><i data-lucide="file-text" class="icon"></i>К проектам</a>'+
      '</div>';
    icons();
    return;
  }

  grid.innerHTML = list.map(o=>(
    '<article class="offer-card frpg-glow-hover">'+
      '<div class="offer-top">'+
        '<span class="tag tag-primary">'+esc(o.category || 'Услуга')+'</span>'+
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
  const categorySel = document.getElementById('serviceCategoryFilter');
  const tagSel = document.getElementById('serviceTagFilter');
  const searchInp = document.getElementById('serviceSearchFilter');
  const exactChk = document.getElementById('serviceExactFilter');
  const priceSel = document.getElementById('servicePriceFilter');
  const dateSel = document.getElementById('serviceDateFilter');
  const sortSel = document.getElementById('serviceSortFilter');
  const resetBtn = document.getElementById('resetServiceFilters');
  if(!categorySel || !tagSel || !searchInp || !exactChk || !priceSel || !dateSel || !sortSel || !resetBtn) return;

  // Категории и теги — из единой геймдев-таксономии, как в форме услуги
  const categoryOptions = ['<option value="">Все категории</option>'] +
    (categories || []).map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  const tags = new Set();
  (tagCatalog || []).forEach(group=> (group.tags || []).forEach(t=>tags.add(t)));
  const tagOptions = ['<option value="">Все теги</option>'] +
    [...tags].sort((a,b)=>a.localeCompare(b,'ru')).map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('');
  categorySel.innerHTML = categoryOptions;
  tagSel.innerHTML = tagOptions;
  categorySel.value = serviceFilters.category;
  tagSel.value = serviceFilters.tags;
  searchInp.value = serviceFilters.search;
  exactChk.checked = serviceFilters.exact;

  const apply = ()=>{
    serviceFilters.category = categorySel.value;
    serviceFilters.tags = tagSel.value;
    serviceFilters.search = searchInp.value;
    serviceFilters.exact = exactChk.checked;
    serviceFilters.price = priceSel.value;
    serviceFilters.date = dateSel.value;
    serviceFilters.sort = sortSel.value;
    renderServiceOffers();
  };
  categorySel.addEventListener('change', apply);
  tagSel.addEventListener('change', apply);
  searchInp.addEventListener('input', apply);
  exactChk.addEventListener('change', apply);
  priceSel.addEventListener('change', apply);
  dateSel.addEventListener('change', apply);
  sortSel.addEventListener('change', apply);
  resetBtn.addEventListener('click', ()=>{
    serviceFilters = { category: '', price: '', date: '', sort: 'new', search: '', exact: false, tags: '' };
    categorySel.value = ''; tagSel.value = ''; searchInp.value = ''; exactChk.checked = false;
    priceSel.value = ''; dateSel.value = ''; sortSel.value = 'new';
    renderServiceOffers();
  });
}

function updateServiceFilterSpecs(){
  const categorySel = document.getElementById('serviceCategoryFilter');
  if(!categorySel) return;
  categorySel.value = serviceFilters.category;
  const tagSel = document.getElementById('serviceTagFilter');
  if(tagSel) tagSel.value = serviceFilters.tags;
  const searchInp = document.getElementById('serviceSearchFilter');
  if(searchInp) searchInp.value = serviceFilters.search;
  const exactChk = document.getElementById('serviceExactFilter');
  if(exactChk) exactChk.checked = serviceFilters.exact;
}

function filterAndSortServices(){
  let list = [...serviceOffers];

  // Категория
  if(serviceFilters.category){
    list = list.filter(o=> o.category === serviceFilters.category);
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
    {label:'Проектов', value: fmt(platformStats.activeProjects), icon:'file-text'}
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
        '<a class="btn btn-ghost btn-sm" href="projects.html">К проектам</a>'+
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
        '<a class="btn btn-primary" href="projects.html"><i data-lucide="file-text" class="icon"></i>Просмотреть каталог проектов</a>'+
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
      (s.category ? '<span class="tag tag-primary">'+esc(s.category)+'</span>' : '')+
      '<p class="service-desc">'+esc(s.description)+'</p>'+
      (s.tags && s.tags.length ? '<div class="offer-tags">'+s.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>' : '')+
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
  icons();
}

function renderSettingsSkillEditor(){
  const box = document.getElementById('settingsSkillEditor');
  if(!box) return;
  const mine = new Map(((currentUser && currentUser.skills) || []).map(s=>[String(s.id), Math.max(1, Number(s.level) || 1)]));
  box.innerHTML = skills.map(sk=>{
    const checked = mine.has(String(sk.id));
    const lvl = checked ? mine.get(String(sk.id)) : 1;
    return '<label class="skill-editor-row">'+
      '<input type="checkbox" name="skill" value="'+esc(sk.id)+'"'+(checked?' checked':'')+' />'+
      '<span class="skill-editor-name">'+esc(sk.name)+'</span>'+
      '<span class="tag'+(checked?' tag-primary':'')+'">'+(checked ? 'ур. ' + lvl : 'не выбрано')+'</span>'+
    '</label>';
  }).join('');
  const counter = document.getElementById('settingsSkillsCount');
  if(counter) counter.textContent = mine.size + ' из ' + skills.length;
  box.querySelectorAll('.skill-editor-row input[type="checkbox"]').forEach(cb=>{
    cb.addEventListener('change', ()=>{
      const picked = box.querySelectorAll('input[type="checkbox"]:checked').length;
      if(counter) counter.textContent = picked + ' из ' + skills.length;
      const tag = cb.closest('.skill-editor-row').querySelector('.tag');
      if(tag){
        const item = ((currentUser && currentUser.skills) || []).find(s=>String(s.id) === String(cb.value));
        tag.textContent = cb.checked ? (item ? 'ур. ' + Math.max(1, Number(item.level) || 1) : 'ур. 1') : 'не выбрано';
        tag.classList.toggle('tag-primary', cb.checked);
      }
    });
  });
  icons();
}

function renderAll(){
  renderStats();
  renderProfile();
  renderCategories();
  renderProjects();
  renderOrders();
  renderSpecialists();
  renderAchievements();
  renderAchievementsPage();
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
          (opts.hideCancel ? '' : '<button type="button" class="btn btn-ghost" data-modal-close>Отмена</button>')+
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

/* Один тег показываем только в одной группе, чтобы списки фильтра и формы совпадали */
function uniqueTagGroups(){
  const seen = new Set();
  return (tagCatalog || []).map(group=>{
    const tags = (group.tags || []).filter(tag=>{
      if(seen.has(tag)) return false;
      seen.add(tag);
      return true;
    });
    return { category: group.category, tags };
  }).filter(group=>group.tags.length);
}

function openProjectModal(){
  const catOptions = categories.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  const roleOptions = projectRoles.map(r=>'<option value="'+esc(r)+'">'+esc(r)+'</option>').join('');
  const tagGroups = uniqueTagGroups().map(group=>(
    '<div class="tag-group">'+
      '<div class="tag-group-name">'+esc(group.category)+'</div>'+
      '<div class="tag-chips">'+
        (group.tags || []).map(tag=>'<label class="tag-check"><input type="checkbox" value="'+esc(tag)+'" /><span>'+esc(tag)+'</span></label>').join('')+
      '</div>'+
    '</div>'
  )).join('');

  const selectedTags = new Set();
  const invites = [];

  openModal({
    title: 'Новый проект',
    subtitle: 'Опишите задачу, выберите доступ и соберите команду.',
    submitText: 'Опубликовать проект',
    wide: true,
    body:
      '<div class="modal-grid">'+
        '<label class="field modal-field-full"><span class="field-label">Название проекта</span>'+
          '<input name="title" maxlength="120" placeholder="Например: Собрать игровой прототип на Unity" required /></label>'+
        '<label class="field"><span class="field-label">Категория</span>'+
          '<select name="category">'+catOptions+'</select></label>'+
        '<label class="field"><span class="field-label">Бюджет, ₽</span>'+
          '<input name="budget" type="number" min="100" max="10000000" step="500" placeholder="50000" required /></label>'+
        '<label class="field"><span class="field-label">Срок, дней</span>'+
          '<input name="deadlineDays" type="number" min="1" max="365" placeholder="14" required /></label>'+
        '<div class="field modal-field-full"><span class="field-label">Доступ к проекту</span>'+
          '<div class="visibility-options">'+
            '<label class="visibility-option">'+
              '<input type="radio" name="visibility" value="public" checked />'+
              '<span class="vis-icon"><i data-lucide="globe" class="icon"></i></span>'+
              '<span><strong>Публичный</strong><small>Виден всем в каталоге, откликнуться может любой пользователь.</small></span>'+
            '</label>'+
            '<label class="visibility-option">'+
              '<input type="radio" name="visibility" value="private" />'+
              '<span class="vis-icon"><i data-lucide="lock" class="icon"></i></span>'+
              '<span><strong>Закрытый</strong><small>Виден только вам и приглашённым участникам.</small></span>'+
            '</label>'+
          '</div>'+
        '</div>'+
        '<div class="field modal-field-full"><span class="field-label">Теги по категориям</span>'+
          '<div class="tag-picker" id="modalTagPicker">'+tagGroups+'</div>'+
          '<p class="modal-hint">Отметьте подходящие технологии и направления — до 8 тегов.</p>'+
        '</div>'+
        '<label class="field modal-field-full"><span class="field-label">Описание</span>'+
          '<textarea name="description" rows="5" maxlength="1200" placeholder="Что нужно сделать, какие требования и ожидания..." required></textarea></label>'+
        '<div class="field modal-field-full"><span class="field-label">Пригласить участников</span>'+
          '<div class="invite-controls">'+
            '<input id="modalInviteNickname" maxlength="21" placeholder="@nickname" aria-label="Ник участника" />'+
            '<select id="modalInviteRole" aria-label="Роль участника">'+roleOptions+'</select>'+
            '<button class="btn btn-ghost btn-sm" id="modalInviteAdd" type="button">Добавить</button>'+
          '</div>'+
          '<div class="invite-list" id="modalInviteList"></div>'+
          '<p class="modal-hint">Участники получат доступ к проекту и общему чату. Управлять ролями можно на странице проекта.</p>'+
        '</div>'+
      '</div>',
    onSubmit: async (fd)=>{
      const payload = {
        title: formValue(fd, 'title'),
        description: formValue(fd, 'description'),
        category: formValue(fd, 'category'),
        budget: Number(formValue(fd, 'budget')),
        deadlineDays: Number(formValue(fd, 'deadlineDays')),
        visibility: formValue(fd, 'visibility') === 'private' ? 'private' : 'public',
        tags: [...selectedTags],
        members: invites.map(x=>({ nickname: x.nickname, role: x.role }))
      };
      if(payload.title.length < 5) throw new Error('Название — минимум 5 символов.');
      if(payload.description.length < 20) throw new Error('Описание — минимум 20 символов.');
      if(!Number.isFinite(payload.budget) || payload.budget < 100) throw new Error('Укажите бюджет от 100 ₽.');
      if(!Number.isFinite(payload.deadlineDays) || payload.deadlineDays < 1) throw new Error('Укажите срок в днях.');

      if(!API_MODE){
        const owner = currentUser ? currentUser : null;
        const members = [];
        if(owner){
          members.push({
            id: String(owner.id), name: owner.name, handle: owner.handle,
            specialization: owner.specialization, avatarInitials: owner.avatarInitials,
            grad: owner.grad, role: 'Владелец'
          });
        }
        invites.forEach(inv=>{
          const spec = specialists.find(s=>String(s.handle || '').replace(/^@/, '').toLowerCase() === inv.nickname);
          if(spec && (!owner || String(spec.id) !== String(owner.id))){
            members.push({
              id: String(spec.id), name: spec.name, handle: spec.handle,
              specialization: spec.specialization, avatarInitials: spec.avatarInitials,
              grad: spec.grad, role: inv.role
            });
          }
        });
        projects.unshift({
          id:'p'+Date.now(), title:payload.title, description:payload.description,
          clientName:owner ? owner.name : 'Вы',
          category:payload.category, budget:payload.budget,
          applicantsCount:0, deadlineDays:payload.deadlineDays,
          tags:payload.tags, postedAt:new Date().toISOString(),
          visibility:payload.visibility, members, membersCount:members.length,
          isMine:!!owner, isMember:!!owner, canChat:!!owner, myRole: owner ? 'Владелец' : null,
          author: owner
        });
        platformStats.activeProjects += 1;
        renderProjects();
        renderGuestPage();
        renderStats();
        toast('Проект опубликован', '«'+payload.title+'» появился в каталоге.');
        return;
      }

      const res = await api('/api/projects', { method:'POST', body:payload });
      toast('Проект опубликован', '«'+payload.title+'» готов — приглашайте команду и общайтесь в чате.');
      if(res && res.id){
        location.href = 'project.html?id=' + encodeURIComponent(res.id);
        return;
      }
      await refreshData();
    }
  });

  const root = document.getElementById('modalRoot');
  if(!root) return;
  const form = root.querySelector('.modal-form');
  if(!form) return;

  // Теги
  form.querySelectorAll('#modalTagPicker .tag-check input').forEach(input=>{
    input.addEventListener('change', ()=>{
      if(input.checked){
        if(selectedTags.size >= 8 && !selectedTags.has(input.value)){
          input.checked = false;
          toast('Слишком много тегов', 'Можно выбрать не больше 8 тегов.', 'info');
          return;
        }
        selectedTags.add(input.value);
      } else {
        selectedTags.delete(input.value);
      }
    });
  });

  // Приглашения
  const nickInput = form.querySelector('#modalInviteNickname');
  const roleSelect = form.querySelector('#modalInviteRole');
  const addBtn = form.querySelector('#modalInviteAdd');
  const listEl = form.querySelector('#modalInviteList');

  const renderInvites = ()=>{
    if(!listEl) return;
    listEl.innerHTML = invites.map((inv, idx)=>(
      '<span class="invite-chip">@'+esc(inv.nickname)+' · '+esc(inv.role)+
        '<button type="button" data-invite-remove="'+idx+'" aria-label="Убрать"><i data-lucide="x" class="icon" style="width:.875rem;height:.875rem"></i></button>'+
      '</span>'
    )).join('');
    listEl.querySelectorAll('[data-invite-remove]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        invites.splice(Number(btn.getAttribute('data-invite-remove')), 1);
        renderInvites();
      });
    });
    icons();
  };

  const addInvite = ()=>{
    if(!nickInput) return;
    const nickname = nickInput.value.trim().replace(/^@+/, '').toLowerCase();
    if(!nickname) return;
    if(!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(nickname)){
      toast('Некорректный ник', 'Ник — от 3 до 20 символов: латиница, цифры, точка, дефис.', 'error');
      return;
    }
    if(invites.some(x=>x.nickname === nickname)){
      toast('Уже добавлен', '@'+nickname+' уже в списке приглашённых.', 'info');
      return;
    }
    invites.push({ nickname, role: roleSelect ? roleSelect.value : 'Участник' });
    nickInput.value = '';
    renderInvites();
  };

  if(addBtn) addBtn.addEventListener('click', addInvite);
  if(nickInput){
    nickInput.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){ e.preventDefault(); addInvite(); }
    });
  }
  renderInvites();
}

function openServiceModal(){
  if(!requireAuth('Войдите, чтобы добавить услугу.')) return;

  const catOptions = categories.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>').join('');
  const tagGroups = uniqueTagGroups().map(group=>(
    '<div class="tag-group">'+
      '<div class="tag-group-name">'+esc(group.category)+'</div>'+
      '<div class="tag-chips">'+
        (group.tags || []).map(tag=>'<label class="tag-check"><input type="checkbox" value="'+esc(tag)+'" /><span>'+esc(tag)+'</span></label>').join('')+
      '</div>'+
    '</div>'
  )).join('');
  const selectedTags = new Set();

  openModal({
    title: 'Новая услуга',
    subtitle: 'Услуга появится на странице «Мои услуги».',
    submitText: 'Добавить услугу',
    wide: true,
    body:
      '<div class="modal-grid">'+
        '<label class="field modal-field-full"><span class="field-label">Название</span>'+
          '<input name="title" maxlength="100" placeholder="Игровой прототип на Unity" required /></label>'+
        '<label class="field"><span class="field-label">Категория</span>'+
          '<select name="category">'+catOptions+'</select></label>'+
        '<label class="field"><span class="field-label">Цена, ₽</span>'+
          '<input name="price" type="number" min="500" step="500" placeholder="65000" required /></label>'+
        '<label class="field"><span class="field-label">Срок, дней</span>'+
          '<input name="deliveryDays" type="number" min="1" max="365" placeholder="10" required /></label>'+
        '<div class="field modal-field-full"><span class="field-label">Теги по категориям</span>'+
          '<div class="tag-picker" id="serviceTagPicker">'+tagGroups+'</div>'+
          '<p class="modal-hint">Отметьте подходящие технологии и направления — до 8 тегов.</p>'+
        '</div>'+
        '<label class="field modal-field-full"><span class="field-label">Описание</span>'+
          '<textarea name="description" rows="4" maxlength="600" placeholder="Что входит в услугу, что получит заказчик" required></textarea></label>'+
      '</div>',
    onSubmit: async (fd)=>{
      const payload = {
        title: formValue(fd, 'title'),
        description: formValue(fd, 'description'),
        category: formValue(fd, 'category'),
        price: Number(formValue(fd, 'price')),
        deliveryDays: Number(formValue(fd, 'deliveryDays')),
        tags: [...selectedTags]
      };
      if(payload.title.length < 5) throw new Error('Название — минимум 5 символов.');
      if(payload.description.length < 10) throw new Error('Описание — минимум 10 символов.');
      if(!payload.category) throw new Error('Выберите категорию услуги.');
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

  const root = document.getElementById('modalRoot');
  const form = root ? root.querySelector('.modal-form') : null;
  if(!form) return;
  form.querySelectorAll('#serviceTagPicker .tag-check input').forEach(input=>{
    input.addEventListener('change', ()=>{
      if(input.checked){
        if(selectedTags.size >= 8 && !selectedTags.has(input.value)){
          input.checked = false;
          toast('Слишком много тегов', 'Можно выбрать не больше 8 тегов.', 'info');
          return;
        }
        selectedTags.add(input.value);
      } else {
        selectedTags.delete(input.value);
      }
    });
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

async function saveProfileSkills(){
  if(!currentUser) return;
  const box = document.getElementById('settingsSkillEditor');
  const btn = document.getElementById('saveProfileSkillsBtn');
  if(!box) return;

  const chosen = [];
  box.querySelectorAll('.skill-editor-row').forEach(row=>{
    const cb = row.querySelector('input[type="checkbox"]');
    if(!cb || !cb.checked) return;
    chosen.push({ id: cb.value });
  });

  if(!API_MODE){
    currentUser.skills = chosen.map(x=>{
      const base = skills.find(s=>s.id === x.id) || { id:x.id, name:x.id };
      const old = (currentUser.skills || []).find(s=>String(s.id) === String(x.id));
      return Object.assign({}, base, { level: old ? old.level : 1 });
    });
    renderSettingsPage();
    renderProfilePage();
    toast('Направления обновлены', 'Демо-режим: изменения не сохранятся.', 'info');
    return;
  }

  const label = btn ? btn.innerHTML : '';
  if(btn){ btn.disabled = true; btn.textContent = 'Сохраняем...'; }
  try {
    const res = await api('/api/me', { method:'PATCH', body:{ skills: chosen } });
    if(res && res.user) currentUser = res.user;
    toast('Направления сохранены', chosen.length ? 'Выбранные направления отображаются в профиле.' : 'Список направлений очищен.');
    renderSettingsPage();
    renderProfilePage();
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

    const label = submit ? submit.innerHTML : '';

    if(API_MODE){
      if(submit){ submit.disabled = true; submit.textContent = 'Создаём аккаунт...'; }
      try {
        const data = await api('/api/register', { method:'POST', body:{ firstName, lastName, nickname, email, password, terms:true } });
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
      successText.textContent = 'Добро пожаловать, ' + firstName + '! Теперь можно размещать заказы, откликаться и расти в уровне.';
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
    if(!requireAuth('Войдите, чтобы создать проект.')) return;
    openProjectModal();
  };
  const newProject = document.getElementById('newProjectBtn');
  if(newProject) newProject.addEventListener('click', openProject);
  const newProjectMobile = document.getElementById('newProjectBtnMobile');
  if(newProjectMobile) newProjectMobile.addEventListener('click', openProject);

  const newOrderBtn = document.getElementById('newOrderBtn');
  if(newOrderBtn) newOrderBtn.addEventListener('click', ()=>{
    if(!requireAuth('Войдите, чтобы создать заказ.')) return;
    openOrderModal();
  });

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
      toast('Проект не указан', '', 'error');
      location.href = 'projects.html';
      return;
    }
    try {
      const project = await api(`/api/project?id=${id}`);
      renderProjectPage(project);
      if(project.isMine){
        const apps = await api(`/api/project/applications?projectId=${id}`);
        renderProjectApplications(apps.applications || []);
      }
    } catch (e){
      if(e.status === 403){
        const page = document.getElementById('projectPage');
        if(page){
          page.innerHTML = '<div class="empty-state"><h3>Закрытый проект</h3><p>Доступ к этому проекту есть только у автора и приглашённых участников.</p><a class="btn btn-primary" href="projects.html">Вернуться к проектам</a></div>';
        }
      } else {
        toast('Не удалось загрузить проект', e.message, 'error');
      }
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

  if(name === 'orders.html'){
    const params = new URLSearchParams(location.search);
    const orderId = params.get('order');
    if(orderId) openOrderDetails(orderId);
    return;
  }

  if(name === 'messages.html'){
    await renderMessagesPage();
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
  el('projectMeta', `${p.category} · ${p.deadlineDays} дн. · награда ${fmt(p.xpReward || 0)} XP`);
  el('projectBudget', formatMoney(p.budget));
  el('projectDeadline', `${p.deadlineDays} дн.`);
  el('projectApplicants', p.applicantsCount);
  el('projectMembersCount', (p.members || []).length);
  el('projectStatus', p.status === 'open' ? 'Открыт' : (p.status === 'closed' ? 'Закрыт' : 'Завершён'));
  el('projectClient', p.clientName ? p.clientName : '—');

  const badges = document.getElementById('projectBadges');
  if(badges){
    const parts = [];
    parts.push(p.visibility === 'private'
      ? '<span class="tag tag-private"><i data-lucide="lock" class="icon"></i>Закрытый проект</span>'
      : '<span class="tag tag-public"><i data-lucide="globe" class="icon"></i>Публичный проект</span>');
    parts.push('<span class="tag">'+esc(p.category)+'</span>');
    if(p.myRole) parts.push('<span class="tag">Ваша роль: '+esc(p.myRole)+'</span>');
    badges.innerHTML = parts.join('');
  }

  const tagsEl = document.getElementById('projectTags');
  if(tagsEl) tagsEl.innerHTML = (p.tags || []).map(t=>`<span class="tag">${esc(t)}</span>`).join('');

  const applyBtn = document.getElementById('projectApplyBtn');
  const clientLink = document.getElementById('projectClientLink');
  const appSection = document.getElementById('projectApplicationsSection');

  if(applyBtn){
    const guest = !currentUser;
    const joined = !guest && (p.isMine || p.isMember);
    applyBtn.style.display = '';
    applyBtn.disabled = guest || joined || p.status !== 'open';
    applyBtn.onclick = ()=>{
      if(guest){ location.href = loginUrl('project.html?id=' + p.id); return; }
      applyToProject(p, applyBtn);
    };
    if(joined || p.status !== 'open'){
      applyBtn.style.display = 'none';
    }
  }

  const actions = document.getElementById('projectActions');
  if(actions){
    let completeBtn = document.getElementById('projectCompleteBtn');
    if(!completeBtn){
      completeBtn = document.createElement('button');
      completeBtn.id = 'projectCompleteBtn';
      completeBtn.type = 'button';
      completeBtn.className = 'btn btn-ghost btn-lg';
      completeBtn.innerHTML = '<i data-lucide="check-check" class="icon" style="width:1.25rem;height:1.25rem"></i>Завершить проект';
      actions.appendChild(completeBtn);
    }
    if(currentUser && p.isMine && p.status === 'open'){
      completeBtn.style.display = '';
      completeBtn.disabled = false;
      completeBtn.onclick = ()=>completeProject(p, completeBtn);
    } else {
      completeBtn.style.display = 'none';
    }
  }

  if(clientLink){
    if(p.author && (!currentUser || String(p.author.id) !== String(currentUser.id))){
      clientLink.href = `messages.html?with=${p.author.id}`;
      clientLink.style.display = currentUser ? '' : 'none';
    } else {
      clientLink.style.display = 'none';
    }
  }

  if(appSection){
    if(currentUser && p.isMine){
      appSection.classList.remove('hidden');
    } else {
      appSection.classList.add('hidden');
    }
  }

  renderProjectMembers(p);
  setupProjectChat(p);

  icons();
}

async function completeProject(p, btn){
  if(!currentUser) return;
  if(btn) btn.disabled = true;
  try {
    const res = await api(`/api/project/${encodeURIComponent(p.id)}`, { method:'PATCH', body:{ status:'completed' } });
    const mine = (res.rewards || []).find(r=>String(r.userId) === String(currentUser.id));
    p.status = 'completed';
    const statusEl = document.getElementById('projectStatus');
    if(statusEl) statusEl.textContent = 'Завершён';
    if(btn) btn.style.display = 'none';

    if(mine){
      toast('Проект завершён', '+' + fmt(mine.xpGained) + ' XP' + (mine.levelUps ? ' · новый уровень ' + mine.level : ''));
    } else {
      toast('Проект завершён', 'Опыт начислен участникам проекта.');
    }
    await refreshData();
  } catch(e){
    if(btn) btn.disabled = false;
    toast('Не удалось завершить проект', e.message, 'error');
  }
}

function renderProjectMembers(p){
  const list = document.getElementById('projectMembersList');
  const countBadge = document.getElementById('projectMembersCountBadge');
  const inviteBuilder = document.getElementById('projectInviteBuilder');
  const isOwner = !!p.isMine;
  const members = p.members || [];

  if(countBadge) countBadge.textContent = members.length + ' ' + plural(members.length, 'участник', 'участника', 'участников');

  if(list){
    if(!members.length){
      list.innerHTML = '<div class="project-chat-empty">У проекта пока нет участников.</div>';
    } else {
      list.innerHTML = members.map(m=>{
        const ownerRole = m.role === 'Владелец' || (p.author && String(m.id) === String(p.author.id));
        let controls = '';
        if(isOwner && !ownerRole){
          const options = projectRoles.map(r=>'<option value="'+esc(r)+'"'+(r===m.role?' selected':'')+'>'+esc(r)+'</option>').join('');
          controls = '<select class="member-role-select" data-member-role="'+esc(m.id)+'" aria-label="Роль участника">'+options+'</select>'+
            '<button class="member-remove" type="button" data-member-remove="'+esc(m.id)+'" title="Удалить участника" aria-label="Удалить участника"><i data-lucide="user-minus" class="icon"></i></button>';
        }
        return '<div class="project-member">'+
          '<div class="project-member-avatar '+esc(m.grad || 'grad-1')+'">'+esc(m.avatarInitials || 'U')+'</div>'+
          '<div class="project-member-main">'+
            '<div class="project-member-name">'+esc(m.name)+
              (ownerRole ? '<span class="member-role-badge owner">Владелец</span>' : '<span class="member-role-badge">'+esc(m.role)+'</span>')+
            '</div>'+
            '<div class="project-member-handle">'+esc(m.handle || '')+(m.specialization ? ' · '+esc(m.specialization) : '')+'</div>'+
          '</div>'+
          controls+
        '</div>';
      }).join('');

      list.querySelectorAll('[data-member-role]').forEach(sel=>{
        sel.addEventListener('change', ()=> changeProjectMemberRole(p, sel.getAttribute('data-member-role'), sel.value));
      });
      list.querySelectorAll('[data-member-remove]').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const member = members.find(x=>String(x.id) === btn.getAttribute('data-member-remove'));
          removeProjectMember(p, btn.getAttribute('data-member-remove'), member ? member.name : '');
        });
      });
    }
  }

  if(inviteBuilder) inviteBuilder.classList.toggle('hidden', !isOwner);

  const roleSel = document.getElementById('projectInviteRole');
  if(roleSel && !roleSel.options.length){
    roleSel.innerHTML = projectRoles.map(r=>'<option value="'+esc(r)+'">'+esc(r)+'</option>').join('');
  }
  const inviteBtn = document.getElementById('projectInviteBtn');
  const inviteInput = document.getElementById('projectInviteNickname');
  if(inviteBtn && !inviteBtn.dataset.bound){
    inviteBtn.dataset.bound = '1';
    inviteBtn.addEventListener('click', ()=> inviteProjectMember(p));
  }
  if(inviteInput && !inviteInput.dataset.bound){
    inviteInput.dataset.bound = '1';
    inviteInput.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){ e.preventDefault(); inviteProjectMember(p); }
    });
  }
  icons();
}

async function inviteProjectMember(p){
  const input = document.getElementById('projectInviteNickname');
  const roleSel = document.getElementById('projectInviteRole');
  const btn = document.getElementById('projectInviteBtn');
  const nickname = (input ? input.value : '').trim().replace(/^@+/, '');
  const role = roleSel ? roleSel.value : 'Участник';
  if(!nickname){ toast('Укажите ник', 'Например: @miravex', 'error'); return; }
  if(!API_MODE){ toast('Демо-режим', 'Приглашения работают только с запущенным сервером.', 'info'); return; }

  if(btn) btn.disabled = true;
  try {
    const res = await api('/api/project/invite', { method:'POST', body:{ projectId: p.id, nickname, role } });
    p.members = res.members || p.members;
    if(input) input.value = '';
    renderProjectMembers(p);
    toast('Участник приглашён', '@' + nickname + ' получил доступ к проекту и чату.');
  } catch (err){
    toast('Не удалось пригласить', err.message, 'error');
  } finally {
    if(btn) btn.disabled = false;
  }
}

async function changeProjectMemberRole(p, userId, role){
  if(!API_MODE){ toast('Демо-режим', 'Смена ролей работает только с запущенным сервером.', 'info'); renderProjectMembers(p); return; }
  try {
    const res = await api('/api/project/member/role', { method:'POST', body:{ projectId: p.id, userId, role } });
    p.members = res.members || p.members;
    renderProjectMembers(p);
    toast('Роль обновлена', 'Новая роль: ' + role + '.');
  } catch (err){
    toast('Не удалось изменить роль', err.message, 'error');
    renderProjectMembers(p);
  }
}

async function removeProjectMember(p, userId, name){
  if(!API_MODE){ toast('Демо-режим', 'Удаление участников работает только с запущенным сервером.', 'info'); return; }
  if(!confirm('Удалить ' + (name || 'участника') + ' из проекта?')) return;
  try {
    const res = await api('/api/project/member/remove', { method:'POST', body:{ projectId: p.id, userId } });
    p.members = res.members || p.members;
    renderProjectMembers(p);
    toast('Участник удалён', (name || 'Участник') + ' больше не имеет доступа к проекту.');
  } catch (err){
    toast('Не удалось удалить', err.message, 'error');
  }
}

/* ---------- Чат проекта ---------- */
let projectChatTimer = null;
let projectChatSignature = '';

function renderProjectChatMessages(messages){
  const el = document.getElementById('projectChatMessages');
  if(!el) return;
  if(!messages.length){
    el.innerHTML = '<div class="project-chat-empty">Сообщений пока нет. Начните обсуждение.</div>';
    return;
  }
  el.innerHTML = messages.map(m=>{
    const me = currentUser && String(currentUser.id) === String(m.userId);
    return '<div class="project-chat-msg'+(me ? ' me' : '')+'">'+
      '<div class="project-chat-meta"><strong>'+esc(m.name)+'</strong><span>'+timeAgo(m.createdAt)+'</span></div>'+
      '<div class="project-chat-text">'+esc(m.text)+'</div>'+
    '</div>';
  }).join('');
}

async function loadProjectChat(p, silent){
  const el = document.getElementById('projectChatMessages');
  if(!el) return;
  if(!API_MODE){
    el.innerHTML = '<div class="project-chat-empty">Чат доступен при запущенном сервере.</div>';
    return;
  }
  try {
    const data = await api('/api/project/chat?projectId=' + encodeURIComponent(p.id));
    const messages = data.messages || [];
    const signature = messages.map(m=>m.id).join(',');
    if(!silent || signature !== projectChatSignature){
      projectChatSignature = signature;
      renderProjectChatMessages(messages);
      el.scrollTop = el.scrollHeight;
    }
    const status = document.getElementById('projectChatStatus');
    if(status) status.textContent = messages.length + ' ' + plural(messages.length, 'сообщение', 'сообщения', 'сообщений');
  } catch (err) {
    if(!silent) el.innerHTML = '<div class="project-chat-empty">Не удалось загрузить чат: ' + esc(err.message) + '</div>';
  }
}

async function sendProjectChat(p){
  const input = document.getElementById('projectChatInput');
  const btn = document.getElementById('projectChatSendBtn');
  if(!input) return;
  const text = input.value.trim();
  if(!text) return;
  if(!API_MODE){
    toast('Демо-режим', 'Отправка сообщений работает только с запущенным сервером.', 'info');
    return;
  }
  if(btn) btn.disabled = true;
  try {
    await api('/api/project/chat', { method:'POST', body:{ projectId: p.id, text } });
    input.value = '';
    await loadProjectChat(p);
  } catch (err){
    toast('Не удалось отправить', err.message, 'error');
  } finally {
    if(btn) btn.disabled = false;
  }
}

function setupProjectChat(p){
  const section = document.getElementById('projectChatSection');
  if(!section) return;
  if(projectChatTimer){ clearInterval(projectChatTimer); projectChatTimer = null; }
  projectChatSignature = '';

  const status = document.getElementById('projectChatStatus');
  const hint = document.getElementById('projectChatHint');
  const input = document.getElementById('projectChatInput');
  const btn = document.getElementById('projectChatSendBtn');
  const messagesEl = document.getElementById('projectChatMessages');

  if(!p.author){
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');

  const canChat = !!p.canChat && !!currentUser;
  if(!canChat){
    if(status) status.textContent = 'Только для участников';
    if(messagesEl) messagesEl.innerHTML = '<div class="project-chat-empty">Чат доступен только участникам проекта.</div>';
    if(input) input.disabled = true;
    if(btn) btn.disabled = true;
    if(hint){
      hint.classList.remove('hidden');
      hint.textContent = p.visibility === 'private'
        ? 'Это закрытый проект: чат доступен автору и приглашённым участникам.'
        : 'Войдите и попросите автора пригласить вас, чтобы присоединиться к чату.';
    }
    return;
  }

  if(hint) hint.classList.add('hidden');
  if(input){ input.disabled = false; input.value = ''; }
  if(btn) btn.disabled = false;

  input.onkeydown = (e)=>{
    if(e.key === 'Enter'){ e.preventDefault(); sendProjectChat(p); }
  };
  btn.onclick = ()=> sendProjectChat(p);

  loadProjectChat(p);
  projectChatTimer = setInterval(()=> loadProjectChat(p, true), 8000);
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
    const unlocked = new Set((s.unlockedAchievements || []).map(String));
    const earned = achievements.filter(a=> unlocked.has(String(a.id)));
    achEl.innerHTML = earned.length
      ? earned.map(a=>`<div class="ach-mini"><div class="ach-mini-icon"><i data-lucide="${esc(a.icon)}" class="icon"></i></div><div><div class="ach-mini-name">${esc(a.name)}</div><div class="ach-mini-desc">${esc(a.description)}</div></div></div>`).join('')
      : '<div class="ach-mini ach-empty"><div class="ach-mini-desc">Полученных достижений пока нет.</div></div>';
  }

  renderSpecialistReviews(s);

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

function reviewCardHTML(r){
  return '<div class="review">'+
    '<div class="review-head"><span class="review-author">'+esc(r.author)+'</span><span class="review-date">'+timeAgo(r.date)+'</span></div>'+
    '<div class="review-project">'+esc(r.project)+'</div>'+
    '<div class="review-stars">'+'<i data-lucide="star" class="icon"></i>'.repeat(Math.max(0, Math.min(5, Number(r.rating) || 0)))+'</div>'+
    '<p class="review-text">'+esc(r.text)+'</p>'+
  '</div>';
}

function renderSpecialistReviews(s){
  const section = document.getElementById('specReviewsSection');
  if(section) section.classList.remove('hidden');

  const list = Array.isArray(s.reviews) ? s.reviews : [];
  const listEl = document.getElementById('specReviews');
  if(listEl){
    listEl.innerHTML = list.length
      ? list.map(reviewCardHTML).join('')
      : '<p class="empty-note">Отзывов пока нет. Станьте первым, кто поделится впечатлениями.</p>';
  }

  const summary = document.getElementById('specReviewsSummary');
  if(summary){
    const count = Math.max(Number(s.reviewsCount) || 0, list.length);
    const rating = Number(s.rating) || 0;
    summary.innerHTML =
      '<span class="reviews-rating">★ ' + rating.toFixed(2) + '</span>' +
      '<span>' + count + ' ' + plural(count, 'отзыв', 'отзыва', 'отзывов') + '</span>';
  }

  const wrap = document.getElementById('specReviewFormWrap');
  if(!wrap) return;

  if(!currentUser){
    wrap.innerHTML =
      '<div class="review-form-cta">'+
        '<p>Войдите, чтобы оставить отзыв специалисту.</p>'+
        '<a class="btn btn-primary btn-sm" href="'+esc(loginUrl('specialist.html?id=' + s.id))+'">Войти и оставить отзыв</a>'+
      '</div>';
    return;
  }
  if(String(currentUser.id) === String(s.id)){
    wrap.innerHTML = '<div class="review-form-cta"><p>Это ваш профиль. Отзывы оставляют другие пользователи.</p></div>';
    return;
  }

  wrap.innerHTML =
    '<form class="review-form" id="specReviewForm" novalidate>'+
      '<div class="review-form-top">'+
        '<strong>Оставить отзыв</strong>'+
        '<div class="rating-input" id="specReviewRating" role="radiogroup" aria-label="Оценка специалиста">'+
          [1,2,3,4,5].map(n=>'<button type="button" class="rating-star'+(n<=5?' active':'')+'" data-rating="'+n+'" aria-label="'+n+' из 5" aria-pressed="'+(n<=5?'true':'false')+'"><i data-lucide="star" class="icon"></i></button>').join('')+
        '</div>'+
      '</div>'+
      '<input type="hidden" id="specReviewRatingValue" value="5" />'+
      '<label class="field"><span>Проект</span><input id="specReviewProject" maxlength="120" placeholder="Название проекта или заказа" required /></label>'+
      '<label class="field"><span>Отзыв</span><textarea id="specReviewText" rows="4" maxlength="600" placeholder="Расскажите о сотрудничестве: сроки, качество, общение" required></textarea></label>'+
      '<div class="review-form-actions">'+
        '<button class="btn btn-primary" type="submit"><i data-lucide="send" class="icon"></i>Отправить отзыв</button>'+
        '<span class="review-form-hint" id="specReviewRatingHint">Оценка: 5 из 5</span>'+
      '</div>'+
    '</form>';

  const ratingBox = document.getElementById('specReviewRating');
  const ratingValue = document.getElementById('specReviewRatingValue');
  const ratingHint = document.getElementById('specReviewRatingHint');
  const setRating = (value)=>{
    const v = Math.max(1, Math.min(5, Number(value) || 5));
    ratingValue.value = v;
    ratingHint.textContent = 'Оценка: ' + v + ' из 5';
    ratingBox.querySelectorAll('.rating-star').forEach(b=>{
      const active = Number(b.getAttribute('data-rating')) <= v;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  ratingBox.querySelectorAll('.rating-star').forEach(b=>{
    b.onclick = ()=> setRating(b.getAttribute('data-rating'));
  });
  setRating(5);

  const form = document.getElementById('specReviewForm');
  form.onsubmit = async (e)=>{
    e.preventDefault();
    const projectInput = document.getElementById('specReviewProject');
    const textInput = document.getElementById('specReviewText');
    const project = projectInput.value.trim();
    const text = textInput.value.trim();
    const rating = Number(ratingValue.value) || 5;
    if(!project){
      toast('Укажите проект', 'Напишите, по какому проекту или заказу оставляете отзыв.', 'error');
      projectInput.focus();
      return;
    }
    if(text.length < 5){
      toast('Отзыв слишком короткий', 'Добавьте хотя бы несколько слов о сотрудничестве.', 'error');
      textInput.focus();
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const res = await api('/api/review', { method:'POST', body:{ userId: s.id, project, rating, text } });
      s.reviews = [res.review].concat(Array.isArray(s.reviews) ? s.reviews : []);
      s.rating = res.rating || s.rating;
      s.reviewsCount = res.reviewsCount || s.reviewsCount;
      toast('Отзыв опубликован', 'Спасибо! Он уже виден в профиле специалиста.');
      renderSpecialistPage(s);
    } catch(err){
      submit.disabled = false;
      toast('Не удалось отправить отзыв', err.message, 'error');
      if(err.status === 401) setTimeout(()=>{ location.href = loginUrl('specialist.html?id=' + s.id); }, 900);
    }
  };
  icons();
}

/* ---------- Рендер: чат ---------- */
let chatWith = null;
let chatProject = null;
let chatOrder = null;
let chatInterval = null;

function chatTargetFromUser(user){
  return {
    id: String(user.id),
    name: user.name,
    handle: user.handle || '',
    specialization: user.specialization || '',
    avatarInitials: user.avatarInitials || '',
    grad: user.grad || 'grad-1',
    lastMessage: '',
    lastAt: null,
    unread: 0
  };
}

async function ensureChatTarget(){
  if(!chatWith) return;
  if((chats || []).some(c=>String(c.id) === String(chatWith))) return;
  try {
    const data = await api('/api/user?id=' + encodeURIComponent(chatWith));
    if(data && data.user && !(chats || []).some(c=>String(c.id) === String(chatWith))){
      chats.unshift(chatTargetFromUser(data.user));
    }
  } catch(e){
    chatWith = null;
    toast('Не удалось открыть чат', e.message, 'error');
  }
}

function ensureOrderChatTarget(chatData){
  if(!chatData || !chatData.order) return;
  const o = chatData.order;
  if((orderChats || []).some(c=>String(c.id) === String(o.id))) return;
  const isAuthor = currentUser && String(o.authorId) === String(currentUser.id);
  const other = isAuthor ? o.assignee : o.author;
  orderChats.unshift({
    id: String(o.id),
    title: o.title,
    status: o.status,
    authorId: o.authorId,
    assigneeId: o.assigneeId,
    counterpartName: other ? other.name : '',
    counterpartHandle: other ? other.handle : '',
    counterpartInitials: other ? other.avatarInitials : '',
    counterpartGrad: other ? other.grad : 'grad-1',
    lastMessage: '',
    lastAt: null,
    unread: 0,
    messageCount: 0
  });
}

async function renderMessagesPage(){
  const page = document.getElementById('messagesPage');
  if(!page) return;
  const params = new URLSearchParams(location.search);
  const requestedChat = params.get('with');
  const requestedProject = params.get('project');
  const requestedOrder = params.get('order');
  if(requestedChat && /^\d+$/.test(requestedChat)){ chatWith = requestedChat; chatProject = null; chatOrder = null; }
  if(requestedProject && /^\d+$/.test(requestedProject)){ chatProject = requestedProject; chatWith = null; chatOrder = null; }
  if(requestedOrder && /^\d+$/.test(requestedOrder)){ chatOrder = requestedOrder; chatWith = null; chatProject = null; }
  if(!currentUser){
    page.innerHTML = '<div class="empty-state"><h3>Войдите, чтобы писать сообщения.</h3><p>Откройте чат из профиля специалиста или заказчика.</p><a class="btn btn-primary" href="login.html">Войти</a></div>';
    return;
  }

  if(chatWith && String(chatWith) === String(currentUser.id)){
    chatWith = null;
    toast('Нельзя написать самому себе', 'Откройте профиль другого специалиста.', 'info');
  }

  await ensureChatTarget();

  let preloadedOrderChat = null;
  if(chatOrder && !(orderChats || []).some(o=>String(o.id) === String(chatOrder))){
    try {
      preloadedOrderChat = await api(`/api/order/chat?orderId=${encodeURIComponent(chatOrder)}`);
      ensureOrderChatTarget(preloadedOrderChat);
    } catch(e){
      toast('Не удалось открыть чат заказа', e.message, 'error');
      chatOrder = null;
    }
  }

  const usersEl = document.getElementById('chatUsers');
  const msgsEl = document.getElementById('chatMessages');
  const headEl = document.getElementById('chatHead');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSendBtn');

  function clearUnread(item){
    const badge = item.querySelector('.chat-item-badge');
    if(badge) badge.remove();
    if(item.dataset.order){
      const o = (orderChats || []).find(x=>String(x.id) === String(item.dataset.order));
      if(o) o.unread = 0;
    } else if(item.dataset.id){
      const c = (chats || []).find(x=>String(x.id) === String(item.dataset.id));
      if(c) c.unread = 0;
    }
  }

  function activeItem(item){
    usersEl.querySelectorAll('.chat-user-item').forEach(x=>x.classList.remove('active'));
    item.classList.add('active');
    clearUnread(item);
    input.disabled = false;
    sendBtn.disabled = !input.value.trim();
    input.focus();
    setHead();
    loadMessages();
  }

  function renderSidebar(){
    const personal = chats || [];
    const ordersList = orderChats || [];
    const projects = projectChats || [];
    let html = '';

    if(personal.length){
      html += '<div class="chat-section-title">Личные сообщения</div>';
      html += personal.map(c=>{
        const active = !chatProject && !chatOrder && chatWith === String(c.id);
        const preview = c.lastMessage || c.handle || c.specialization || '';
        return `<div class="chat-user-item${active?' active':''}" data-id="${c.id}">
          <div class="chat-item-main">
            <span class="chat-item-name">${esc(c.name)}</span>
            <span class="chat-item-last">${esc(preview)}</span>
          </div>
          ${c.unread ? `<span class="chat-item-badge">${c.unread}</span>` : ''}
        </div>`;
      }).join('');
    }

    if(ordersList.length){
      html += '<div class="chat-section-title">Чаты заказов</div>';
      html += ordersList.map(o=>{
        const active = chatOrder === String(o.id);
        const preview = o.lastMessage || ('Заказ №' + o.id + ' · ' + (o.counterpartName || 'участник'));
        return `<div class="chat-user-item chat-order-item${active?' active':''}" data-order="${o.id}">
          <div class="chat-item-main">
            <span class="chat-item-name"><i data-lucide="package" class="icon"></i>${esc(o.title)}</span>
            <span class="chat-item-last">${esc(preview)}</span>
          </div>
          ${o.unread ? `<span class="chat-item-badge">${o.unread}</span>` : ''}
        </div>`;
      }).join('');
    }

    if(projects.length){
      html += '<div class="chat-section-title">Чаты проектов</div>';
      html += projects.map(p=>{
        const active = chatProject === String(p.id);
        return `<div class="chat-user-item chat-project-item${active?' active':''}" data-project="${p.id}">
          <div class="chat-item-main">
            <span class="chat-item-name"><i data-lucide="${p.visibility==='private'?'lock':'folder'}" class="icon"></i>${esc(p.title)}</span>
            <span class="chat-item-last">${esc(p.lastMessage || 'Чат проекта')}</span>
          </div>
          ${p.messageCount ? `<span class="chat-item-meta">${p.messageCount}</span>` : ''}
        </div>`;
      }).join('');
    }

    if(!personal.length && !ordersList.length && !projects.length){
      html = '<div class="chat-empty-note">Пока нет чатов. Напишите специалисту из его профиля или откройте чат заказа.</div>';
    }

    usersEl.innerHTML = html;
    usersEl.querySelectorAll('.chat-user-item').forEach(item=>{
      item.onclick = ()=>{
        if(item.dataset.project){
          chatProject = item.dataset.project;
          chatWith = null;
          chatOrder = null;
        } else if(item.dataset.order){
          chatOrder = item.dataset.order;
          chatWith = null;
          chatProject = null;
        } else {
          chatWith = item.dataset.id;
          chatProject = null;
          chatOrder = null;
        }
        activeItem(item);
      };
    });
    icons();

    if(chatProject){
      const selected = usersEl.querySelector('.chat-project-item[data-project="' + chatProject + '"]');
      if(selected) activeItem(selected); else chatProject = null;
    } else if(chatOrder){
      const selected = usersEl.querySelector('.chat-order-item[data-order="' + chatOrder + '"]');
      if(selected) activeItem(selected); else chatOrder = null;
    } else if(chatWith){
      const selected = usersEl.querySelector('.chat-user-item[data-id="' + chatWith + '"]');
      if(selected) activeItem(selected); else chatWith = null;
    }

    if(!chatProject && !chatOrder && !chatWith){
      headEl.textContent = 'Выберите чат';
      msgsEl.innerHTML = '';
    }
  }

  function setHead(){
    if(chatProject){
      const p = (projectChats || []).find(x=>String(x.id) === String(chatProject));
      headEl.innerHTML = '<span class="chat-head-title">' + esc(p ? 'Проект · ' + p.title : 'Чат проекта') + '</span>' +
        '<span class="chat-head-sub">Общий чат участников проекта</span>';
    } else if(chatOrder){
      const o = (orderChats || []).find(x=>String(x.id) === String(chatOrder));
      const isAuthor = o && String(o.authorId) === String(currentUser.id);
      const role = isAuthor ? 'Исполнитель' : 'Заказчик';
      const who = o
        ? (o.counterpartName || 'участник') + (o.counterpartHandle ? ' ' + o.counterpartHandle : '')
        : '';
      headEl.innerHTML = '<span class="chat-head-title">' + esc(o ? o.title : 'Чат заказа') + '</span>' +
        '<span class="chat-head-sub">Заказ №' + esc(chatOrder) + (who ? ' · ' + esc(role) + ': ' + esc(who) : '') + '</span>';
    } else if(chatWith){
      const c = (chats || []).find(x=>String(x.id) === String(chatWith));
      const name = c ? c.name : 'Личный чат';
      const handle = c && c.handle ? c.handle : '';
      headEl.innerHTML = '<span class="chat-head-title">' + esc(name) + '</span>' +
        '<span class="chat-head-sub">' + esc(handle ? 'Ник: ' + handle : 'Личные сообщения') + '</span>';
    } else {
      headEl.innerHTML = '<span class="chat-head-title">Выберите чат</span>';
    }
  }

  async function loadMessages(){
    if(chatProject){
      try {
        const data = await api(`/api/project/chat?projectId=${encodeURIComponent(chatProject)}`);
        msgsEl.innerHTML = (data.messages || []).map(m=>{
          const me = String(m.userId) === String(currentUser.id);
          return `<div class="chat-msg ${me?'me':'them'}"><div class="chat-msg-meta">${me?'Вы':esc(m.name)} · ${timeAgo(m.createdAt)}</div><div>${esc(m.text)}</div></div>`;
        }).join('');
        msgsEl.scrollTop = msgsEl.scrollHeight;
      } catch(e){
        msgsEl.innerHTML = '<p style="opacity:.7;">Не удалось загрузить сообщения проекта.</p>';
      }
      return;
    }
    if(chatOrder){
      try {
        const data = preloadedOrderChat && preloadedOrderChat.order && String(preloadedOrderChat.order.id) === String(chatOrder)
          ? preloadedOrderChat
          : await api(`/api/order/chat?orderId=${encodeURIComponent(chatOrder)}`);
        preloadedOrderChat = null;
        ensureOrderChatTarget(data);
        msgsEl.innerHTML = (data.messages || []).map(m=>{
          const me = String(m.userId) === String(currentUser.id);
          return `<div class="chat-msg ${me?'me':'them'}"><div class="chat-msg-meta">${me?'Вы':esc(m.name)} · ${timeAgo(m.createdAt)}</div><div>${esc(m.text)}</div></div>`;
        }).join('');
        msgsEl.scrollTop = msgsEl.scrollHeight;
        setHead();
      } catch(e){
        msgsEl.innerHTML = '<p style="opacity:.7;">' + esc(e.message || 'Не удалось загрузить чат заказа.') + '</p>';
      }
      return;
    }
    if(!chatWith) return;
    try {
      const data = await api(`/api/messages?with=${chatWith}`);
      const other = (chats || []).find(x=>String(x.id) === String(chatWith));
      msgsEl.innerHTML = (data.messages || []).map(m=>{
        const me = String(m.fromId) === String(currentUser.id);
        return `<div class="chat-msg ${me?'me':'them'}"><div class="chat-msg-meta">${me?'Вы':esc((other && other.name) || 'Собеседник')} · ${timeAgo(m.createdAt)}</div><div>${esc(m.text)}</div></div>`;
      }).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    } catch(e){
      msgsEl.innerHTML = '<p style="opacity:.7;">Не удалось загрузить сообщения.</p>';
    }
  }

  function updatePreview(text){
    const item = usersEl.querySelector('.chat-user-item.active .chat-item-last');
    if(item) item.textContent = text;
    if(chatOrder){
      const o = (orderChats || []).find(x=>String(x.id) === String(chatOrder));
      if(o){ o.lastMessage = text; o.lastAt = new Date().toISOString(); }
    } else if(chatWith){
      const c = (chats || []).find(x=>String(x.id) === String(chatWith));
      if(c){ c.lastMessage = text; c.lastAt = new Date().toISOString(); }
    }
  }

  input.oninput = ()=>{ sendBtn.disabled = !input.value.trim(); };
  sendBtn.onclick = async ()=>{
    const text = input.value.trim();
    if((!chatWith && !chatProject && !chatOrder) || !text) return;
    try {
      if(chatProject){
        await api('/api/project/chat', { method:'POST', body:{ projectId: chatProject, text } });
      } else if(chatOrder){
        await api('/api/order/chat', { method:'POST', body:{ orderId: chatOrder, text } });
      } else {
        await api('/api/messages', { method:'POST', body:{ toUserId: chatWith, text } });
      }
      input.value = '';
      sendBtn.disabled = true;
      updatePreview(text);
      loadMessages();
    } catch(e){
      toast('Не удалось отправить', e.message, 'error');
    }
  };

  renderSidebar();
  setHead();
  if(chatInterval) clearInterval(chatInterval);
  chatInterval = setInterval(()=>{ setHead(); loadMessages(); }, 5000);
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
  const rate = document.getElementById('setRating');

  if(lvl) lvl.textContent = currentUser.level;
  if(xp) xp.textContent = currentUser.xp + ' / ' + currentUser.xpToNextLevel + ' XP';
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

  renderSettingsSkillEditor();
  const saveSkillsBtn = document.getElementById('saveProfileSkillsBtn');
  if(saveSkillsBtn) saveSkillsBtn.onclick = saveProfileSkills;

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
  initOrderFilters();
  initProfileOrderTabs();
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

  /* Пагинация навыков: страницы листаются стрелками */
  const skillsPrev = document.getElementById('skillsPrev');
  const skillsNext = document.getElementById('skillsNext');
  if(skillsPrev) skillsPrev.addEventListener('click', ()=>showSkillsPage(-1));
  if(skillsNext) skillsNext.addEventListener('click', ()=>showSkillsPage(1));

  icons();
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
