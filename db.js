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
    role TEXT NOT NULL DEFAULT 'user',
    specialization TEXT DEFAULT '',
    level INTEGER NOT NULL DEFAULT 1,
    xp INTEGER NOT NULL DEFAULT 0,
    xp_to_next INTEGER NOT NULL DEFAULT 1000,
    rank INTEGER NOT NULL DEFAULT 1000,
    rating REAL NOT NULL DEFAULT 0,
    reviews_count INTEGER NOT NULL DEFAULT 0,
    completed_projects INTEGER NOT NULL DEFAULT 0,
    completed_on_time INTEGER NOT NULL DEFAULT 0,
    earnings INTEGER NOT NULL DEFAULT 0,
    balance INTEGER NOT NULL DEFAULT 0,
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
    budget INTEGER NOT NULL,
    difficulty INTEGER NOT NULL,
    required_level INTEGER NOT NULL,
    posted_at TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'open',
    visibility TEXT NOT NULL DEFAULT 'public'
  );

  CREATE TABLE IF NOT EXISTS project_tags (
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    PRIMARY KEY (project_id, tag)
  );

  CREATE TABLE IF NOT EXISTS category_tags (
    category TEXT NOT NULL,
    tag TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (category, tag)
  );

  /* Заказы — небольшие поручения для одного исполнителя (в отличие от проектов с командой). */
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    client_name TEXT NOT NULL,
    category TEXT NOT NULL,
    budget INTEGER NOT NULL,
    deadline_days INTEGER NOT NULL,
    posted_at TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    assignee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'open',
    taken_at TEXT,
    completed_at TEXT
  );

  CREATE TABLE IF NOT EXISTS order_tags (
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    PRIMARY KEY (order_id, tag)
  );

  /* Чат заказа: доступен только заказчику и назначенному исполнителю. */
  CREATE TABLE IF NOT EXISTS order_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS project_members (
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'Участник',
    invited_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (project_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS project_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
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
    sort INTEGER NOT NULL DEFAULT 0,
    points INTEGER NOT NULL DEFAULT 100,
    kind TEXT NOT NULL DEFAULT 'general',
    skill_id TEXT,
    skill_level INTEGER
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
  {name:'Эльдар Воронин',handle:'@codeblade',specialization:'Unity-разработчик',level:78,xp:18450,xpToNext:25000,rank:1,rating:4.97,reviews:203,completed:213,onTime:198,earnings:842000,initials:'ЭВ',grad:'grad-1',online:1,skills:['Программирование','Геймдизайн','QA и плейтесты'],bio:'Unity-разработчик с 9-летним опытом. Собираю вертикальные срезы и оптимизирую сборки.'},
  {name:'Мира Звездина',handle:'@miravex',specialization:'UI-дизайнер',level:64,xp:9200,xpToNext:16000,rank:2,rating:4.92,reviews:158,completed:168,onTime:160,earnings:615000,initials:'МЗ',grad:'grad-2',online:1,skills:['2D-арт и UI','3D и анимация','Геймдизайн'],bio:'UI-дизайнер игровых интерфейсов. Делаю читаемый HUD и удобные меню.'},
  {name:'Григорий Камов',handle:'@grimforge',specialization:'Сетевой программист',level:71,xp:14200,xpToNext:20000,rank:3,rating:4.89,reviews:187,completed:197,onTime:181,earnings:728000,initials:'ГК',grad:'grad-3',online:0,skills:['Программирование','QA и плейтесты','Продюсирование'],bio:'Мультиплеер и серверная логика: синхронизация, матчмейкинг, оптимизация.'},
  {name:'Лиэн Тенина',handle:'@liennight',specialization:'QA-инженер',level:55,xp:7100,xpToNext:12500,rank:4,rating:4.95,reviews:134,completed:142,onTime:140,earnings:489000,initials:'ЛТ',grad:'grad-4',online:1,skills:['QA и плейтесты','Программирование','Геймдизайн'],bio:'Плейтесты, баг-репорты и регрессия. Проверяю игры до релиза.'},
  {name:'Олег Песков',handle:'@orikbard',specialization:'Нарративный дизайнер',level:49,xp:5600,xpToNext:10000,rank:5,rating:4.88,reviews:112,completed:118,onTime:110,earnings:396000,initials:'ОП',grad:'grad-5',online:0,skills:['Нарратив и локализация','Геймдизайн'],bio:'Пишу лор, сценарии и диалоги. Помогаю миру игры звучать цельно.'},
  {name:'Селена Алимова',handle:'@selenaml',specialization:'Геймдизайнер',level:60,xp:8800,xpToNext:15000,rank:6,rating:4.91,reviews:124,completed:131,onTime:126,earnings:552000,initials:'СА',grad:'grad-6',online:1,skills:['Программирование','Геймдизайн','Продюсирование'],bio:'Баланс, экономика и прогрессия. Считаю метрики и собираю понятные правила.'}
];

const seedProjects = [
  {title:'Собрать вертикальный срез игры на Unity',description:'Нужен играбельный вертикальный срез: управление персонажем, боевая система, один уровень и сохранение прогресса. Проект на Unity, целевая платформа — PC.',clientName:'ООО «Серебряный Рог»',budget:280000,difficulty:5,applicants:14,tags:['Unity','C#','Прототип','Оптимизация'],daysAgo:4,requiredLevel:40},
  {title:'Доработать боевую систему — страдает баланс',description:'Есть прототип экшена, но бои ощущаются вяло: нужно настроить тайминги, урон и обратную связь. Ожидаем более отзывчивый геймплей.',clientName:'ИП Бзик',budget:65000,difficulty:3,applicants:8,tags:['Механики','Баланс','Анимация'],daysAgo:2,requiredLevel:15},
  {title:'Разработать визуальный стиль для инди-игры',description:'Нужен концепт-арт, палитра, иконки и UI-кит в едином стиле. Жанр — фэнтезийный рогалик, аудитория — PC и консоли.',clientName:'Тихая Прибыль',budget:38000,difficulty:2,applicants:21,tags:['Концепт-арт','Иконки','Спрайты'],daysAgo:1,requiredLevel:5},
  {title:'Настроить выделенные серверы для мультиплеера',description:'Подготовить инфраструктуру к запуску сетевой игры: матчмейкинг, синхронизация, автоскейлинг и мониторинг нагрузки.',clientName:'Маркетплейс «Все Товары»',budget:145000,difficulty:4,applicants:6,tags:['Мультиплеер','Оптимизация','C++'],daysAgo:6,requiredLevel:30},
  {title:'Провести плейтест и собрать обратную связь',description:'Нужно провести 12 игровых сессий с фокус-группой, собрать телеметрию и карту проблем. Итог — отчёт и приоритеты правок.',clientName:'FreelanceRPG Research',budget:72000,difficulty:3,applicants:5,tags:['Плейтест','Механики','Баланс'],daysAgo:3,requiredLevel:20},
  {title:'Портировать игру на мобильные устройства',description:'iOS + Android: адаптация управления, оптимизация под слабые устройства, push-уведомления и оффлайн-режим.',clientName:'Странствующие Торговцы',budget:210000,difficulty:4,applicants:11,tags:['Unity','Мультиплеер','Оптимизация'],daysAgo:9,requiredLevel:35},
  {title:'Написать лор и диалоги для RPG',description:'Нужен сценарий побочной линии, диалоги с ветвлением и локализация на английский. Тон — тёмное фэнтези с юмором.',clientName:'Таверна «Деплой»',budget:24000,difficulty:2,applicants:17,tags:['Сценарий','Лор','Диалоги'],daysAgo:0,requiredLevel:5},
  {title:'Собрать систему экономики и прогрессии',description:'Спроектировать экономику метапрогрессии: валюты, награды, крафт и баланс. Нужны таблицы, симуляция и рекомендации.',clientName:'FreelanceRPG Research',budget:195000,difficulty:5,applicants:4,tags:['Экономика','Баланс','Планирование'],daysAgo:7,requiredLevel:45}
];

/* Заказы — короткие поручения одному исполнителю. */
const seedOrders = [
  {title:'Настроить импорт ассетов в Unity',description:'Нужно навести порядок в папках проекта и настроить автоматический импорт спрайтов с нужными настройками.',clientName:'Студия «Тихий Лес»',category:'Программирование',budget:6000,deadline:3,tags:['Unity','Оптимизация'],daysAgo:0},
  {title:'Нарисовать 6 иконок способностей',description:'Комплект квадратных иконок в едином стиле: огонь, лёд, лечение, щит, рывок и ярость. PNG 256×256.',clientName:'ИП Вереск',category:'2D-арт и UI',budget:9000,deadline:5,tags:['Иконки','UI/UX'],daysAgo:1},
  {title:'Вычитать и причесать диалоги NPC',description:'Есть черновой текст на 40 реплик — нужна вычитка, единый тон и разметка для движка.',clientName:'Таверна «Деплой»',category:'Нарратив и локализация',budget:4500,deadline:4,tags:['Диалоги','Лор'],daysAgo:2},
  {title:'Собрать короткий трек для босса',description:'Нужен зацикленный боевой трек на 60–90 секунд в тёмном фэнтези-настроении. Формат WAV + OGG.',clientName:'ООО «Серебряный Рог»',category:'Звук и музыка',budget:15000,deadline:7,tags:['Саундтрек','SFX'],daysAgo:3},
  {title:'Проверить сборку на слабом ноутбуке',description:'Пройдите первый уровень и зафиксируйте просадки FPS и баги управления. Нужен короткий отчёт со скриншотами.',clientName:'Артём Кулешов',category:'QA и плейтесты',budget:3000,deadline:2,tags:['Плейтест','Баг-репорты'],daysAgo:4}
];

/* Категории на главной — те же 8 направлений геймдева, что и уровни в профиле. */
const seedCategories = [
  ['cat1','Программирование','code-2',343],['cat2','Геймдизайн','gamepad-2',287],
  ['cat3','2D-арт и UI','palette',156],['cat4','3D и анимация','box',422],
  ['cat5','Звук и музыка','music',98],['cat6','Нарратив и локализация','book-open',74],
  ['cat7','QA и плейтесты','bug',213],['cat8','Продюсирование','clipboard-list',62]
];

/* Теги сгруппированы по направлениям — их выбирают при создании проекта. */
const seedCategoryTags = {
  'Программирование': ['Unity', 'Unreal Engine', 'Godot', 'C#', 'C++', 'Мультиплеер', 'Оптимизация', 'Прототип'],
  'Геймдизайн': ['Механики', 'Баланс', 'Левел-дизайн', 'Экономика', 'Нарративный дизайн', 'Прототип'],
  '2D-арт и UI': ['Спрайты', 'Концепт-арт', 'UI/UX', 'Иконки', 'Анимация', 'Окружение'],
  '3D и анимация': ['Моделирование', 'Риггинг', 'Анимация', 'Текстуры', 'Освещение', 'Окружение'],
  'Звук и музыка': ['Саундтрек', 'SFX', 'Озвучка', 'Аудиомикс', 'Эмбиент'],
  'Нарратив и локализация': ['Сценарий', 'Лор', 'Диалоги', 'Локализация', 'Копирайтинг'],
  'QA и плейтесты': ['Плейтест', 'Автотесты', 'Баг-репорты', 'Баланс', 'Регрессия'],
  'Продюсирование': ['Планирование', 'Издатель', 'Маркетинг', 'Комьюнити', 'Документация']
};

const OWNER_ROLE = 'Владелец';
const PROJECT_ROLES = [
  'Программист', 'Геймдизайнер', '2D-художник', '3D-художник',
  'Звукорежиссёр', 'Сценарист', 'QA-тестировщик', 'Продюсер', 'Участник'
];

/* Направления (категории компетенций) вместо отдельных навыков.
   У каждого направления есть уровень 1–10, который отображается кольцом в профиле. */
const seedSkills = [
  ['gd1','Программирование'],['gd2','Геймдизайн'],['gd3','2D-арт и UI'],['gd4','3D и анимация'],
  ['gd5','Звук и музыка'],['gd6','Нарратив и локализация'],['gd7','QA и плейтесты'],['gd8','Продюсирование']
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
  ['ООО «Серебряный Рог»','Вертикальный срез игры на Unity',5,12,'Всё сделал в срок, код чистый и понятный. Отдельное спасибо за документацию — вводить в курс дела почти не пришлось.'],
  ['ИП Бзик','Настройка боевой системы',5,38,'Быстро включился в задачу и предложил несколько решений по анимациям. После правок бои стали заметно отзывчивее.'],
  ['Таверна «Деплой»','Лор и диалоги для RPG',4,76,'Хороший текст и соблюдение дедлайна. Местами пришлось править под наш тон, но в целом отличная работа.']
];

function tableCount(name){
  return db.prepare('SELECT COUNT(*) AS c FROM ' + name).get().c;
}

function parseTagList(value){
  if(Array.isArray(value)) return value.filter(Boolean).map(String);
  try {
    const parsed = JSON.parse(String(value || '[]'));
    if(Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
  } catch(e){ /* старый формат — строка через запятую */ }
  return String(value || '').split(',').map(t=>t.trim()).filter(Boolean);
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
        s.name, null, null, s.handle, 'user', s.specialization, s.level, s.xp, s.xpToNext, s.rank,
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
      'Артём Кулешов', 'demo@freelancerpg.ru', hashPassword('demo1234'), '@you', 'user', 'Unity-разработчик',
      23, 4200, 8000, 142, 4.8, 21, 27, 24, 860000, 'АК', 'grad-5', 1,
      'Москва', '2024-03-18', '2 часа',
      'Молодой специалист, начинаю свой путь в геймдеве. Берусь за задачи средней сложности.',
      0, now
    );
    const demoId = Number(demo.lastInsertRowid);
    [['Программирование',6],['Геймдизайн',4],['2D-арт и UI',3],['QA и плейтесты',2]].forEach(([skillName, lvl])=>{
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
      INSERT INTO projects (title, description, client_name, budget, difficulty, required_level, posted_at, author_id, status)
      VALUES (?,?,?,?,?,?,?,?,?)
    `);
    seedProjects.forEach(p=>{
      const postedAt = new Date(Date.now() - (p.daysAgo || 0) * 86400000).toISOString();
      const res = insertProject.run(p.title, p.description, p.clientName, p.budget, p.difficulty, p.requiredLevel, postedAt, null, 'open');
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

/* Видимость проекта: публичный или только для участников */
try {
  db.exec("ALTER TABLE projects ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public'");
} catch(e){ /* колонка уже есть */ }

/* Баланс пользователя: доступные к выводу средства */
try {
  db.exec('ALTER TABLE users ADD COLUMN balance INTEGER NOT NULL DEFAULT 0');
} catch(e){ /* колонка уже есть */ }

/* Категория и теги услуги — та же геймдев-таксономия, что у проектов */
try {
  db.exec("ALTER TABLE services ADD COLUMN category TEXT NOT NULL DEFAULT ''");
} catch(e){ /* колонка уже есть */ }
try {
  db.exec("ALTER TABLE services ADD COLUMN tags TEXT NOT NULL DEFAULT ''");
} catch(e){ /* колонка уже есть */ }

/* Очки и тип достижения: общие и за уровни направлений */
try {
  db.exec('ALTER TABLE achievements ADD COLUMN points INTEGER NOT NULL DEFAULT 100');
} catch(e){ /* колонка уже есть */ }
try {
  db.exec("ALTER TABLE achievements ADD COLUMN kind TEXT NOT NULL DEFAULT 'general'");
} catch(e){ /* колонка уже есть */ }
try {
  db.exec('ALTER TABLE achievements ADD COLUMN skill_id TEXT');
} catch(e){ /* колонка уже есть */ }
try {
  db.exec('ALTER TABLE achievements ADD COLUMN skill_level INTEGER');
} catch(e){ /* колонка уже есть */ }

seed();

/* Достижения за уровни направлений 2–10.
   Названия и описания совпадают с уже существующими записями в базе,
   поэтому повторный запуск ничего не дублирует. */
(function seedSkillAchievements(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'achievements_skills_v3'").get();
  if(flag) return;

  const skills = db.prepare('SELECT id, name, sort FROM skills ORDER BY sort').all();
  const ins = db.prepare(`
    INSERT OR IGNORE INTO achievements
      (id, name, description, icon, unlocked_count, points, kind, skill_id, skill_level, sort)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `);

  db.exec('BEGIN');
  try {
    db.prepare("UPDATE achievements SET points = 500 WHERE id = 'a6'").run();
    skills.forEach((skill, skillIndex)=>{
      for(let level = 2; level <= 10; level++){
        ins.run(
          'skill_' + skill.id + '_' + level,
          skill.name + ' · уровень ' + level,
          'Достигните ' + level + ' уровня в направлении «' + skill.name + '» за выполненные задания.',
          'award', 0, 100, 'skill', skill.id, level,
          100 + skillIndex * 20 + (level - 2)
        );
      }
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('achievements_skills_v3', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Демо-отзывы специалистов: чтобы публичные профили не выглядели пустыми */
(function seedSpecialistReviews(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'specialist_reviews_v1'").get();
  if(flag) return;

  const samples = [
    [1, 'Студия Northlight', 'Вертикальный срез на Unity', 5, 6, 'Собрал играбельный прототип за две недели. Отдельно помог с оптимизацией сборки под слабые устройства.'],
    [1, 'ИП Бзик', 'Сетевая синхронизация боя', 5, 24, 'Быстро разобрался в чужом коде и закрыл рассинхрон в PvP. Общение и сроки — на высоте.'],
    [2, 'Студия Pixel Forge', 'HUD для RPG', 5, 9, 'Интерфейс получился читаемым и атмосферным. Учла все правки по сетке и доступности.'],
    [2, 'Издатель «Маяк»', 'Экраны инвентаря и крафта', 4, 31, 'Аккуратные макеты и понятная логика переходов. Немного не хватило времени на финальную полировку.'],
    [3, 'Клан Rift', 'Матчмейкинг для шутера', 5, 11, 'Серверная часть выдержала нагрузочный тест. Подробно объяснил, как масштабировать подбор игроков.'],
    [3, 'Студия Northlight', 'Серверная логика PvP', 4, 27, 'Задача сложная, но результат стабильный. Помог с логами и диагностикой редких ошибок.'],
    [4, 'Студия Pixel Forge', 'Плейтест билда 0.8', 5, 4, 'Нашла критичные баги до релиза и оформила понятные репорты с шагами воспроизведения.'],
    [4, 'ИП Бзик', 'Регрессия перед релизом', 5, 19, 'Прошла по всем сценариям, ничего не упустила. Особенно полезны замечания по балансу.'],
    [5, 'Издатель «Маяк»', 'Лор и диалоги для RPG', 5, 8, 'Мир стал цельным, а персонажи — живыми. Тексты легко встроились в уже готовые квесты.'],
    [5, 'Студия Northlight', 'Сценарий пролога', 4, 22, 'Сильный драматургический каркас. Потребовалось несколько итераций, но финал получился сильным.'],
    [6, 'Клан Rift', 'Баланс экономики', 5, 7, 'Просчитала источники и стоки валюты, предложила понятные правки. Метрики после изменений улучшились.'],
    [6, 'Студия Pixel Forge', 'Прогрессия сезона', 4, 26, 'Аккуратный реворд-луп без резких скачков. Помогла с таблицами наград и сроками сезона.']
  ];

  const userExists = db.prepare('SELECT 1 AS c FROM users WHERE id = ?');
  const ins = db.prepare('INSERT INTO reviews (user_id, author, project, rating, date, text) VALUES (?,?,?,?,?,?)');

  db.exec('BEGIN');
  try {
    samples.forEach(([targetId, author, project, rating, daysAgo, text])=>{
      if(!userExists.get(targetId)) return;
      const date = new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
      ins.run(targetId, author, project, rating, date, text);
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('specialist_reviews_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Демо-заказы: короткие поручения для одного исполнителя */
(function seedOrdersV1(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'orders_seed_v1'").get();
  if(flag) return;
  db.exec('BEGIN');
  try {
    if(tableCount('orders') === 0){
      const demo = db.prepare("SELECT id FROM users WHERE email = 'demo@freelancerpg.ru'").get();
      const authors = db.prepare('SELECT id FROM users WHERE id <= 6 ORDER BY id').all().map(r=>r.id);
      const insertOrder = db.prepare(`
        INSERT INTO orders (title, description, client_name, category, budget, deadline_days, posted_at, author_id, status)
        VALUES (?,?,?,?,?,?,?,?, 'open')
      `);
      seedOrders.forEach((o, i)=>{
        const postedAt = new Date(Date.now() - (o.daysAgo || 0) * 86400000).toISOString();
        const authorId = (o.clientName === 'Артём Кулешов' && demo)
          ? demo.id
          : (authors[i] || (demo ? demo.id : null));
        const res = insertOrder.run(o.title, o.description, o.clientName, o.category, o.budget, o.deadline, postedAt, authorId);
        const oid = Number(res.lastInsertRowid);
        o.tags.forEach(tag=>{
          db.prepare('INSERT OR IGNORE INTO order_tags (order_id, tag) VALUES (?,?)').run(oid, tag);
        });
      });
    }
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('orders_seed_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Стартовый баланс: часть заработанного доступна к выводу */
(function backfillBalances(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'balance_v1'").get();
  if(flag) return;
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE users SET balance = CAST(earnings * 0.2 / 1000 AS INTEGER) * 1000 WHERE balance = 0 AND earnings > 0').run();
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('balance_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Более заметная шкала опыта: минимальный порог до следующего уровня — 1000 XP */
(function bumpXpRequirement(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'xp_requirements_v1'").get();
  if(flag) return;
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE users SET xp_to_next = 1000 WHERE xp_to_next < 1000').run();
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('xp_requirements_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Историческая миграция v1: начисляем старую награду за завершённые заказы
   и открываем «Первый заказ». Миграция v2 ниже пересчитывает опыт. */
(function backfillOrderRewards(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'order_rewards_v1'").get();
  if(flag) return;

  const rows = db.prepare(`
    SELECT id, category, budget, assignee_id
    FROM orders
    WHERE status = 'completed' AND assignee_id IS NOT NULL
    ORDER BY id
  `).all();

  db.exec('BEGIN');
  try {
    rows.forEach(order=>{
      const calc = legacyOrderXpReward(order.category, order.budget);
      applyExperience(order.assignee_id, calc.xp);
      db.prepare('UPDATE users SET completed_projects = completed_projects + 1 WHERE id = ?').run(order.assignee_id);
      syncOrderAchievements(order.assignee_id);
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('order_rewards_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Пересчитываем опыт за уже завершённые заказы по формуле
   «стоимость × доля от среднего бюджета категории». */
(function backfillOrderRewardsV2(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'order_rewards_v2'").get();
  if(flag) return;

  const rows = db.prepare(`
    SELECT id, category, budget, assignee_id
    FROM orders
    WHERE status = 'completed' AND assignee_id IS NOT NULL
    ORDER BY id
  `).all();

  db.exec('BEGIN');
  try {
    rows.forEach(order=>{
      const oldXp = legacyOrderXpReward(order.category, order.budget).xp;
      const newXp = orderXpReward(order.category, order.budget).xp;
      const delta = newXp - oldXp;
      if(delta > 0) applyExperience(order.assignee_id, delta);
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('order_rewards_v2', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Каталог тегов по направлениям (идемпотентно) */
(function seedTagsCatalog(){
  const ins = db.prepare('INSERT OR IGNORE INTO category_tags (category, tag, sort) VALUES (?,?,?)');
  Object.entries(seedCategoryTags).forEach(([category, tags])=>{
    tags.forEach((tag, i)=>ins.run(category, tag, i));
  });
})();

/* Авторы уже существующих проектов становятся владельцами в списке участников */
(function backfillProjectOwners(){
  db.prepare(`
    INSERT OR IGNORE INTO project_members (project_id, user_id, role, invited_by, created_at)
    SELECT id, author_id, ?, author_id, posted_at FROM projects WHERE author_id IS NOT NULL
  `).run(OWNER_ROLE);
})();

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

/* ---------- Направления геймдева (категории с уровнями) ----------
   Старые точечные навыки (React, HTML, Unity…) схлопываются в 8 направлений.
   Уровень направления хранится в user_skills.level и прокачивается в профиле. */
function pickDirections(text){
  const t = String(text || '').toLowerCase();
  const picked = [];
  const add = id => { if(!picked.includes(id)) picked.push(id); };

  if(/front|back|fullstack|devops|data|программ|разработ|код|unity|unreal|godot/.test(t)) add('gd1');
  if(/дизайн|ux|ui|арт|artist|design|визуал/.test(t)){ add('gd3'); add('gd4'); }
  if(/qa|тест|quality|баг/.test(t)) add('gd7');
  if(/копирайт|контент|текст|нарратив|сценар|лор|локализац|writer/.test(t)) add('gd6');
  if(/звук|музык|audio|sound|sfx/.test(t)) add('gd5');
  if(/маркет|smm|продюс|менедж|product|издател/.test(t)) add('gd8');
  if(/аналит|ml|данн/.test(t)){ add('gd1'); add('gd2'); }

  if(!picked.length){ add('gd1'); }
  add('gd2'); /* геймдизайн — базовое направление для любого геймдев-специалиста */
  /* добираем до трёх направлений, чтобы профиль не выглядел пустым */
  ['gd1','gd7','gd8','gd3','gd4','gd6','gd5'].forEach(id=>{ if(picked.length < 3) add(id); });
  return picked.slice(0, 3);
}

(function skillsToGamedevDirections(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'skills_gamedev_v1'").get();
  if(flag) return;

  const hasLegacy = db.prepare("SELECT 1 AS c FROM skills WHERE id NOT LIKE 'gd%' LIMIT 1").get();

  db.exec('BEGIN');
  try {
    if(hasLegacy){
      const users = db.prepare('SELECT id, email, level, specialization, bio FROM users').all();

      db.prepare('DELETE FROM user_skills').run();
      db.prepare('DELETE FROM skills').run();
      const insSkill = db.prepare('INSERT INTO skills (id, name, sort) VALUES (?,?,?)');
      seedSkills.forEach(([id, name], i)=>insSkill.run(id, name, i));

      const ins = db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)');
      const demoDirections = [['gd1', 6], ['gd2', 4], ['gd3', 3], ['gd7', 2]];
      users.forEach(u=>{
        /* Демо-аккаунту — заполненный профиль, чтобы шкалы было видно сразу */
        if(u.email === 'demo@freelancerpg.ru'){
          demoDirections.forEach(([id, lvl])=>ins.run(u.id, id, lvl));
          return;
        }
        const base = Math.max(1, Math.min(10, Math.round((Number(u.level) || 1) / 10)));
        pickDirections(String(u.specialization || '') + ' ' + String(u.bio || '')).forEach((id, idx)=>{
          ins.run(u.id, id, Math.max(1, base - idx));
        });
      });
    } else {
      /* Свежая база: каталог уже новый, только приводим уровни к шкале 1–10 */
      db.prepare('UPDATE user_skills SET level = MAX(1, MIN(10, level))').run();
    }

    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('skills_gamedev_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Догоняем профили, где направлений меньше трёх (базы после первой миграции) */
(function topUpDirections(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'skills_gamedev_v2'").get();
  if(flag) return;

  const users = db.prepare('SELECT id, email, level, specialization, bio FROM users').all();
  const haveStmt = db.prepare('SELECT skill_id, level FROM user_skills WHERE user_id = ?');
  const ins = db.prepare('INSERT OR IGNORE INTO user_skills (user_id, skill_id, level) VALUES (?,?,?)');

  db.exec('BEGIN');
  try {
    users.forEach(u=>{
      if(u.email === 'demo@freelancerpg.ru') return;
      const have = haveStmt.all(u.id);
      if(have.length >= 3) return;
      const haveIds = new Set(have.map(r=>r.skill_id));
      const base = have.length ? Math.min(...have.map(r=>Number(r.level) || 1)) : 1;
      pickDirections(String(u.specialization || '') + ' ' + String(u.bio || ''))
        .filter(id=>!haveIds.has(id))
        .slice(0, 3 - have.length)
        .forEach(id=>ins.run(u.id, id, Math.max(1, base - 1)));
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('skills_gamedev_v2', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Один аккаунт — один профиль: режимы «заказчик/исполнитель» больше не нужны. */
(function unifyRoles(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'roles_unified_v1'").get();
  if(flag) return;

  db.exec('BEGIN');
  try {
    db.prepare("UPDATE users SET role = 'user'").run();
    db.prepare('UPDATE users SET listed = 1').run();
    const total = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('total_specialists', ?)").run(String(total));
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('roles_unified_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Категории на главной приводим к направлениям геймдева из профиля. */
(function unifyCategories(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'categories_gamedev_v1'").get();
  if(flag) return;

  db.exec('BEGIN');
  try {
    const upd = db.prepare('UPDATE categories SET name = ?, icon = ? WHERE id = ?');
    seedCategories.forEach(([id, name, icon])=>upd.run(name, icon, id));
    db.prepare("DELETE FROM categories WHERE id NOT IN ('cat1','cat2','cat3','cat4','cat5','cat6','cat7','cat8')").run();

    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('categories_gamedev_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Приводим теги уже существующих проектов к геймдев-каталогу.
   Старые теги (PHP, React, DevOps…) заменяются на теги из category_tags. */
(function normalizeProjectTags(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'project_tags_gamedev_v1'").get();
  if(flag) return;

  const legacyTagMap = {
    'PHP': 'C#', 'Рефакторинг': 'Оптимизация', 'PostgreSQL': 'C#', 'DevOps': 'Оптимизация',
    'React': 'Unity', 'Framer Motion': 'Анимация', 'Landing': 'Прототип',
    'Брендинг': 'Концепт-арт', 'Логотип': 'Иконки', 'Иллюстрация': 'Спрайты', 'Иллюстрации': 'Спрайты',
    'AWS': 'Мультиплеер', 'Kubernetes': 'Мультиплеер', 'Terraform': 'Оптимизация', 'Мониторинг': 'Оптимизация',
    'UX-исследования': 'Механики', 'Интервью': 'Механики', 'Аналитика': 'Баланс',
    'React Native': 'Unity', 'iOS': 'Unity', 'Android': 'Unity', 'Push': 'Мультиплеер',
    'Копирайтинг': 'Сценарий', 'SMM': 'Маркетинг', 'Технический блог': 'Документация',
    'Python': 'C#', 'PyTorch': 'C#', 'MLOps': 'C++',
    'Адаптивность': 'UI/UX', 'Анимации': 'Анимация', 'Дизайн': 'UI/UX', 'Соцсети': 'Маркетинг'
  };
  const catalog = db.prepare('SELECT tag FROM category_tags ORDER BY sort, tag').all().map(r=>r.tag);
  const catalogSet = new Set(catalog);
  const fallback = ['Unity', 'Механики', 'Прототип', 'UI/UX', 'Анимация', 'Оптимизация', 'Баланс', 'Документация'];

  const projects = db.prepare('SELECT id FROM projects').all();
  const selectTags = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid');
  const deleteTags = db.prepare('DELETE FROM project_tags WHERE project_id = ?');
  const insertTag = db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)');

  db.exec('BEGIN');
  try {
    projects.forEach(p=>{
      const current = selectTags.all(p.id).map(r=>r.tag);
      if(!current.length) return;
      const result = [];
      let fi = 0;
      current.forEach(tag=>{
        let mapped = catalogSet.has(tag) ? tag : legacyTagMap[tag];
        if(mapped && !catalogSet.has(mapped)) mapped = null;
        if(!mapped){
          mapped = fallback[fi % fallback.length];
          fi++;
        }
        if(!result.includes(mapped)) result.push(mapped);
      });
      deleteTags.run(p.id);
      result.slice(0, 8).forEach(tag=>insertTag.run(p.id, tag));
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('project_tags_gamedev_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Категории и теги услуг — из той же геймдев-таксономии. */
(function normalizeServiceTaxonomy(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'services_taxonomy_v1'").get();
  if(flag) return;

  const categories = db.prepare('SELECT name FROM categories ORDER BY sort').all().map(r=>r.name);
  const categorySet = new Set(categories);
  const catalogRows = db.prepare('SELECT category, tag FROM category_tags ORDER BY sort, tag').all();
  const catalogSet = new Set(catalogRows.map(r=>r.tag));
  const defaultTags = {
    'Программирование': ['Unity', 'C#', 'Прототип'],
    'Геймдизайн': ['Механики', 'Баланс', 'Экономика'],
    '2D-арт и UI': ['UI/UX', 'Спрайты', 'Иконки'],
    '3D и анимация': ['Моделирование', 'Анимация', 'Текстуры'],
    'Звук и музыка': ['Саундтрек', 'SFX', 'Аудиомикс'],
    'Нарратив и локализация': ['Сценарий', 'Лор', 'Диалоги'],
    'QA и плейтесты': ['Плейтест', 'Баг-репорты', 'Регрессия'],
    'Продюсирование': ['Планирование', 'Комьюнити', 'Документация']
  };

  const services = db.prepare('SELECT id, user_id, category, tags FROM services').all();
  const userSkill = db.prepare(`
    SELECT s.name FROM user_skills us JOIN skills s ON s.id = us.skill_id
    WHERE us.user_id = ? ORDER BY s.sort LIMIT 1
  `);
  const update = db.prepare('UPDATE services SET category = ?, tags = ? WHERE id = ?');

  db.exec('BEGIN');
  try {
    services.forEach(service=>{
      let category = categorySet.has(service.category) ? service.category : '';
      if(!category){
        const skill = userSkill.get(service.user_id);
        category = skill && categorySet.has(skill.name) ? skill.name : 'Программирование';
      }
      let tags = parseTagList(service.tags).filter(t=>catalogSet.has(t));
      if(!tags.length) tags = defaultTags[category] || ['Прототип'];
      update.run(category, JSON.stringify(tags.slice(0, 8)), service.id);
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('services_taxonomy_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Демонстрационные проекты переводим на геймдев-тематику. */
(function unifyProjectContent(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'projects_gamedev_content_v1'").get();
  if(flag) return;

  const items = [
    {
      old:'Восстановить работу легаси-портала на PHP',
      title:'Собрать вертикальный срез игры на Unity',
      description:'Нужен играбельный вертикальный срез: управление персонажем, боевая система, один уровень и сохранение прогресса. Проект на Unity, целевая платформа — PC.',
      budget:280000, difficulty:5,
      tags:['Unity','C#','Прототип','Оптимизация']
    },
    {
      old:'Доработать лендинг — страдает конверсия',
      title:'Доработать боевую систему — страдает баланс',
      description:'Есть прототип экшена, но бои ощущаются вяло: нужно настроить тайминги, урон и обратную связь. Ожидаем более отзывчивый геймплей.',
      budget:65000, difficulty:3,
      tags:['Механики','Баланс','Анимация']
    },
    {
      old:'Разработать фирменный стиль для нового бренда',
      title:'Разработать визуальный стиль для инди-игры',
      description:'Нужен концепт-арт, палитра, иконки и UI-кит в едином стиле. Жанр — фэнтезийный рогалик, аудитория — PC и консоли.',
      budget:38000, difficulty:2,
      tags:['Концепт-арт','Иконки','Спрайты']
    },
    {
      old:'Подготовить инфраструктуру к пиковому трафику',
      title:'Настроить выделенные серверы для мультиплеера',
      description:'Подготовить инфраструктуру к запуску сетевой игры: матчмейкинг, синхронизация, автоскейлинг и мониторинг нагрузки.',
      budget:145000, difficulty:4,
      tags:['Мультиплеер','Оптимизация','C++']
    },
    {
      old:'Провести UX-исследование пользователей',
      title:'Провести плейтест и собрать обратную связь',
      description:'Нужно провести 12 игровых сессий с фокус-группой, собрать телеметрию и карту проблем. Итог — отчёт и приоритеты правок.',
      budget:72000, difficulty:3,
      tags:['Плейтест','Механики','Баланс']
    },
    {
      old:'Разработать мобильное приложение-компаньон',
      title:'Портировать игру на мобильные устройства',
      description:'iOS + Android: адаптация управления, оптимизация под слабые устройства, push-уведомления и оффлайн-режим.',
      budget:210000, difficulty:4,
      tags:['Unity','Мультиплеер','Оптимизация']
    },
    {
      old:'Написать серию статей для блога',
      title:'Написать лор и диалоги для RPG',
      description:'Нужен сценарий побочной линии, диалоги с ветвлением и локализация на английский. Тон — тёмное фэнтези с юмором.',
      budget:24000, difficulty:2,
      tags:['Сценарий','Лор','Диалоги']
    },
    {
      old:'Построить модель предсказания оттока клиентов',
      title:'Собрать систему экономики и прогрессии',
      description:'Спроектировать экономику метапрогрессии: валюты, награды, крафт и баланс. Нужны таблицы, симуляция и рекомендации.',
      budget:195000, difficulty:5,
      tags:['Экономика','Баланс','Планирование']
    }
  ];

  const find = db.prepare('SELECT id FROM projects WHERE title = ?');
  const update = db.prepare(`
    UPDATE projects SET title = ?, description = ?, budget = ?, difficulty = ?
    WHERE id = ?
  `);
  const clearTags = db.prepare('DELETE FROM project_tags WHERE project_id = ?');
  const insertTag = db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)');

  db.exec('BEGIN');
  try {
    items.forEach(item=>{
      const row = find.get(item.old);
      if(!row) return;
      update.run(item.title, item.description, item.budget, item.difficulty, row.id);
      clearTags.run(row.id);
      item.tags.forEach(tag=>insertTag.run(row.id, tag));
    });
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('projects_gamedev_content_v1', '1')").run();
    db.exec('COMMIT');
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
})();

/* Убираем у проектов общую категорию и срок: направление определяется тегами. */
(function dropProjectLegacyFields(){
  for(const column of ['category', 'deadline_days']){
    try {
      db.exec('ALTER TABLE projects DROP COLUMN ' + column);
    } catch(e){ /* колонки уже нет */ }
  }
})();

/* Демо-профили и отзывы переводим на геймдев-роли. */
(function unifyDemoRoles(){
  const flag = db.prepare("SELECT value FROM settings WHERE key = 'gamedev_roles_v1'").get();
  if(flag) return;

  const roles = [
    ['@codeblade', 'Unity-разработчик', 'Unity-разработчик с 9-летним опытом. Собираю вертикальные срезы и оптимизирую сборки.'],
    ['@miravex', 'UI-дизайнер', 'UI-дизайнер игровых интерфейсов. Делаю читаемый HUD и удобные меню.'],
    ['@grimforge', 'Сетевой программист', 'Мультиплеер и серверная логика: синхронизация, матчмейкинг, оптимизация.'],
    ['@liennight', 'QA-инженер', 'Плейтесты, баг-репорты и регрессия. Проверяю игры до релиза.'],
    ['@orikbard', 'Нарративный дизайнер', 'Пишу лор, сценарии и диалоги. Помогаю миру игры звучать цельно.'],
    ['@selenaml', 'Геймдизайнер', 'Баланс, экономика и прогрессия. Считаю метрики и собираю понятные правила.'],
    ['@you', 'Unity-разработчик', 'Молодой специалист, начинаю свой путь в геймдеве. Берусь за задачи средней сложности.']
  ];
  const updateUser = db.prepare('UPDATE users SET specialization = ?, bio = ? WHERE handle = ?');
  const updateReview = db.prepare('UPDATE reviews SET project = ? WHERE project = ?');
  const fixCorrupted = db.prepare("UPDATE users SET specialization = 'Продюсер' WHERE specialization LIKE '%?%'");
  const updateService = db.prepare(`
    UPDATE services SET title = ?, description = ?, category = ?, tags = ?
    WHERE title = ? AND user_id = (SELECT id FROM users WHERE handle = '@you')
  `);

  db.exec('BEGIN');
  try {
    roles.forEach(([handle, specialization, bio])=> updateUser.run(specialization, bio, handle));
    fixCorrupted.run();
    updateReview.run('Вертикальный срез игры на Unity', 'Рефакторинг ядра авторизации');
    updateReview.run('Настройка боевой системы', 'Лендинг для нового продукта');
    updateReview.run('Лор и диалоги для RPG', 'Серия статей для блога');
    updateService.run(
      'Игровой прототип на Unity',
      'Соберу играбельный прототип: управление, базовые механики, UI и сборка под ПК. Отдам исходники и инструкцию по запуску.',
      'Программирование', JSON.stringify(['Unity','C#','Прототип']), 'Лендинг под ключ'
    );
    updateService.run(
      'Настройка мультиплеера',
      'Подключу сетевой режим, синхронизацию игроков и лобби. Оптимизирую трафик и исправлю рассинхроны.',
      'Программирование', JSON.stringify(['Мультиплеер','C#','Оптимизация']), 'Доработка интерфейса'
    );
    updateService.run(
      'Геймдизайн-консультация',
      'Разберу вашу игру, подскажу по механикам, балансу и экономике. Итог — конспект с рекомендациями.',
      'Геймдизайн', JSON.stringify(['Механики','Баланс','Экономика']), 'Frontend-консультация'
    );
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('gamedev_roles_v1', '1')").run();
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
    ['Игровой прототип на Unity', 'Соберу играбельный прототип: управление, базовые механики, UI и сборка под ПК. Отдам исходники и инструкцию по запуску.', 65000, 10, 'Программирование', ['Unity', 'C#', 'Прототип']],
    ['Настройка мультиплеера', 'Подключу сетевой режим, синхронизацию игроков и лобби. Оптимизирую трафик и исправлю рассинхроны.', 18000, 5, 'Программирование', ['Мультиплеер', 'C#', 'Оптимизация']],
    ['Геймдизайн-консультация', 'Разберу вашу игру, подскажу по механикам, балансу и экономике. Итог — конспект с рекомендациями.', 5000, 1, 'Геймдизайн', ['Механики', 'Баланс', 'Экономика']]
  ];
  const ins = db.prepare('INSERT INTO services (user_id, title, description, price, delivery_days, category, tags, created_at) VALUES (?,?,?,?,?,?,?,?)');
  items.forEach(([title, description, price, days, category, tags])=>{
    ins.run(demo.id, title, description, price, days, category, JSON.stringify(tags), now);
  });
})();

/* Демо-заказчик убран: роли заказчик/исполнитель больше не используются. */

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
    completedProjects: includeEmail ? row.completed_projects : undefined,
    completedOnTime: includeEmail ? row.completed_on_time : undefined,
    earnings: includeEmail ? row.earnings : undefined,
    balance: includeEmail ? row.balance : undefined,
    avatarInitials: row.avatar_initials || '',
    grad: row.grad,
    isOnline: !!row.is_online,
    city: row.city || '',
    joinedAt: row.joined_at,
    responseTime: row.response_time || '—',
    bio: row.bio || '',
    skills: skillsOf(row.id),
    unlockedAchievements: unlockedOf(row.id),
    reviews: getReviews(row.id),
    listed: !!row.listed
  };
}

function getPlatformStats(){
  return camelStats();
}

function getCategories(){
  return db.prepare('SELECT id, name, icon, projects_count AS projectsCount FROM categories ORDER BY sort').all();
}

function getTagCatalog(){
  const rows = db.prepare(`
    SELECT ct.category, ct.tag
    FROM category_tags ct
    LEFT JOIN categories c ON c.name = ct.category
    ORDER BY c.sort, ct.sort, ct.tag
  `).all();
  const grouped = new Map();
  rows.forEach(row=>{
    if(!grouped.has(row.category)) grouped.set(row.category, []);
    grouped.get(row.category).push(row.tag);
  });
  return [...grouped.entries()].map(([category, tags])=>({ category, tags }));
}

function getAchievements(){
  return db.prepare(`
    SELECT a.id, a.name, a.description, a.icon,
      a.unlocked_count AS unlockedCount,
      a.points, a.kind,
      a.skill_id AS skillId,
      a.skill_level AS skillLevel,
      s.name AS skillName
    FROM achievements a
    LEFT JOIN skills s ON s.id = a.skill_id
    ORDER BY a.sort, a.skill_level
  `).all();
}

function getSkills(){
  return db.prepare('SELECT id, name FROM skills ORDER BY sort').all();
}

function getProjects(userId){
  const uid = userId ? Number(userId) : 0;
  const rows = db.prepare(`
    SELECT p.*,
      (SELECT COUNT(*) FROM project_members m WHERE m.project_id = p.id) AS members_count,
      (SELECT m.role FROM project_members m WHERE m.project_id = p.id AND m.user_id = ?) AS my_role
    FROM projects p
    WHERE p.visibility = 'public'
       OR p.author_id = ?
       OR EXISTS (SELECT 1 FROM project_members m WHERE m.project_id = p.id AND m.user_id = ?)
    ORDER BY datetime(p.posted_at) DESC, p.id DESC
  `).all(uid, uid, uid);
  const tagStmt = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid');
  const appStmt = db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?');
  const mineStmt = db.prepare('SELECT 1 AS c FROM applications WHERE project_id = ? AND user_id = ?');
  return rows.map(row=>{
    const applicants = row.applicants_seed + appStmt.get(row.id).c;
    const isMine = !!uid && Number(row.author_id) === uid;
    return {
      id: String(row.id),
      title: row.title,
      description: row.description,
      clientName: row.client_name,
      budget: row.budget,
      xpReward: projectXpReward(row.budget).xp,
      applicantsCount: applicants,
      tags: tagStmt.all(row.id).map(r=>r.tag),
      postedAt: row.posted_at,
      requiredLevel: row.required_level,
      status: row.status,
      visibility: row.visibility || 'public',
      membersCount: row.members_count,
      myRole: isMine ? OWNER_ROLE : (row.my_role || null),
      isMine,
      isMember: isMine || !!row.my_role,
      canChat: isMine || !!row.my_role,
      applied: !!uid && !!mineStmt.get(row.id, uid)
    };
  });
}

/* ---------- Заказы (мини-поручения одному исполнителю) ---------- */
function mapOrderRow(row, userId){
  const uid = userId ? Number(userId) : 0;
  return {
    id: String(row.id),
    title: row.title,
    description: row.description,
    clientName: row.client_name,
    category: row.category,
    budget: row.budget,
    xpReward: orderXpReward(row.category, row.budget).xp,
    deadlineDays: row.deadline_days,
    postedAt: row.posted_at,
    status: row.status,
    tags: db.prepare('SELECT tag FROM order_tags WHERE order_id = ? ORDER BY rowid').all(row.id).map(r=>r.tag),
    authorId: row.author_id ? String(row.author_id) : null,
    assigneeId: row.assignee_id ? String(row.assignee_id) : null,
    assigneeName: row.assignee_name || '',
    assigneeHandle: row.assignee_handle || '',
    assigneeInitials: row.assignee_initials || '',
    assigneeGrad: row.assignee_grad || 'grad-1',
    isMine: !!uid && Number(row.author_id) === uid,
    isAssignee: !!uid && Number(row.assignee_id) === uid
  };
}

function getOrders(userId){
  const uid = userId ? Number(userId) : 0;
  const rows = db.prepare(`
    SELECT o.*, s.name AS assignee_name, s.handle AS assignee_handle,
           s.avatar_initials AS assignee_initials, s.grad AS assignee_grad
    FROM orders o
    LEFT JOIN users s ON s.id = o.assignee_id
    ORDER BY datetime(o.posted_at) DESC, o.id DESC
  `).all();
  return rows.map(row=>mapOrderRow(row, uid));
}

function getOrderById(id, userId){
  const row = db.prepare(`
    SELECT o.*, s.name AS assignee_name, s.handle AS assignee_handle,
           s.avatar_initials AS assignee_initials, s.grad AS assignee_grad
    FROM orders o
    LEFT JOIN users s ON s.id = o.assignee_id
    WHERE o.id = ?
  `).get(id);
  return row ? mapOrderRow(row, userId) : null;
}

function createOrder(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');

  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const category = String(data.category || '').trim();
  const budget = Number(data.budget);
  const deadline = Number(data.deadlineDays);

  if(title.length < 5) throw httpError(400, 'Название — минимум 5 символов.');
  if(title.length > 120) throw httpError(400, 'Название — максимум 120 символов.');
  if(description.length < 10) throw httpError(400, 'Описание — минимум 10 символов.');
  if(description.length > 800) throw httpError(400, 'Описание — максимум 800 символов.');
  if(!db.prepare('SELECT 1 AS c FROM categories WHERE name = ?').get(category)) throw httpError(400, 'Выберите категорию.');
  if(!Number.isFinite(budget) || budget < 100 || budget > 500000) throw httpError(400, 'Бюджет заказа — от 100 до 500 000 ₽.');
  if(!Number.isFinite(deadline) || deadline < 1 || deadline > 30) throw httpError(400, 'Срок заказа — от 1 до 30 дней.');

  const tags = Array.isArray(data.tags)
    ? [...new Set(data.tags.map(t=>String(t).trim()).filter(Boolean))].slice(0, 5)
    : [];

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    const res = db.prepare(`
      INSERT INTO orders (title, description, client_name, category, budget, deadline_days, posted_at, author_id, status)
      VALUES (?,?,?,?,?,?,?,?, 'open')
    `).run(title, description, user.name, category, Math.round(budget), Math.round(deadline), now, user.id);
    const oid = Number(res.lastInsertRowid);
    tags.forEach(tag=>{
      db.prepare('INSERT OR IGNORE INTO order_tags (order_id, tag) VALUES (?,?)').run(oid, tag);
    });
    db.exec('COMMIT');
    return getOrderById(oid, userId);
  } catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
}

function takeOrder(orderId, userId){
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if(!order) throw httpError(404, 'Заказ не найден.');
  if(Number(order.author_id) === Number(userId)) throw httpError(400, 'Нельзя взять собственный заказ.');
  if(order.status !== 'open') throw httpError(409, 'Заказ уже взят или закрыт.');

  const now = new Date().toISOString();
  db.prepare("UPDATE orders SET assignee_id = ?, status = 'taken', taken_at = ? WHERE id = ? AND status = 'open'")
    .run(userId, now, orderId);
  return getOrderById(orderId, userId);
}

function updateOrderStatus(orderId, status, userId){
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if(!order) throw httpError(404, 'Заказ не найден.');

  const isAuthor = Number(order.author_id) === Number(userId);

  if(status === 'completed'){
    if(!isAuthor) throw httpError(403, 'Завершить заказ может только заказчик.');
    if(order.status === 'cancelled') throw httpError(409, 'Отменённый заказ нельзя завершить.');
    if(order.status === 'completed') return getOrderById(orderId, userId);
    if(!order.assignee_id) throw httpError(409, 'Заказ ещё не взят исполнителем.');

    const now = new Date().toISOString();
    let reward = null;

    db.exec('BEGIN');
    try {
      db.prepare("UPDATE orders SET status = 'completed', completed_at = ? WHERE id = ?").run(now, orderId);

      /* Награда уходит исполнителю, а не заказчику. */
      const calc = orderXpReward(order.category, order.budget);
      const exp = applyExperience(order.assignee_id, calc.xp);
      db.prepare('UPDATE users SET completed_projects = completed_projects + 1 WHERE id = ?').run(order.assignee_id);
      const achievements = syncOrderAchievements(order.assignee_id);

      reward = {
        userId: String(order.assignee_id),
        xpGained: calc.xp,
        averageBudget: calc.averageBudget,
        level: exp ? exp.level : null,
        levelUps: exp ? exp.levelUps : 0,
        achievements
      };
      db.exec('COMMIT');
    } catch(e){
      db.exec('ROLLBACK');
      throw e;
    }

    const result = getOrderById(orderId, userId);
    if(result) result.reward = reward;
    return result;
  }

  if(status === 'cancelled'){
    if(!isAuthor) throw httpError(403, 'Отменить заказ может только заказчик.');
    if(order.status === 'completed') throw httpError(409, 'Завершённый заказ нельзя отменить.');
    db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(orderId);
    return getOrderById(orderId, userId);
  }

  throw httpError(400, 'Неизвестный статус заказа.');
}

/* ---------- Чат заказа ---------- */
function getOrderParticipant(orderId, userId){
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if(!order) throw httpError(404, 'Заказ не найден.');

  const isAuthor = Number(order.author_id) === Number(userId);
  const isAssignee = !!order.assignee_id && Number(order.assignee_id) === Number(userId);
  if(!isAuthor && !isAssignee) throw httpError(403, 'Чат заказа доступен только заказчику и исполнителю.');
  if(!order.assignee_id) throw httpError(409, 'Чат заказа станет доступен после назначения исполнителя.');

  return { order, isAuthor, isAssignee };
}

function getOrderChat(orderId, userId){
  const { order } = getOrderParticipant(orderId, userId);

  db.prepare('UPDATE order_messages SET is_read = 1 WHERE order_id = ? AND user_id <> ? AND is_read = 0')
    .run(orderId, userId);

  const messages = db.prepare(`
    SELECT om.id, om.user_id AS userId, om.text, om.created_at AS createdAt, om.is_read AS isRead,
           u.name, u.handle, u.avatar_initials AS avatarInitials, u.grad
    FROM order_messages om
    JOIN users u ON u.id = om.user_id
    WHERE om.order_id = ?
    ORDER BY datetime(om.created_at) ASC, om.id ASC
    LIMIT 200
  `).all(orderId).map(r=>({
    id: String(r.id),
    userId: String(r.userId),
    text: r.text,
    createdAt: r.createdAt,
    isRead: !!r.isRead,
    name: r.name,
    handle: r.handle || '',
    avatarInitials: r.avatarInitials || '',
    grad: r.grad || 'grad-1'
  }));

  const authorRow = db.prepare('SELECT id, name, handle, avatar_initials AS avatarInitials, grad FROM users WHERE id = ?').get(order.author_id);
  const assigneeRow = order.assignee_id
    ? db.prepare('SELECT id, name, handle, avatar_initials AS avatarInitials, grad FROM users WHERE id = ?').get(order.assignee_id)
    : null;
  const publicUser = (row)=> row ? {
    id: String(row.id),
    name: row.name,
    handle: row.handle || '',
    avatarInitials: row.avatarInitials || '',
    grad: row.grad || 'grad-1'
  } : null;

  return {
    order: {
      id: String(order.id),
      title: order.title,
      status: order.status,
      authorId: order.author_id ? String(order.author_id) : null,
      assigneeId: order.assignee_id ? String(order.assignee_id) : null,
      author: publicUser(authorRow),
      assignee: publicUser(assigneeRow)
    },
    messages
  };
}

function sendOrderMessage(orderId, userId, text){
  getOrderParticipant(orderId, userId);

  const message = String(text || '').trim();
  if(message.length < 1) throw httpError(400, 'Введите сообщение.');
  if(message.length > 2000) throw httpError(400, 'Сообщение слишком длинное.');

  db.prepare('INSERT INTO order_messages (order_id, user_id, text, created_at) VALUES (?,?,?,?)')
    .run(orderId, userId, message, new Date().toISOString());
  return { ok: true };
}

function getOrderChats(userId, limit = 20){
  const rows = db.prepare(`
    SELECT
      o.id,
      o.title,
      o.status,
      o.posted_at AS postedAt,
      o.author_id AS authorId,
      o.assignee_id AS assigneeId,
      CASE WHEN o.author_id = ? THEN s.name ELSE a.name END AS counterpartName,
      CASE WHEN o.author_id = ? THEN s.handle ELSE a.handle END AS counterpartHandle,
      CASE WHEN o.author_id = ? THEN s.avatar_initials ELSE a.avatar_initials END AS counterpartInitials,
      CASE WHEN o.author_id = ? THEN s.grad ELSE a.grad END AS counterpartGrad,
      (SELECT om2.text FROM order_messages om2
        WHERE om2.order_id = o.id
        ORDER BY datetime(om2.created_at) DESC, om2.id DESC LIMIT 1) AS lastMessage,
      (SELECT om3.created_at FROM order_messages om3
        WHERE om3.order_id = o.id
        ORDER BY datetime(om3.created_at) DESC, om3.id DESC LIMIT 1) AS lastAt,
      (SELECT COUNT(*) FROM order_messages om4
        WHERE om4.order_id = o.id AND om4.user_id <> ? AND om4.is_read = 0) AS unread,
      (SELECT COUNT(*) FROM order_messages om5 WHERE om5.order_id = o.id) AS messageCount
    FROM orders o
    LEFT JOIN users a ON a.id = o.author_id
    LEFT JOIN users s ON s.id = o.assignee_id
    WHERE (o.author_id = ? OR o.assignee_id = ?)
      AND o.assignee_id IS NOT NULL
    ORDER BY datetime(COALESCE(
      (SELECT om6.created_at FROM order_messages om6
        WHERE om6.order_id = o.id
        ORDER BY datetime(om6.created_at) DESC, om6.id DESC LIMIT 1),
      o.posted_at
    )) DESC, o.id DESC
    LIMIT ?
  `).all(userId, userId, userId, userId, userId, userId, userId, limit);

  return rows.map(r=>({
    id: String(r.id),
    title: r.title,
    status: r.status,
    postedAt: r.postedAt,
    authorId: r.authorId ? String(r.authorId) : null,
    assigneeId: r.assigneeId ? String(r.assigneeId) : null,
    counterpartName: r.counterpartName || '',
    counterpartHandle: r.counterpartHandle || '',
    counterpartInitials: r.counterpartInitials || '',
    counterpartGrad: r.counterpartGrad || 'grad-1',
    lastMessage: r.lastMessage || '',
    lastAt: r.lastAt || r.postedAt,
    unread: Number(r.unread) || 0,
    messageCount: Number(r.messageCount) || 0
  }));
}

function getSpecialists(){
  const rows = db.prepare("SELECT * FROM users WHERE listed = 1 ORDER BY rank ASC, id ASC").all();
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
    SELECT id, title, description, price, delivery_days AS deliveryDays, category, tags, created_at AS createdAt
    FROM services WHERE user_id = ? ORDER BY id DESC
  `).all(userId).map(r=>({
    id: String(r.id),
    title: r.title,
    description: r.description,
    price: r.price,
    deliveryDays: r.deliveryDays,
    category: r.category || '',
    tags: parseTagList(r.tags),
    createdAt: r.createdAt
  }));
}

function getAllServices(){
  return db.prepare(`
    SELECT s.id, s.title, s.description, s.price, s.delivery_days AS deliveryDays, s.category, s.tags,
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
    category: r.category || '',
    tags: parseTagList(r.tags),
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
  const tagStmt = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid');
  return db.prepare(`
    SELECT a.id, a.project_id AS projectId, a.created_at AS createdAt,
           p.title, p.budget, p.status
    FROM applications a JOIN projects p ON p.id = a.project_id
    WHERE a.user_id = ? ORDER BY datetime(a.created_at) DESC, a.id DESC
  `).all(userId).map(r=>({
    id: String(r.id),
    projectId: String(r.projectId),
    title: r.title,
    budget: r.budget,
    status: r.status,
    tags: tagStmt.all(r.projectId).map(x=>x.tag),
    createdAt: r.createdAt
  }));
}

function findUserById(id){
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function findUserByEmail(email){
  return db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
}

function getPublicUser(id){
  const row = findUserById(id);
  if(!row) return null;
  return {
    id: String(row.id),
    name: row.name,
    handle: row.handle || '',
    specialization: row.specialization || '',
    level: row.level,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    avatarInitials: row.avatar_initials || '',
    grad: row.grad || 'grad-1',
    isOnline: !!row.is_online,
    listed: !!row.listed,
    reviews: getReviews(row.id)
  };
}

function getBootstrap(userId){
  const row = userId ? findUserById(userId) : null;
  return {
    user: row ? mapUser(row, true) : null,
    platformStats: getPlatformStats(),
    categories: getCategories(),
    achievements: getAchievements(),
    projects: getProjects(userId),
    orders: getOrders(userId),
    specialists: getSpecialists(),
    reviews: row ? getReviews(row.id) : [],
    appliedProjectIds: getAppliedIds(userId),
    services: row ? getServices(row.id) : [],
    serviceOffers: getAllServices(),
    myApplications: row ? getMyApplications(row.id) : [],
    skills: getSkills(),
    tagCatalog: getTagCatalog(),
    projectRoles: PROJECT_ROLES,
    chats: row ? getChats(row.id) : [],
    projectChats: row ? getProjectChats(row.id) : [],
    orderChats: row ? getOrderChats(row.id) : []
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

function createUser({name, firstName, lastName, nickname, email, password}){
  const first = String(firstName === undefined || firstName === null ? '' : firstName).trim();
  const last = String(lastName === undefined || lastName === null ? '' : lastName).trim();
  const nick = normalizeNickname(nickname);
  email = String(email || '').trim().toLowerCase();
  password = String(password || '');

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
  const rankRow = db.prepare('SELECT COALESCE(MAX(rank), 0) + 1 AS next FROM users').get();
  const rank = rankRow.next;
  const grads = ['grad-1','grad-2','grad-3','grad-4','grad-5','grad-6'];
  const grad = grads[Math.floor(Math.random() * grads.length)];

  const res = db.prepare(`
    INSERT INTO users (name, email, password_hash, handle, role, specialization, level, xp, xp_to_next, rank,
      rating, reviews_count, completed_projects, completed_on_time, earnings, avatar_initials, grad, is_online,
      city, joined_at, response_time, bio, listed, created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    fullName, email, hashPassword(password), handle, 'user', '', 1, 0, 1000, rank,
    0, 0, 0, 0, 0, initialsOf(fullName), grad, 1,
    '', today, '—', '', 1, now
  );

  db.prepare("UPDATE settings SET value = CAST(value AS INTEGER) + 1 WHERE key = 'total_specialists'").run();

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
  if((project.visibility || 'public') === 'private') throw httpError(400, 'Это закрытый проект — отклики недоступны.');
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');
  if(project.author_id && Number(project.author_id) === Number(userId)) throw httpError(400, 'Это ваш собственный заказ — откликнуться нельзя.');
  if(db.prepare('SELECT 1 AS c FROM project_members WHERE project_id = ? AND user_id = ?').get(projectId, userId)) throw httpError(400, 'Вы уже участник этого проекта.');

  const exists = db.prepare('SELECT 1 AS c FROM applications WHERE project_id = ? AND user_id = ?').get(projectId, userId);
  if(exists) throw httpError(409, 'Вы уже откликнулись на этот заказ.');

  db.prepare('INSERT INTO applications (project_id, user_id, message, created_at) VALUES (?,?,?,?)')
    .run(projectId, userId, '', new Date().toISOString());

  const count = project.applicants_seed + db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?').get(projectId).c;
  return { applicantsCount: count, applied: true };
}

function normalizeProjectRole(role){
  const value = String(role || '').trim();
  return PROJECT_ROLES.includes(value) ? value : 'Участник';
}

function createProject(userId, data){
  const user = findUserById(userId);
  if(!user) throw httpError(401, 'Требуется вход.');

  const title = String(data.title || '').trim();
  const description = String(data.description || '').trim();
  const budget = Number(data.budget);
  const visibility = data.visibility === 'private' ? 'private' : 'public';

  if(title.length < 5) throw httpError(400, 'Название — минимум 5 символов.');
  if(title.length > 120) throw httpError(400, 'Название — максимум 120 символов.');
  if(description.length < 20) throw httpError(400, 'Описание — минимум 20 символов.');
  if(description.length > 1200) throw httpError(400, 'Описание — максимум 1200 символов.');
  if(!Number.isFinite(budget) || budget < 100 || budget > 10000000) throw httpError(400, 'Укажите бюджет от 100 до 10 000 000 ₽.');

  const tags = Array.isArray(data.tags)
    ? [...new Set(data.tags.map(t=>String(t).trim()).filter(Boolean))].slice(0, 8)
    : [];

  const invites = Array.isArray(data.members) ? data.members : [];
  const preparedInvites = [];
  const seen = new Set();
  for(const item of invites){
    const nickname = normalizeNickname(item && (item.nickname || item.handle));
    if(!nickname || seen.has(nickname)) continue;
    seen.add(nickname);
    preparedInvites.push({ nickname, role: normalizeProjectRole(item && item.role) });
  }

  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    const res = db.prepare(`
      INSERT INTO projects (title, description, client_name, budget, difficulty, required_level, posted_at, author_id, status, visibility)
      VALUES (?,?,?,?,?,?,?,?, 'open', ?)
    `).run(title, description, user.name, Math.round(budget), 0, 0, now, user.id, visibility);

    const pid = Number(res.lastInsertRowid);

    db.prepare('INSERT OR IGNORE INTO project_members (project_id, user_id, role, invited_by, created_at) VALUES (?,?,?,?,?)')
      .run(pid, user.id, OWNER_ROLE, user.id, now);

    tags.forEach(tag=>{
      db.prepare('INSERT OR IGNORE INTO project_tags (project_id, tag) VALUES (?,?)').run(pid, tag);
    });

    const insertMember = db.prepare('INSERT OR IGNORE INTO project_members (project_id, user_id, role, invited_by, created_at) VALUES (?,?,?,?,?)');
    for(const invite of preparedInvites){
      const target = findUserByHandle('@' + invite.nickname);
      if(!target) throw httpError(404, 'Пользователь @' + invite.nickname + ' не найден.');
      if(Number(target.id) === Number(user.id)) continue;
      insertMember.run(pid, target.id, invite.role, user.id, now);
    }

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
      const existing = new Map(db.prepare('SELECT skill_id, level FROM user_skills WHERE user_id = ?').all(userId).map(r=>[r.skill_id, r.level]));
      const chosen = [];
      for(const item of data.skills){
        const id = typeof item === 'string' ? item : (item && item.id);
        if(!valid.has(id)) continue;
        if(!chosen.some(x=>x.id === id)) chosen.push({ id, level: existing.get(id) || 1 });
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
  const category = String(data.category || '').trim();
  const price = Number(data.price);
  const days = Number(data.deliveryDays);

  if(title.length < 5) throw httpError(400, 'Название услуги — минимум 5 символов.');
  if(title.length > 100) throw httpError(400, 'Название услуги слишком длинное.');
  if(description.length < 10) throw httpError(400, 'Описание услуги — минимум 10 символов.');
  if(description.length > 600) throw httpError(400, 'Описание услуги — максимум 600 символов.');
  if(!db.prepare('SELECT 1 AS c FROM categories WHERE name = ?').get(category)) throw httpError(400, 'Выберите категорию услуги.');
  if(!Number.isFinite(price) || price < 50 || price > 1000000) throw httpError(400, 'Цена — от 50 до 1 000 000 ₽.');
  if(!Number.isFinite(days) || days < 1 || days > 365) throw httpError(400, 'Срок — от 1 до 365 дней.');

  const catalog = new Set(db.prepare('SELECT tag FROM category_tags').all().map(r=>r.tag));
  const tags = Array.isArray(data.tags)
    ? [...new Set(data.tags.map(t=>String(t).trim()).filter(t=>catalog.has(t)))].slice(0, 8)
    : [];

  db.prepare('INSERT INTO services (user_id, title, description, price, delivery_days, category, tags, created_at) VALUES (?,?,?,?,?,?,?,?)')
    .run(userId, title, description, Math.round(price), Math.round(days), category, JSON.stringify(tags), new Date().toISOString());
  return { services: getServices(userId) };
}

function deleteService(userId, serviceId){
  const row = db.prepare('SELECT user_id FROM services WHERE id = ?').get(serviceId);
  if(!row) throw httpError(404, 'Услуга не найдена.');
  if(Number(row.user_id) !== Number(userId)) throw httpError(403, 'Эту услугу нельзя удалить.');
  db.prepare('DELETE FROM services WHERE id = ?').run(serviceId);
  return { services: getServices(userId) };
}

function httpError(status, message){
  const err = new Error(message);
  err.status = status;
  return err;
}

/* ---------- Проекты: участники и чат ---------- */
function getProjectMembers(projectId){
  return db.prepare(`
    SELECT m.user_id AS userId, m.role, m.created_at AS joinedAt,
           u.name, u.handle, u.specialization, u.level,
           u.avatar_initials AS avatarInitials, u.grad
    FROM project_members m
    JOIN users u ON u.id = m.user_id
    WHERE m.project_id = ?
    ORDER BY CASE WHEN m.role = ? THEN 0 ELSE 1 END, datetime(m.created_at) ASC, m.user_id ASC
  `).all(projectId, OWNER_ROLE).map(r=>({
    id: String(r.userId),
    name: r.name,
    handle: r.handle || '',
    specialization: r.specialization || '',
    level: r.level,
    avatarInitials: r.avatarInitials || 'U',
    grad: r.grad || 'grad-1',
    role: r.role,
    joinedAt: r.joinedAt
  }));
}

function getProjectMembership(projectId, userId){
  if(!userId) return null;
  return db.prepare('SELECT * FROM project_members WHERE project_id = ? AND user_id = ?').get(projectId, userId) || null;
}

function canAccessProject(project, userId){
  if(!project) return false;
  if((project.visibility || 'public') === 'public') return true;
  if(!userId) return false;
  if(Number(project.author_id) === Number(userId)) return true;
  return !!getProjectMembership(project.id, userId);
}

function inviteProjectMember(projectId, userId, nickname, role){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Приглашать участников может только автор проекта.');

  const nick = normalizeNickname(nickname);
  if(!nick) throw httpError(400, 'Укажите ник пользователя.');
  const target = findUserByHandle('@' + nick);
  if(!target) throw httpError(404, 'Пользователь @' + nick + ' не найден.');
  if(Number(target.id) === Number(userId)) throw httpError(400, 'Вы уже владелец проекта.');

  const exists = db.prepare('SELECT 1 AS c FROM project_members WHERE project_id = ? AND user_id = ?').get(projectId, target.id);
  if(exists) throw httpError(409, 'Пользователь уже участвует в проекте.');

  db.prepare('INSERT INTO project_members (project_id, user_id, role, invited_by, created_at) VALUES (?,?,?,?,?)')
    .run(projectId, target.id, normalizeProjectRole(role), userId, new Date().toISOString());

  return { members: getProjectMembers(projectId) };
}

function updateProjectMemberRole(projectId, userId, targetUserId, role){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Менять роли может только автор проекта.');

  const member = db.prepare('SELECT * FROM project_members WHERE project_id = ? AND user_id = ?').get(projectId, targetUserId);
  if(!member) throw httpError(404, 'Участник не найден.');
  if(member.role === OWNER_ROLE || Number(targetUserId) === Number(userId)) throw httpError(400, 'Роль владельца изменить нельзя.');

  db.prepare('UPDATE project_members SET role = ? WHERE project_id = ? AND user_id = ?')
    .run(normalizeProjectRole(role), projectId, targetUserId);
  return { members: getProjectMembers(projectId) };
}

function removeProjectMember(projectId, userId, targetUserId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Удалять участников может только автор проекта.');

  const member = db.prepare('SELECT * FROM project_members WHERE project_id = ? AND user_id = ?').get(projectId, targetUserId);
  if(!member) throw httpError(404, 'Участник не найден.');
  if(member.role === OWNER_ROLE || Number(targetUserId) === Number(userId)) throw httpError(400, 'Владельца проекта удалить нельзя.');

  db.prepare('DELETE FROM project_members WHERE project_id = ? AND user_id = ?').run(projectId, targetUserId);
  return { members: getProjectMembers(projectId) };
}

function getProjectChat(projectId, userId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(!canAccessProject(project, userId)) throw httpError(403, 'Это закрытый проект.');
  if(!getProjectMembership(projectId, userId)) throw httpError(403, 'Чат доступен только участникам проекта.');

  return db.prepare(`
    SELECT pm.id, pm.user_id AS userId, pm.text, pm.created_at AS createdAt,
           u.name, u.handle, u.avatar_initials AS avatarInitials, u.grad
    FROM project_messages pm
    JOIN users u ON u.id = pm.user_id
    WHERE pm.project_id = ?
    ORDER BY datetime(pm.created_at) ASC, pm.id ASC
    LIMIT 200
  `).all(projectId).map(r=>({
    id: String(r.id),
    userId: String(r.userId),
    text: r.text,
    createdAt: r.createdAt,
    name: r.name,
    handle: r.handle || '',
    avatarInitials: r.avatarInitials || 'U',
    grad: r.grad || 'grad-1'
  }));
}

function sendProjectMessage(projectId, userId, text){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(!canAccessProject(project, userId)) throw httpError(403, 'Это закрытый проект.');
  if(!getProjectMembership(projectId, userId)) throw httpError(403, 'Писать в чат могут только участники проекта.');

  const message = String(text || '').trim();
  if(message.length < 1) throw httpError(400, 'Введите сообщение.');
  if(message.length > 2000) throw httpError(400, 'Сообщение слишком длинное.');

  db.prepare('INSERT INTO project_messages (project_id, user_id, text, created_at) VALUES (?,?,?,?)')
    .run(projectId, userId, message, new Date().toISOString());
  return { ok: true };
}

/* ---------- Проекты: детальная страница ---------- */
function getProjectById(id, userId){
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if(!row) return null;

  const uid = userId ? Number(userId) : 0;
  const isOwner = !!uid && Number(row.author_id) === uid;
  const membership = getProjectMembership(id, uid);
  const visibility = row.visibility || 'public';

  if(visibility === 'private' && !isOwner && !membership){
    throw httpError(403, 'Это закрытый проект. Доступ есть только у участников.');
  }

  const tags = db.prepare('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY rowid').all(id).map(r=>r.tag);
  const author = row.author_id ? findUserById(row.author_id) : null;
  const members = getProjectMembers(id);
  const xpCalc = projectXpReward(row.budget);
  return {
    id: String(row.id),
    title: row.title,
    description: row.description,
    clientName: row.client_name,
    budget: row.budget,
    requiredLevel: row.required_level,
    tags,
    postedAt: row.posted_at,
    status: row.status,
    visibility,
    xpCoefficient: xpCalc.coefficient,
    xpReward: xpCalc.xp,
    isMine: isOwner,
    isMember: isOwner || !!membership,
    myRole: isOwner ? OWNER_ROLE : (membership ? membership.role : null),
    canChat: isOwner || !!membership,
    members,
    author: author ? mapUser(author, false) : null,
    applicantsCount: row.applicants_seed + db.prepare('SELECT COUNT(*) AS c FROM applications WHERE project_id = ?').get(id).c
  };
}

function getProjectApplications(projectId, userId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Отклики видит только автор проекта.');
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

function createReview(authorUserId, data){
  const author = findUserById(authorUserId);
  if(!author) throw httpError(401, 'Требуется вход.');

  const targetId = Number(data.userId);
  const target = Number.isInteger(targetId) ? findUserById(targetId) : null;
  if(!target) throw httpError(404, 'Специалист не найден.');
  if(Number(target.id) === Number(author.id)) throw httpError(400, 'Нельзя оставить отзыв самому себе.');

  const project = String(data.project || '').trim();
  const rating = Number(data.rating);
  const text = String(data.text || '').trim();
  if(!project) throw httpError(400, 'Укажите проект.');
  if(project.length > 120) throw httpError(400, 'Название проекта слишком длинное.');
  if(!Number.isFinite(rating) || rating < 1 || rating > 5) throw httpError(400, 'Оценка от 1 до 5.');
  if(text.length < 5) throw httpError(400, 'Отзыв слишком короткий.');
  if(text.length > 600) throw httpError(400, 'Отзыв слишком длинный.');

  const authorName = author.name + (author.handle ? ' ' + author.handle : '');
  const date = new Date().toISOString();
  const info = db.prepare('INSERT INTO reviews (user_id, author, project, rating, date, text) VALUES (?,?,?,?,?,?)')
    .run(target.id, authorName, project, rating, date, text);

  const oldCount = Number(target.reviews_count) || 0;
  const oldRating = Number(target.rating) || 0;
  const newCount = oldCount + 1;
  const newRating = Number((((oldRating * oldCount) + rating) / newCount).toFixed(2));
  db.prepare('UPDATE users SET reviews_count = ?, rating = ? WHERE id = ?').run(newCount, newRating, target.id);

  const row = db.prepare('SELECT id, author, project, rating, date, text FROM reviews WHERE id = ?').get(info.lastInsertRowid);
  return {
    ok: true,
    review: {
      id: String(row.id),
      author: row.author,
      project: row.project,
      rating: row.rating,
      date: row.date,
      text: row.text
    },
    rating: newRating,
    reviewsCount: newCount
  };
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

function getChats(userId, limit = 8){
  return db.prepare(`
    SELECT
      u.id,
      u.name,
      u.handle,
      u.avatar_initials AS avatarInitials,
      u.grad,
      u.specialization,
      (SELECT text FROM messages m2
        WHERE (m2.from_user_id = ? AND m2.to_user_id = u.id)
           OR (m2.to_user_id = ? AND m2.from_user_id = u.id)
        ORDER BY datetime(m2.created_at) DESC LIMIT 1) AS lastMessage,
      MAX(datetime(m.created_at)) AS lastAt,
      (SELECT COUNT(*) FROM messages m3
        WHERE m3.to_user_id = ? AND m3.from_user_id = u.id AND m3.is_read = 0) AS unread
    FROM messages m
    JOIN users u ON u.id = CASE WHEN m.from_user_id = ? THEN m.to_user_id ELSE m.from_user_id END
    WHERE m.from_user_id = ? OR m.to_user_id = ?
    GROUP BY u.id
    ORDER BY lastAt DESC
    LIMIT ?
  `).all(userId, userId, userId, userId, userId, userId, limit).map(r=>({
    id: String(r.id),
    name: r.name,
    handle: r.handle || '',
    avatarInitials: r.avatarInitials || '',
    grad: r.grad || 'grad-5',
    specialization: r.specialization || '',
    lastMessage: r.lastMessage || '',
    lastAt: r.lastAt,
    unread: Number(r.unread) || 0
  }));
}

function getProjectChats(userId, limit = 20){
  return db.prepare(`
    SELECT
      p.id,
      p.title,
      p.status,
      p.visibility,
      p.posted_at AS postedAt,
      (SELECT text FROM project_messages pm2
        WHERE pm2.project_id = p.id
        ORDER BY datetime(pm2.created_at) DESC, pm2.id DESC LIMIT 1) AS lastMessage,
      MAX(datetime(pm.created_at)) AS lastAt,
      COUNT(pm.id) AS messageCount
    FROM project_members mem
    JOIN projects p ON p.id = mem.project_id
    LEFT JOIN project_messages pm ON pm.project_id = p.id
    WHERE mem.user_id = ?
    GROUP BY p.id
    ORDER BY COALESCE(MAX(datetime(pm.created_at)), datetime(p.posted_at)) DESC
    LIMIT ?
  `).all(userId, limit).map(r=>({
    id: String(r.id),
    title: r.title,
    status: r.status || 'open',
    visibility: r.visibility || 'public',
    lastMessage: r.lastMessage || '',
    lastAt: r.lastAt || r.postedAt,
    messageCount: Number(r.messageCount) || 0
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

/* Опыт за проект: бюджет × коэффициент среднего бюджета всех проектов.
   Коэффициент = средний бюджет в миллионах рублей. */
const XP_COEFFICIENT_BASE = 1000000;

function averageProjectBudget(){
  const row = db.prepare('SELECT AVG(budget) AS avgBudget FROM projects').get();
  return Number(row && row.avgBudget) || 0;
}

function projectXpReward(budget){
  const average = averageProjectBudget();
  const coefficient = Math.min(2, Math.max(0.001, average / XP_COEFFICIENT_BASE));
  return {
    averageBudget: average,
    coefficient,
    xp: Math.max(1, Math.round(Number(budget || 0) * coefficient))
  };
}

/* Опыт за заказ: стоимость × (стоимость / средний бюджет заказов в категории).
   Если заказ дешевле среднего, коэффициент меньше единицы, и награда
   составляет соответствующую долю его стоимости. */
function averageOrderBudget(category){
  const row = db.prepare('SELECT AVG(budget) AS avgBudget FROM orders WHERE category = ?').get(category);
  return Number(row && row.avgBudget) || 0;
}

function orderXpReward(category, budget){
  const amount = Number(budget || 0);
  const average = averageOrderBudget(category);
  const ratio = average > 0 ? amount / average : 0;
  return {
    averageBudget: average,
    ratio,
    xp: average > 0 ? Math.max(1, Math.round(amount * ratio)) : 1
  };
}

/* Старая формула (1 XP за средний заказ) нужна только для пересчёта
   уже выданных наград в миграции order_rewards_v2. */
function legacyOrderXpReward(category, budget){
  const average = averageOrderBudget(category);
  return {
    averageBudget: average,
    xp: average > 0 ? Math.max(1, Math.round(Number(budget || 0) / average)) : 1
  };
}

/* Идемпотентно открывает достижение и обновляет счётчик получивших. */
function unlockAchievement(userId, achievementId){
  const res = db.prepare('INSERT OR IGNORE INTO user_achievements (user_id, achievement_id, unlocked_at) VALUES (?,?,?)')
    .run(userId, achievementId, new Date().toISOString());
  if(Number(res.changes) > 0){
    db.prepare('UPDATE achievements SET unlocked_count = unlocked_count + 1 WHERE id = ?').run(achievementId);
    return true;
  }
  return false;
}

/* Достижения исполнителя, которые зависят от завершённых заказов. */
function syncOrderAchievements(userId){
  const completed = db.prepare("SELECT COUNT(*) AS c FROM orders WHERE assignee_id = ? AND status = 'completed'").get(userId).c;
  const unlocked = [];
  if(Number(completed) >= 1 && unlockAchievement(userId, 'a1')) unlocked.push('a1');
  return unlocked;
}

function applyExperience(userId, amount){
  const row = db.prepare('SELECT level, xp, xp_to_next FROM users WHERE id = ?').get(userId);
  if(!row) return null;
  const gained = Math.max(0, Math.round(Number(amount) || 0));
  let level = Number(row.level) || 1;
  let xp = (Number(row.xp) || 0) + gained;
  let need = Math.max(1000, Number(row.xp_to_next) || 1000);
  let levelUps = 0;
  while(xp >= need && levelUps < 100){
    xp -= need;
    level += 1;
    need = Math.max(1000, Math.round(need * 1.2 / 100) * 100);
    levelUps += 1;
  }
  db.prepare('UPDATE users SET level = ?, xp = ?, xp_to_next = ? WHERE id = ?').run(level, xp, need, userId);
  return { level, xp, xpToNext: need, levelUps };
}

function updateProjectStatus(projectId, status, userId){
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if(!project) throw httpError(404, 'Проект не найден.');
  if(Number(project.author_id) !== Number(userId)) throw httpError(403, 'Только автор проекта может изменить статус.');
  if(!['open','closed','completed'].includes(status)) throw httpError(400, 'Неизвестный статус.');

  const wasCompleted = project.status === 'completed';
  db.prepare('UPDATE projects SET status = ? WHERE id = ?').run(status, projectId);

  let xpCoefficient = null;
  let xpReward = 0;
  const rewards = [];

  if(status === 'completed' && !wasCompleted){
    const calc = projectXpReward(project.budget);
    xpCoefficient = calc.coefficient;
    xpReward = calc.xp;

    const recipients = new Set();
    if(project.author_id) recipients.add(Number(project.author_id));
    db.prepare('SELECT user_id FROM project_members WHERE project_id = ?').all(projectId).forEach(r=>{
      if(r.user_id) recipients.add(Number(r.user_id));
    });

    recipients.forEach(id=>{
      const result = applyExperience(id, calc.xp);
      if(!result) return;
      const user = db.prepare('SELECT name FROM users WHERE id = ?').get(id);
      rewards.push({
        userId: String(id),
        name: user ? user.name : '',
        xpGained: calc.xp,
        level: result.level,
        levelUps: result.levelUps,
        xpToNext: result.xpToNext
      });
    });
  }

  return { id: String(projectId), status, xpCoefficient, xpReward, rewards };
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
  getOrders,
  getOrderById,
  createOrder,
  takeOrder,
  updateOrderStatus,
  getOrderChat,
  sendOrderMessage,
  getOrderChats,
  getPublicUser,
  createMessage,
  updateUser,
  createService,
  deleteService,
  subscribe,
  getProjectById,
  getProjectApplications,
  getProjectMembers,
  inviteProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
  getProjectChat,
  sendProjectMessage,
  createReview,
  getMessages,
  getChats,
  getProjectChats,
  markMessagesRead,
  getUnreadCount,
  getUserLevelData,
  updateProjectStatus,
  changePassword
};
