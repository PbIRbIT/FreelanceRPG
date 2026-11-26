/* ============================================================
 * FreelanceRPG — локальная база данных SQLite.
 * Использует встроенный модуль node:sqlite (Node 22+).
 * ============================================================ */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'freelance.db'));
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

/* ---------- Схема ---------- */
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT,
    handle TEXT,
    role TEXT NOT NULL DEFAULT 'specialist',
    specialization TEXT DEFAULT '',
    level INTEGER NOT NULL DEFAULT 1,
    xp INTEGER NOT NULL DEFAULT 0,
    xp_to_next INTEGER NOT NULL DEFAULT 100,
    rank INTEGER NOT NULL DEFAULT 1000,
    rating REAL NOT NULL DEFAULT 0,
    reviews_count INTEGER NOT NULL DEFAULT 0,
    completed_projects INTEGER NOT NULL DEFAULT 0,
    completed_on_time INTEGER NOT NULL DEFAULT 0,
    earnings INTEGER NOT NULL DEFAULT 0,
    avatar_initials TEXT DEFAULT '',
    grad TEXT NOT NULL DEFAULT 'grad-5',
    is_online INTEGER NOT NULL DEFAULT 1,
    city TEXT DEFAULT '',
    joined_at TEXT NOT NULL,
    response_time TEXT DEFAULT '—',
    bio TEXT DEFAULT '',
    listed INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS skills (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS user_skills (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    level INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, skill_id)
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    delivery_days INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    projects_count INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    client_name TEXT NOT NULL,
    category TEXT NOT NULL,
    budget INTEGER NOT NULL,
    difficulty INTEGER NOT NULL,
    deadline_days INTEGER NOT NULL,
    required_level INTEGER NOT NULL,
    posted_at TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'open'
  );

  CREATE TABLE IF NOT EXISTS project_tags (
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    PRIMARY KEY (project_id, tag)
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE (project_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    to_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author TEXT NOT NULL,
    project TEXT NOT NULL,
    rating INTEGER NOT NULL,
    date TEXT NOT NULL,
    text TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    unlocked_count INTEGER NOT NULL DEFAULT 0,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TEXT NOT NULL,
    PRIMARY KEY (user_id, achievement_id)
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

/* ---------- Пароли ---------- */
function hashPassword(password){
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function checkPassword(password, stored){
  if(!stored) return false;
  const parts = stored.split(':');
  if(parts.length !== 2) return false;
  const candidate = crypto.scryptSync(password, parts[0], 64);
  const expected = Buffer.from(parts[1], 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

/* ---------- Сид ---------- */
const seedSpecialists = [
  {name:'Эльдар Воронин',handle:'@codeblade',specialization:'Fullstack-разработчик',level:78,xp:18450,xpToNext:25000,rank:1,rating:4.97,reviews:203,completed:213,onTime:198,earnings:842000,initials:'ЭВ',grad:'grad-1',online:1,skills:['React','TypeScript','Next.js','TailwindCSS','WebAssembly'],bio:'Fullstack-разработчик с 9-летним опытом. Люблю SSR и не боюсь легаси.'},
  {name:'Мира Звездина',handle:'@miravex',specialization:'Дизайнер',level:64,xp:9200,xpToNext:16000,rank:2,rating:4.92,reviews:158,completed:168,onTime:160,earnings:615000,initials:'МЗ',grad:'grad-2',online:1,skills:['Figma','TailwindCSS','Motion Design','Бренд-стратегия'],bio:'Превращаю хаос требований в чистые интерфейсы. Дизайн-системы — моя стихия.'},
  {name:'Григорий Камов',handle:'@grimforge',specialization:'Backend-разработчик',level:71,xp:14200,xpToNext:20000,rank:3,rating:4.89,reviews:187,completed:197,onTime:181,earnings:728000,initials:'ГК',grad:'grad-3',online:0,skills:['Node.js','PostgreSQL','Docker','Go'],bio:'Высоконагруженные бэкенды. PostgreSQL — мой основной инструмент.'},
  {name:'Лиэн Тенина',handle:'@liennight',specialization:'QA-инженер',level:55,xp:7100,xpToNext:12500,rank:4,rating:4.95,reviews:134,completed:142,onTime:140,earnings:489000,initials:'ЛТ',grad:'grad-4',online:1,skills:['TypeScript','Next.js','TailwindCSS'],bio:'E2E-тесты, автотесты, нагрузочное тестирование. Охочусь на баги системно.'},
  {name:'Олег Песков',handle:'@orikbard',specialization:'Копирайтер',level:49,xp:5600,xpToNext:10000,rank:5,rating:4.88,reviews:112,completed:118,onTime:110,earnings:396000,initials:'ОП',grad:'grad-5',online:0,skills:['Бренд-стратегия','Figma'],bio:'Превращаю фичи в истории, а истории — в продажи. Контент-стратегия и копирайтинг.'},
  {name:'Селена Алимова',handle:'@selenaml',specialization:'Data Scientist',level:60,xp:8800,xpToNext:15000,rank:6,rating:4.91,reviews:124,completed:131,onTime:126,earnings:552000,initials:'СА',grad:'grad-6',online:1,skills:['Python','ML / PyTorch','TypeScript'],bio:'Дистиллирую смысл из данных. ML-модели, рекомендательные системы, аналитика.'}
];

const seedProjects = [
  {title:'Восстановить работу легаси-портала на PHP',description:'Портал падает каждые 3 часа. Нужно переписать ядро авторизации и перенести на современный стек, не сломав продакшен.',clientName:'ООО «Серебряный Рог»',category:'Backend',budget:280000,difficulty:5,applicants:14,deadline:45,tags:['PHP','Рефакторинг','PostgreSQL','DevOps'],daysAgo:4,requiredLevel:40},
  {title:'Доработать лендинг — страдает конверсия',description:'Лендинг для нового продукта. Дизайн есть, но конверсия 1.2%. Нужно оживить анимациями, ускорить и добавить социальные доказательства.',clientName:'ИП Бзик',category:'Frontend',budget:65000,difficulty:3,applicants:8,deadline:12,tags:['React','Framer Motion','Landing'],daysAgo:2,requiredLevel:15},
  {title:'Разработать фирменный стиль для нового бренда',description:'Открыли новую компанию. Нужен логотип, фирменные цвета и набор иконок для соцсетей. Современный минималистичный стиль.',clientName:'Тихая Прибыль',category:'Дизайн',budget:38000,difficulty:2,applicants:21,deadline:7,tags:['Брендинг','Логотип','Иллюстрация'],daysAgo:1,requiredLevel:5},
  {title:'Подготовить инфраструктуру к пиковому трафику',description:'Подготовить инфраструктуру к распродаже: автоскейлинг, WAF, мониторинг. Ожидаем х3 трафика.',clientName:'Маркетплейс «Все Товары»',category:'DevOps',budget:145000,difficulty:4,applicants:6,deadline:21,tags:['AWS','Kubernetes','Terraform','Мониторинг'],daysAgo:6,requiredLevel:30},
  {title:'Провести UX-исследование пользователей',description:'Провести 12 глубинных интервью с нашими клиентами. Собрать инсайты и карту пути. Отчёт + презентация.',clientName:'FreelanceRPG Research',category:'Исследования',budget:72000,difficulty:3,applicants:5,deadline:18,tags:['UX-исследования','Интервью','Аналитика'],daysAgo:3,requiredLevel:20},
  {title:'Разработать мобильное приложение-компаньон',description:'iOS + Android приложение для отслеживания заказов в пути. Push-уведомления, оффлайн-режим, тёмная тема.',clientName:'Странствующие Торговцы',category:'Mobile',budget:210000,difficulty:4,applicants:11,deadline:60,tags:['React Native','iOS','Android','Push'],daysAgo:9,requiredLevel:35},
  {title:'Написать серию статей для блога',description:'Нужен лонгрид-сторителлинг для блога и серия постов. Тон — дерзкий, с юмором. Аудитория — разработчики.',clientName:'Таверна «Деплой»',category:'Контент',budget:24000,difficulty:2,applicants:17,deadline:10,tags:['Копирайтинг','SMM','Технический блог'],daysAgo:0,requiredLevel:5},
  {title:'Построить модель предсказания оттока клиентов',description:'Построить модель предсказания оттока на основе активности. Данные за 2 года. Деплой в продакшен.',clientName:'FreelanceRPG Research',category:'Data Science',budget:195000,difficulty:5,applicants:4,deadline:35,tags:['Python','PyTorch','MLOps','Аналитика'],daysAgo:7,requiredLevel:45}
];

const seedCategories = [
  ['cat1','Frontend','layout',342],['cat2','Backend','database',287],['cat3','Mobile','smartphone',156],
  ['cat4','Дизайн','palette',421],['cat5','DevOps','server',98],['cat6','Data Science','bar-chart-3',74],
  ['cat7','Контент','pen-line',213],['cat8','Исследования','search',62]
];

const seedSkills = [
  ['sk1','React'],['sk2','TypeScript'],['sk3','Next.js'],['sk4','Node.js'],['sk5','PostgreSQL'],['sk6','Figma'],
  ['sk7','TailwindCSS'],['sk8','Python'],['sk9','Rust'],['sk10','WebAssembly'],['sk11','Docker'],['sk12','GraphQL'],
  ['sk13','Motion Design'],['sk14','Бренд-стратегия'],['sk15','ML / PyTorch'],['sk16','Go'],
  ['sk17','HTML'],['sk18','CSS'],['sk19','JavaScript'],['sk20','C++'],
  ['sk21','Vue.js'],['sk22','Angular'],['sk23','Svelte'],['sk24','Flutter'],['sk25','Unity'],['sk26','Blender'],
  ['sk27','Photoshop'],['sk28','Монтаж видео'],['sk29','SEO-оптимизация'],['sk30','Firebase'],['sk31','MongoDB'],['sk32','Redis']
];

const seedAchievements = [
  ['a1','Первый заказ','Завершите свой первый заказ','check-circle-2',18420],
  ['a2','Всегда вовремя','Сдайте 10 заказов досрочно','clock',5210],
  ['a3','Активный отзыв','Оставьте 50 отзывов','message-square',1840],
  ['a4','Сложный проект','Возьмите заказ максимальной сложности','star',312],
  ['a5','Наставник','Помогите 10 новичкам получить первый заказ','graduation-cap',87],
  ['a6','Ветеран платформы','Достигните 100 уровня','trending-up',12]
];

const seedReviews = [
  ['ООО «Серебряный Рог»','Рефакторинг ядра авторизации',5,12,'Всё сделал в срок, код чистый и понятный. Отдельное спасибо за документацию — вводить в курс дела почти не пришлось.'],
  ['ИП Бзик','Лендинг для нового продукта',5,38,'Быстро включился в задачу и предложил несколько решений по анимациям. После правок конверсия заметно выросла.'],
  ['Таверна «Деплой»','Серия статей для блога',4,76,'Хороший текст и соблюдение дедлайна. Местами пришлось править под наш тон, но в целом отличная работа.']
];

function tableCount(name){
  return db.prepare('SELECT COUNT(*) AS c FROM ' + name).get().c;
}

function skillIdByName(name){
  const row = db.prepare('SELECT id FROM skills WHERE name = ?').get(name);
  return row ? row.id : null;
}

function seed(){
  if(tableCount('users') > 0) return;

  db.exec('BEGIN');
  try {
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    seedSkills.forEach(([id,name], i)=>{
      db.prepare('INSERT INTO skills (id,name,sort) VALUES (?,?,?)').run(id, name, i);
    });
    seedCategories.forEach(([id,name,icon,count], i)=>{
      db.prepare('INSERT INTO categories (id,name,icon,projects_count,sort) VALUES (?,?,?,?,?)').run(id, name, icon, count, i);
    });
    seedAchievements.forEach(([id,name,desc,icon,count], i)=>{
      db.prepare('INSERT INTO achievements (id,name,description,icon,unlocked_count,sort) VALUES (?,?,?,?,?,?)').run(id, name, desc, icon, count, i);
    });

    const stats = {
      total_specialists: 48213,
      active_projects: 1853,
      completed_projects: 96480,
      total_earnings: 1284000000
    };
    Object.entries(stats).forEach(([key, value])=>{
      db.prepare('INSERT INTO settings (key,value) VALUES (?,?)').run(key, String(value));
    });

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, handle, role, specialization, level, xp, xp_to_next, rank,
        rating, reviews_count, completed_projects, completed_on_time, earnings, avatar_initials, grad, is_online,
        city, joined_at, response_time, bio, listed, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `);

    seedSpecialists.forEach(s=>{
      const res = insertUser.run(
        s.name, null, null, s.handle, 'specialist', s.specialization, s.level, s.xp, s.xpToNext, s.rank,
        s.rating, s.reviews, s.completed, s.onTime, s.earnings, s.initials, s.grad, s.online,
        'Москва', '2024-01-15', '3 часа', s.bio, 1, now
      );
      const userId = Number(res.lastInsertRowid);
      s.skills.forEach((skillName, idx)=>{
        const skillId = skillIdByName(skillName);
        if(skillId){
          const lvl = Math.max(1, Math.min(10, Math.round(s.level / 10 * (0.45 + 0.55 * (idx + 1) / s.skills.length))));
          db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)').run(userId, skillId, lvl);
        }
      });
    });

    const demo = insertUser.run(
      'Артём Кулешов', 'demo@freelancerpg.ru', hashPassword('demo1234'), '@you', 'specialist', 'Frontend-разработчик',
      23, 4200, 8000, 142, 4.8, 21, 27, 24, 860000, 'АК', 'grad-5', 1,
      'Москва', '2024-03-18', '2 часа',
      'Молодой специалист, начинаю свой путь на платформе. Берусь за заказы средней сложности.',
      0, now
    );
    const demoId = Number(demo.lastInsertRowid);
    [['HTML',16],['CSS',15],['JavaScript',13],['C++',10]].forEach(([skillName, lvl])=>{
      const skillId = skillIdByName(skillName);
      if(skillId){
        db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)').run(demoId, skillId, lvl);
      }
    });
    ['a1','a2'].forEach(aid=>{
      db.prepare('INSERT OR IGNORE INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES (?,?,?)').run(demoId, aid, today);
    });
    seedReviews.forEach(([author, project, rating, daysAgo, text])=>{
      const date = new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
      db.prepare('INSERT INTO reviews (user_id, author, project, rating, date, text) VALUES (?,?,?,?,?,?)').run(demoId, author, project, rating, date, text);
    });

    const insertProject = db.prepare(`
      INSERT INTO projects (title, description, client_name, category, budget, difficulty, deadline_days, required_level, posted_at, author_id, status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `);
    seedProjects.forEach(p=>{
      const postedAt = new Date(Date.now() - (p.daysAgo || 0) * 86400000).toISOString();
      const res = insertProject.run(p.title, p.description, p.clientName, p.category, p.budget, p.difficulty, p.deadline, p.requiredLevel, postedAt, null, 'open');
      const pid = Number(res.lastInsertRowid);
      p.tags.forEach(tag=>{
        db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)').run(pid, tag);
      });
      db.prepare('UPDATE projects SET applicants_seed = ? WHERE id = ?').run(p.applicants, pid);
    });

    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/* Колонка для «исторических» откликов из сида (чтобы цифры совпадали с макетом) */
try {
  db.exec('ALTER TABLE projects ADD COLUMN applicants_seed INTEGER NOT NULL DEFAULT 0');
} catch(e){ /* колонка уже есть */ }

/* Колонка уровня навыка (для баз, созданных до появления уровней) */
try {
  db.exec('ALTER TABLE user_skills ADD COLUMN level INTEGER NOT NULL DEFAULT 1');
} catch(e){ /* колонка уже есть */ }

seed();

/* Однократно расставляем уровни навыкам, добавленным без уровня */
(function backfillSkillLevels(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'skill_levels_v1'").get();
  if(flag) return;
  const rows = db.prepare(`
    SELECT u.id AS user_id, u.level AS user_level, us.skill_id, us.level AS skill_level, s.sort
    FROM users u
    JOIN user_skills us ON us.user_id = u.id
    JOIN skills s ON s.id = us.skill_id
    ORDER BY u.id, s.sort
  `).all();
  const upd = db.prepare('UPDATE user_skills SET level = ? WHERE user_id = ? AND skill_id = ?');
  const byUser = new Map();
  rows.forEach(r=>{
    if(!byUser.has(r.user_id)) byUser.set(r.user_id, []);
    byUser.get(r.user_id).push(r);
  });
  byUser.forEach(list=>{
    const base = Math.max(1, Number(list[0].user_level) || 1);
    list.forEach((r, i)=>{
      if(Number(r.skill_level) > 1) return;
      const lvl = Math.max(1, Math.min(base, Math.round(base * (0.45 + 0.55 * (i + 1) / list.length))));
      upd.run(lvl, r.user_id, r.skill_id);
    });
  });
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('skill_levels_v1', '1')").run();
})();

/* Перевод уровней навыков на шкалу 1–10 (круговые шкалы в профиле) */
(function skillScaleV10(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'skill_scale_v2'").get();
  if(flag) return;
  db.prepare("UPDATE user_skills SET level = CAST(MIN(10, ROUND(level / 2.0)) AS INTEGER) WHERE level > 10").run();
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('skill_scale_v2', '1')").run();
})();

/* Дополнительные теги навыков (для баз, созданных до их появления) */
(function seedExtraSkills(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'skill_extra_v1'").get();
  if(flag) return;

  const extra = [
    ['sk21','Vue.js'],['sk22','Angular'],['sk23','Svelte'],['sk24','Flutter'],['sk25','Unity'],['sk26','Blender'],
    ['sk27','Photoshop'],['sk28','Монтаж видео'],['sk29','SEO-оптимизация'],['sk30','Firebase'],['sk31','MongoDB'],['sk32','Redis']
  ];

  db.exec('BEGIN');
  try {
    extra.forEach(([id, name], i)=>{
      db.prepare('INSERT OR IGNORE INTO skills (id, name, sort) VALUES (?,?,?)').run(id, name, 20 + i);
    });

    /* Демо-аккаунту — ещё теги с разными уровнями, чтобы показать всю шкалу цвета */
    const demo = db.prepare("SELECT id FROM users WHERE email = 'demo@freelancerpg.ru'").get();
    if(demo){
      const ins = db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)');
      ins.run(demo.id, 'sk21', 5);  /* Vue.js — фиолетовая зоны */
      ins.run(demo.id, 'sk28', 3);  /* Монтаж видео — малиновая зона */
      ins.run(demo.id, 'sk27', 1);  /* Photoshop — красный */
    }

    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('skill_extra_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Демо-аккаунт: базовые навыки (HTML, CSS, JavaScript, C++) вместо React-стека */
(function demoBasicSkills(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'demo_basic_skills_v1'").get();
  if(flag) return;

  const basics = [
    ['sk17','HTML',16],
    ['sk18','CSS',15],
    ['sk19','JavaScript',13],
    ['sk20','C++',10]
  ];

  db.exec('BEGIN');
  try {
    basics.forEach(([id, name], i)=>{
      db.prepare('INSERT OR IGNORE INTO skills (id, name, sort) VALUES (?,?,?)').run(id, name, 16 + i);
    });

    const demo = db.prepare("SELECT id FROM users WHERE email = 'demo@freelancerpg.ru'").get();
    if(demo){
      const drop = db.prepare('DELETE FROM user_skills WHERE user_id = ? AND skill_id = ?');
      ['sk1','sk2','sk3','sk7'].forEach(id=>drop.run(demo.id, id));
      const ins = db.prepare('INSERT OR REPLACE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)');
      basics.forEach(([id,, lvl])=>ins.run(demo.id, id, lvl));
    }

    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('demo_basic_skills_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Демо-услуги для тестового аккаунта (только если их ещё нет) */
(function seedDemoServices(){
  const demo = db.prepare("SELECT id FROM users WHERE email = 'demo@freelancerpg.ru'").get();
  if(!demo) return;
  const has = db.prepare('SELECT COUNT(*) AS c FROM services WHERE user_id = ?').get(demo.id).c;
  if(has > 0) return;
  const now = new Date().toISOString();
  const items = [
    ['Лендинг под ключ', 'Соберу адаптивный лендинг на HTML, CSS и JavaScript: вёрстка по макету, анимации, подключение форм и аналитики. Отдам исходники и инструкцию по запуску.', 6500, 10],
    ['Доработка интерфейса', 'Исправлю баги и доработаю существующий интерфейс: адаптивность, состояния, доступность, мелкие улучшения UX.', 1800, 3],
    ['Frontend-консультация', 'Разберу ваш проект, подскажу по архитектуре компонентов, производительности и стеку. Итог — конспект с рекомендациями.', 500, 1]
  ];
  const ins = db.prepare('INSERT INTO services (user_id, title, description, price, delivery_days, created_at) VALUES (?,?,?,?,?,?)');
  items.forEach(([title, description, price, days])=>{
    ins.run(demo.id, title, description, price, days, now);
  });
})();

/* Демо-клиент для страницы профиля заказчика (создаётся один раз) */
(function seedDemoClient(){
  const existing = db.prepare("SELECT id FROM users WHERE role = 'client' LIMIT 1").get();
  if(existing) return;

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const res = db.prepare(`
    INSERT INTO users (name, email, password_hash, handle, role, specialization, level, xp, xp_to_next, rank,
      rating, reviews_count, completed_projects, completed_on_time, earnings, avatar_initials, grad, is_online,
      city, joined_at, response_time, bio, listed, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    'Мария Соколова', 'client@freelancerpg.ru', hashPassword('client1234'), '@maria_client', 'client', 'Заказчик',
    1, 0, 100, 0, 0, 0, 0, 0, 0, 'МС', 'grad-2', 1,
    'Москва', today, '—',
    'Ищу исполнителей для задач по дизайну и разработке. Ценю сроки и понятную коммуникацию.',
    1, now
  );
  const clientId = Number(res.lastInsertRowid);

  const insertProject = db.prepare(`
    INSERT INTO projects (title, description, client_name, category, budget, difficulty, deadline_days, required_level, posted_at, author_id, status)
    VALUES (?,?,?,?,?,?,?,?,?,?, 'open')
  `);
  const projects = [
    {
      title: 'Собрать лендинг для онлайн-курса',
      description: 'Нужен адаптивный лендинг по готовому макету: первый экран, программа курса, отзывы и форма заявки. Важны аккуратная типографика и быстрая загрузка.',
      category: 'Frontend',
      budget: 18000,
      difficulty: 3,
      deadline: 14,
      daysAgo: 2,
      applicants: 4,
      tags: ['React', 'Адаптивность', 'Анимации']
    },
    {
      title: 'Оформить серию постов для соцсетей',
      description: 'Нужно оформить 8 постов для запуска курса: обложки, инфографика и единый визуальный стиль. Тексты предоставлю, иллюстрации можно подобрать.',
      category: 'Дизайн',
      budget: 6000,
      difficulty: 2,
      deadline: 7,
      daysAgo: 5,
      applicants: 2,
      tags: ['Дизайн', 'Соцсети', 'Иллюстрации']
    }
  ];

  projects.forEach(p=>{
    const postedAt = new Date(Date.now() - p.daysAgo * 86400000).toISOString();
    const ins = insertProject.run(
      p.title, p.description, 'Мария Соколова', p.category, p.budget, p.difficulty,
      p.deadline, p.difficulty * 10, postedAt, clientId
    );
    const pid = Number(ins.lastInsertRowid);
    db.prepare('UPDATE projects SET applicants_seed = ? WHERE id = ?').run(p.applicants, pid);
    p.tags.forEach(tag=>{
      db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)').run(pid, tag);
    });
    db.prepare('UPDATE categories SET projects_count = projects_count + 1 WHERE name = ?').run(p.category);
  });
  db.prepare("UPDATE settings SET value = CAST(value AS INTEGER) + ? WHERE key = 'active_projects'").run(projects.length);
})();

/* ---------- Сериализация ---------- */
function camelStats(){
  const out = {};
  db.prepare('SELECT key, value FROM settings').all().forEach(row=>{
    const key = row.key.replace(/_([a-z])/g, (_, c)=>c.toUpperCase());
    out[key] = Number(row.value);
  });
  return out;
}

function skillsOf(userId){
  return db.prepare(`
    SELECT s.id, s.name, us.level FROM user_skills us JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ? ORDER BY us.level DESC, s.sort
  `).all(userId);
}

function unlockedOf(userId){
  return db.prepare('SELECT achievement_id FROM user_achievements WHERE user_id = ?').all(userId).map(r=>r.achievement_id);
}

function mapUser(row, includeEmail){
  return {
    id: String(row.id),
    name: row.name,
    email: includeEmail ? row.email : undefined,
    handle: row.handle || '',
    role: row.role,
    specialization: row.specialization || '',
    level: row.level,
    xp: row.xp,
    xpToNextLevel: row.xp_to_next,
    rank: row.rank,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    completedProjects: row.completed_projects,
    completedOnTime: row.completed_on_time,
    earnings: row.earnings,
    avatarInitials: row.avatar_initials || '',
    grad: row.grad,
    isOnline: !!row.is_online,
    city: row.city || '',
    joinedAt: row.joined_at,
    responseTime: row.response_time || '—',
    bio: row.bio || '',
    skills: skillsOf(row.id),
    unlockedAchievements: unlockedOf(row.id),
    listed: !!row.listed
  };
}

function getPlatformStats(){
  return camelStats();
}

function getCategories(){
  return db.prepare('SELECT id, name, icon, projects_count AS projectsCount FROM categories ORDER BY sort').all();
}

function getAchievements(){
  return db.prepare('SELECT id, name, description, icon, unlocked_count AS unlockedCount FROM achievements ORDER BY sort').all();
}

function getSkills(){
  return db.prepare('SELECT id, name FROM skills ORDER BY sort').all();
}

function getProjects(userId){
  const rows = db.prepare('SELECT * FROM projects ORDER BY datetime(posted_at) DESC, id DESC').all();
  const tagStmt = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid');
  const appStmt = db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?');
  const mineStmt = db.prepare('SELECT 1 AS c FROM applications WHERE project_id = ? AND user_id = ?');
  return rows.map(row=>{
    const applicants = row.applicants_seed + appStmt.get(row.id).c;
    return {
      id: String(row.id),
      title: row.title,
      description: row.description,
      clientName: row.client_name,
      category: row.category,
      budget: row.budget,
      difficulty: row.difficulty,
      applicantsCount: applicants,
      deadlineDays: row.deadline_days,
      tags: tagStmt.all(row.id).map(r=>r.tag),
      postedAt: row.posted_at,
      requiredLevel: row.required_level,
      status: row.status,
      isMine: !!userId && Number(row.author_id) === Number(userId),
      applied: !!userId && !!mineStmt.get(row.id, userId)
    };
  });
}

function getSpecialists(){
  const rows = db.prepare("SELECT * FROM users WHERE role = 'specialist' AND listed = 1 ORDER BY rank ASC, id ASC").all();
  return rows.map(mapUser);
}

function getReviews(userId){
  if(!userId) return [];
  return db.prepare('SELECT id, author, project, rating, date, text FROM reviews WHERE user_id = ? ORDER BY date DESC').all(userId)
    .map(r=>({ id: String(r.id), author: r.author, project: r.project, rating: r.rating, date: r.date, text: r.text }));
}

function getAppliedIds(userId){
  if(!userId) return [];
  return db.prepare('SELECT project_id FROM applications WHERE user_id = ?').all(userId).map(r=>String(r.project_id));
}

function getServices(userId){
  if(!userId) return [];
  return db.prepare(`
    SELECT id, title, description, price, delivery_days AS deliveryDays, created_at AS createdAt
    FROM services WHERE user_id = ? ORDER BY id DESC
  `).all(userId).map(r=>({
    id: String(r.id),
    title: r.title,
    description: r.description,
    price: r.price,
    deliveryDays: r.deliveryDays,
    createdAt: r.createdAt
  }));
}

function getAllServices(){
  return db.prepare(`
    SELECT s.id, s.title, s.description, s.price, s.delivery_days AS deliveryDays,
           u.id AS userId, u.name AS userName, u.handle, u.specialization,
           u.level, u.avatar_initials AS initials, u.grad, u.rating, u.is_online AS isOnline
    FROM services s JOIN users u ON u.id = s.user_id
    ORDER BY s.id DESC
  `).all().map(r=>({
    id: String(r.id),
    title: r.title,
    description: r.description,
    price: r.price,
    deliveryDays: r.deliveryDays,
    userId: String(r.userId),
    userName: r.userName,
    handle: r.handle || '',
    specialization: r.specialization || '',
    level: r.level,
    initials: r.initials || 'U',
    grad: r.grad || 'grad-1',
    rating: r.rating,
    isOnline: !!r.isOnline
  }));
}

function getMyApplications(userId){
  if(!userId) return [];
  return db.prepare(`
    SELECT a.id, a.project_id AS projectId, a.created_at AS createdAt,
           p.title, p.category, p.budget, p.status, p.deadline_days AS deadlineDays
    FROM applications a JOIN projects p ON p.id = a.project_id
    WHERE a.user_id = ? ORDER BY datetime(a.created_at) DESC, a.id DESC
  `).all(userId).map(r=>({
    id: String(r.id),
    projectId: String(r.projectId),
    title: r.title,
    category: r.category,
    budget: r.budget,
    status: r.status,
    deadlineDays: r.deadlineDays,
    createdAt: r.createdAt
  }));
}

function findUserById(id){
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function findUserByEmail(email){
  return db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
}

function getBootstrap(userId){
  const row = userId ? findUserById(userId) : null;
  return {
    user: row ? mapUser(row, true) : null,
    platformStats: getPlatformStats(),
    categories: getCategories(),
    achievements: getAchievements(),
    projects: getProjects(userId),
    specialists: getSpecialists(),
    reviews: row ? getReviews(row.id) : [],
    appliedProjectIds: getAppliedIds(userId),
    services: row ? getServices(row.id) : [],
    serviceOffers: getAllServices(),
    myApplications: row ? getMyApplications(row.id) : [],
    skills: getSkills()
  };
}

/* ---------- Аккаунты ---------- */
function initialsOf(name){
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return (parts.slice(0,2).map(p=>p[0]).join('') || 'U').toUpperCase();
}

const NICK_RE = /^[a-z0-9][a-z0-9._-]{2,19}$/;

function normalizeNickname(value){
  return String(value === undefined || value === null ? '' : value).trim().replace(/^@+/, '').toLowerCase();
}

function findUserByHandle(handle){
  return db.prepare('SELECT * FROM users WHERE lower(handle) = lower(?)').get(handle);
}

function createUser({name, firstName, lastName, nickname, email, password, role}){
  const first = String(firstName === undefined || firstName === null ? '' : firstName).trim();
  const last = String(lastName === undefined || lastName === null ? '' : lastName).trim();
  const nick = normalizeNickname(nickname);
  email = String(email || '').trim().toLowerCase();
  password = String(password || '');
  role = role === 'client' ? 'client' : 'specialist';

  let fullName;
  if(first || last){
    if(first.length < 2) throw httpError(400, 'Укажите имя — минимум 2 символа.');
    if(first.length > 40) throw httpError(400, 'Имя слишком длинное.');
    if(last.length < 2) throw httpError(400, 'Укажите фамилию — минимум 2 символа.');
    if(last.length > 40) throw httpError(400, 'Фамилия слишком длинная.');
    fullName = first + ' ' + last;
  } else {
    fullName = String(name || '').trim();
    if(fullName.length < 2) throw httpError(400, 'Укажите имя и фамилию.');
    if(fullName.length > 80) throw httpError(400, 'Имя слишком длинное.');
  }

  if(!NICK_RE.test(nick)) throw httpError(400, 'Ник: 3–20 символов, латиница, цифры, «.», «-» или «_».');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw httpError(400, 'Введите корректный email.');
  if(password.length < 8) throw httpError(400, 'Пароль должен быть не короче 8 символов.');
  if(findUserByEmail(email)) throw httpError(409, 'Аккаунт с таким email уже существует.');

  const handle = '@' + nick;
  if(findUserByHandle(handle)) throw httpError(409, 'Этот ник уже занят.');

  const now = new Date().toISOString();
  const today = now.slice(0,10);
  const rankRow = db.prepare("SELECT COALESCE(MAX(rank), 0) + 1 AS next FROM users WHERE role = 'specialist'").get();
  const rank = role === 'specialist' ? rankRow.next : 0;
  const grads = ['grad-1','grad-2','grad-3','grad-4','grad-5','grad-6'];
  const grad = grads[Math.floor(Math.random() * grads.length)];

  const res = db.prepare(`
    INSERT INTO users (name, email, password_hash, handle, role, specialization, level, xp, xp_to_next, rank,
      rating, reviews_count, completed_projects, completed_on_time, earnings, avatar_initials, grad, is_online,
      city, joined_at, response_time, bio, listed, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    fullName, email, hashPassword(password), handle, role, '', 1, 0, 100, rank,
    0, 0, 0, 0, 0, initialsOf(fullName), grad, 1,
    '', today, '—', '', role === 'specialist' ? 1 : 0, now
  );

  if(role === 'specialist'){
    db.prepare("UPDATE settings SET value = CAST(value AS INTEGER) + 1 WHERE key = 'total_specialists'").run();
  }

  return Number(res.lastInsertRowid);
}

function login(email, password){
  const row = findUserByEmail(email);
  if(!row || !row.password_hash) throw httpError(401, 'Неверный email или пароль.');
  if(!checkPassword(password, row.password_hash)) throw httpError(401, 'Неверный email или пароль.');
  return row.id;
}

/* ---------- Сессии ---------- */
const SESSION_DAYS = 30;
function createSession(userId){
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?,?,?,?)')
    .run(token, userId, now.toISOString(), expires.toISOString());
  return { token, expires };
}
function getUserBySession(token){
  if(!token) return null;
  const row = db.prepare('SELECT user_id FROM sessions WHERE token = ? AND expires_at > ?').get(token, new Date().toISOString());
  return row ? row.user_id : null;
}
function deleteSession(token){
  if(token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/* ---------- Действия ---------- */
function applyToProject(userId, projectId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Заказ не найден.');
  if(project.status !== 'open') throw httpError(400, 'Заказ больше не принимает отклики.');
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');
  if(project.author_id && Number(project.author_id) === Number(userId)) throw httpError(400, 'Это ваш собственный заказ — откликнуться нельзя.');
  if(user.level < project.required_level) throw httpError(403, 'Нужен уровень ' + project.required_level + '.');

  const exists = db.prepare('SELECT 1 AS c FROM applications WHERE project_id = ? AND user_id = ?').get(projectId, userId);
  if(exists) throw httpError(409, 'Вы уже откликнулись на этот заказ.');

  db.prepare('INSERT INTO applications (project_id, user_id, message, created_at) VALUES (?,?,?,?)')
    .run(projectId, userId, '', new Date().toISOString());

  const count = project.applicants_seed + db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?').get(projectId).c;
  return { applicantsCount: count, applied: true };
}

function createProject(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');

  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const category = String(data.category || '').trim();
  const budget = Number(data.budget);
  const deadline = Number(data.deadlineDays);
  const difficulty = Number(data.difficulty);

  if(title.length < 5) throw httpError(400, 'Название — минимум 5 символов.');
  if(description.length < 20) throw httpError(400, 'Описание — минимум 20 символов.');
  if(!db.prepare('SELECT 1 AS c FROM categories WHERE name = ?').get(category)) throw httpError(400, 'Выберите категорию.');
  if(!Number.isFinite(budget) || budget < 100 || budget > 10000000) throw httpError(400, 'Укажите бюджет от 100 до 10 000 000 ₽.');
  if(!Number.isFinite(deadline) || deadline < 1 || deadline > 365) throw httpError(400, 'Срок — от 1 до 365 дней.');
  if(!Number.isFinite(difficulty) || difficulty < 1 || difficulty > 5) throw httpError(400, 'Сложность — от 1 до 5.');

  const tags = Array.isArray(data.tags) ? data.tags.map(t=>String(t).trim()).filter(Boolean).slice(0,5) : [];
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    const res = db.prepare(`
      INSERT INTO projects (title, description, client_name, category, budget, difficulty, deadline_days, required_level, posted_at, author_id, status)
      VALUES (?,?,?,?,?,?,?,?,?,?, 'open')
    `).run(title, description, user.name, category, Math.round(budget), difficulty, deadline, difficulty * 10, now, user.id);

    const pid = Number(res.lastInsertRowid);
    tags.forEach(tag=>{
      db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)').run(pid, tag);
    });
    db.prepare('UPDATE categories SET projects_count = projects_count + 1 WHERE name = ?').run(category);
    db.prepare("UPDATE settings SET value = CAST(value AS INTEGER) + 1 WHERE key = 'active_projects'").run();
    db.exec('COMMIT');
    return { id: String(pid) };
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
}

function createMessage(fromId, toId, text){
  const target = findUserById(toId);
  if(!target) throw httpError(404, 'Специалист не найден.');
  if(Number(fromId) === Number(toId)) throw httpError(400, 'Нельзя написать самому себе.');
  const message = String(text || '').trim();
  if(message.length < 1) throw httpError(400, 'Введите сообщение.');
  if(message.length > 2000) throw httpError(400, 'Сообщение слишком длинное.');
  db.prepare('INSERT INTO messages (from_user_id, to_user_id, text, created_at) VALUES (?,?,?,?)')
    .run(fromId, toId, message, new Date().toISOString());
  return { ok: true };
}

function updateUser(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');

  const name = data.name !== undefined ? String(data.name).trim() : user.name;
  const specialization = data.specialization !== undefined ? String(data.specialization).trim() : user.specialization;
  const city = data.city !== undefined ? String(data.city).trim() : user.city;
  const bio = data.bio !== undefined ? String(data.bio).trim() : user.bio;

  let handle = user.handle || '';
  if(data.nickname !== undefined){
    const nick = normalizeNickname(data.nickname);
    if(!NICK_RE.test(nick)) throw httpError(400, 'Ник: 3–20 символов, латиница, цифры, «.», «-» или «_».');
    const nextHandle = '@' + nick;
    const clash = db.prepare('SELECT 1 AS c FROM users WHERE lower(handle) = lower(?) AND id <> ?').get(nextHandle, userId);
    if(clash) throw httpError(409, 'Этот ник уже занят.');
    handle = nextHandle;
  }

  if(name.length < 2) throw httpError(400, 'Имя — минимум 2 символа.');
  if(name.length > 80) throw httpError(400, 'Имя слишком длинное.');
  if(specialization.length > 80) throw httpError(400, 'Специализация слишком длинная.');
  if(city.length > 80) throw httpError(400, 'Название города слишком длинное.');
  if(bio.length > 600) throw httpError(400, 'Описание — максимум 600 символов.');

  db.exec('BEGIN');
  try {
    db.prepare('UPDATE users SET name = ?, handle = ?, specialization = ?, city = ?, bio = ?, avatar_initials = ? WHERE id = ?')
      .run(name, handle, specialization, city, bio, initialsOf(name), userId);

    if(Array.isArray(data.skills)){
      const valid = new Set(db.prepare('SELECT id FROM skills').all().map(r=>r.id));
      const chosen = [];
      for(const item of data.skills){
        const id = typeof item === 'string' ? item : (item && item.id);
        if(!valid.has(id)) continue;
        const raw = item && typeof item === 'object' ? Number(item.level) : 1;
        const level = Number.isFinite(raw) ? Math.max(1, Math.min(10, Math.round(raw))) : 1;
        if(!chosen.some(x=>x.id === id)) chosen.push({ id, level });
        if(chosen.length >= 12) break;
      }
      db.prepare('DELETE FROM user_skills WHERE user_id = ?').run(userId);
      chosen.forEach(sk=>{
        db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)').run(userId, sk.id, sk.level);
      });
    }
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
  return mapUser(findUserById(userId), true);
}

function subscribe(email){
  email = String(email || '').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw httpError(400, 'Введите корректный email.');
  const exists = db.prepare('SELECT 1 AS c FROM subscriptions WHERE email = ?').get(email);
  if(exists) return { already: true };
  db.prepare('INSERT INTO subscriptions (email, created_at) VALUES (?,?)').run(email, new Date().toISOString());
  return { already: false };
}

function createService(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');

  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const price = Number(data.price);
  const days = Number(data.deliveryDays);

  if(title.length < 5) throw httpError(400, 'Название услуги — минимум 5 символов.');
  if(title.length > 100) throw httpError(400, 'Название услуги слишком длинное.');
  if(description.length < 10) throw httpError(400, 'Описание услуги — минимум 10 символов.');
  if(description.length > 600) throw httpError(400, 'Описание услуги — максимум 600 символов.');
  if(!Number.isFinite(price) || price < 50 || price > 1000000) throw httpError(400, 'Цена — от 50 до 1 000 000 ₽.');
  if(!Number.isFinite(days) || days < 1 || days > 365) throw httpError(400, 'Срок — от 1 до 365 дней.');

  db.prepare('INSERT INTO services (user_id, title, description, price, delivery_days, created_at) VALUES (?,?,?,?,?,?)')
    .run(userId, title, description, Math.round(price), Math.round(days), new Date().toISOString());
  return { services: getServices(userId) };
}

function deleteService(userId, serviceId){
  const row = db.prepare('SELECT user_id FROM services WHERE id = ?').get(serviceId);
  if(!row) throw httpError(404, 'Услуга не найдена.');
  if(Number(row.user_id) !== Number(userId)) throw httpError(403, 'Эту услугу нельзя удалить.');
  db.prepare('DELETE FROM services WHERE id = ?').run(serviceId);
  return { services: getServices(userId) };
}

function setUserRole(userId, role){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');
  if(role !== 'client' && role !== 'specialist') throw httpError(400, 'Неизвестный режим аккаунта.');

  if(user.role !== role){
    if(role === 'specialist'){
      let rank = Number(user.rank) || 0;
      if(rank < 1){
        rank = db.prepare("SELECT COALESCE(MAX(rank), 0) + 1 AS next FROM users WHERE role = 'specialist'").get().next;
      }
      const specialization = (!user.specialization || user.specialization === 'Заказчик') ? 'Специалист' : user.specialization;
      db.prepare("UPDATE users SET role = 'specialist', listed = 1, rank = ?, specialization = ? WHERE id = ?")
        .run(rank, specialization, userId);
    } else {
      db.prepare("UPDATE users SET role = 'client' WHERE id = ?").run(userId);
    }
  }

  return getBootstrap(userId);
}

function httpError(status, message){
  const err = new Error(message);
  err.status = status;
  return err;
}

/* ---------- Проекты: детальная страница ---------- */
function getProjectById(id){
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if(!row) return null;
  const tags = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid').all(id).map(r=>r.tag);
  const author = row.author_id ? findUserById(row.author_id) : null;
  return {
    id: String(row.id),
    title: row.title,
    description: row.description,
    clientName: row.client_name,
    category: row.category,
    budget: row.budget,
    difficulty: row.difficulty,
    deadlineDays: row.deadline_days,
    requiredLevel: row.required_level,
    tags,
    postedAt: row.posted_at,
    status: row.status,
    author: author ? mapUser(author, false) : null,
    applicantsCount: row.applicants_seed + db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?').get(id).c
  };
}

function getProjectApplications(projectId){
  return db.prepare(`
    SELECT a.id, a.message, a.created_at,
           u.id AS userId, u.name, u.handle, u.specialization, u.level, u.rating, u.avatar_initials AS avatarInitials, u.grad
    FROM applications a JOIN users u ON u.id = a.user_id
    WHERE a.project_id = ? ORDER BY datetime(a.created_at) DESC
  `).all(projectId).map(r=>({
    id: String(r.id),
    message: r.message,
    createdAt: r.created_at,
    user: {
      id: String(r.userId),
      name: r.name,
      handle: r.handle,
      specialization: r.specialization,
      level: r.level,
      rating: r.rating,
      avatarInitials: r.avatarInitials,
      grad: r.grad
    }
  }));
}

function createReview(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');
  const author = String(data.author || '').trim();
  const project = String(data.project || '').trim();
  const rating = Number(data.rating);
  const text = String(data.text || '').trim();
  if(!author) throw httpError(400, 'Укажите автора отзыва.');
  if(!project) throw httpError(400, 'Укажите проект.');
  if(!Number.isFinite(rating) || rating < 1 || rating > 5) throw httpError(400, 'Оценка от 1 до 5.');
  if(text.length < 5) throw httpError(400, 'Отзыв слишком короткий.');
  db.prepare('INSERT INTO reviews (user_id, author, project, rating, date, text) VALUES (?,?,?,?,?,?)')
    .run(userId, author, project, rating, new Date().toISOString(), text);
  return { ok: true };
}

function getMessages(userId, otherUserId, limit = 50){
  return db.prepare(`
    SELECT id, from_user_id AS fromId, to_user_id AS toId, text, created_at AS createdAt, is_read AS isRead
    FROM messages
    WHERE (from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?)
    ORDER BY datetime(created_at) DESC
    LIMIT ?
  `).all(userId, otherUserId, otherUserId, userId, limit).reverse().map(r=>({
    id: String(r.id),
    fromId: String(r.fromId),
    toId: String(r.toId),
    text: r.text,
    createdAt: r.createdAt,
    isRead: !!r.isRead
  }));
}

function markMessagesRead(userId, otherUserId){
  db.prepare(`
    UPDATE messages SET is_read = 1
    WHERE to_user_id = ? AND from_user_id = ? AND is_read = 0
  `).run(userId, otherUserId);
}

function getUnreadCount(userId){
  const row = db.prepare('SELECT COUNT(*) AS c FROM messages WHERE to_user_id = ? AND is_read = 0').get(userId);
  return row ? row.c : 0;
}

function getUserLevelData(userId){
  const user = findUserById(userId);
  if(!user) return null;
  const skills = skillsOf(userId);
  const avgSkill = skills.length ? Math.round(skills.reduce((s,x)=>s+Number(x.level||0),0)/skills.length) : 0;
  const reviews = db.prepare('SELECT rating FROM reviews WHERE user_id = ?').all(userId).map(r=>r.rating);
  const avgRating = reviews.length ? (reviews.reduce((a,b)=>a+b,0)/reviews.length).toFixed(1) : 0;
  const completed = user.completed_projects || 0;
  const onTime = user.completed_on_time || 0;
  return {
    level: user.level,
    xp: user.xp,
    xpToNext: user.xp_to_next,
    completedProjects: completed,
    completedOnTime: onTime,
    rating: user.rating,
    avgRating,
    avgSkill,
    skillsCount: skills.length,
    achievementsCount: unlockedOf(userId).length,
    earnings: user.earnings
  };
}

function updateProjectStatus(projectId, status, userId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Заказ не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Только заказчик может закрыть заказ.');
  if(!['open','closed','completed'].includes(status)) throw httpError(400, 'Неизвестный статус.');
  db.prepare('UPDATE projects SET status = ? WHERE id = ?').run(status, projectId);
  return { id: String(projectId), status };
}

function changePassword(userId, oldPassword, newPassword){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');
  if(!user.password_hash) throw httpError(400, 'У аккаунта нет пароля.');
  if(!checkPassword(oldPassword, user.password_hash)) throw httpError(401, 'Неверный текущий пароль.');
  if(newPassword.length < 8) throw httpError(400, 'Новый пароль должен быть не короче 8 символов.');
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    .run(hashPassword(newPassword), userId);
  return { ok: true };
}

module.exports = {
  db,
  getBootstrap,
  mapUser,
  findUserById,
  createUser,
  login,
  createSession,
  getUserBySession,
  deleteSession,
  applyToProject,
  createProject,
  createMessage,
  updateUser,
  setUserRole,
  createService,
  deleteService,
  subscribe,
  getProjectById,
  getProjectApplications,
  createReview,
  getMessages,
  markMessagesRead,
  getUnreadCount,
  getUserLevelData,
  updateProjectStatus,
  changePassword
};
