/* ============================================================
   API-слой для проекта «Локали»
   Замените API_BASE_URL на реальный адрес бэкенда.
   При недоступности сервера используются MOCK-данные.
   ============================================================ */

const API_BASE_URL = 'http://localhost:8000/api'; // ← замените на реальный URL

/* ---------- MOCK-данные ---------- */

const MOCK_PLACES = [
  { id: 1, name: 'Кофейня «Зерно»', category: 'coffees', categoryLabel: 'Кофейни',
    description: 'Уютная кофейня с обжаркой на месте и Wi-Fi для работы.',
    address: 'ул. Тверская, 12', lat: 55.757, lng: 37.613,
    gradient: 'linear-gradient(135deg,#c8b89a,#8a7a5a)', rating: 4.8, reviewsCount: 24, status: 'approved' },
  { id: 2, name: 'Кофе и точка', category: 'coffees', categoryLabel: 'Кофейни',
    description: 'Спешелти-кофе навынос и свежая выпечка каждое утро.',
    address: 'ул. Арбат, 5', lat: 55.751, lng: 37.599,
    gradient: 'linear-gradient(135deg,#d4c4a8,#9a8a6a)', rating: 4.6, reviewsCount: 18, status: 'approved' },
  { id: 3, name: 'Ресторан «Пряности»', category: 'restaurants', categoryLabel: 'Рестораны',
    description: 'Авторская кухня и сезонные блюда из локальных продуктов.',
    address: 'Пятницкая ул., 20', lat: 55.739, lng: 37.627,
    gradient: 'linear-gradient(135deg,#b5a58b,#6f5f4a)', rating: 4.7, reviewsCount: 31, status: 'approved' },
  { id: 4, name: 'Тратория «Соль»', category: 'restaurants', categoryLabel: 'Рестораны',
    description: 'Итальянская паста ручной работы и винная карта.',
    address: 'Кутузовский пр-т, 8', lat: 55.742, lng: 37.545,
    gradient: 'linear-gradient(135deg,#c9a58b,#7a5a4a)', rating: 4.5, reviewsCount: 22, status: 'approved' },
  { id: 5, name: 'Парк «Липки»', category: 'parks', categoryLabel: 'Парки',
    description: 'Тихий парк в центре: скамейки, пруд и летняя сцена.',
    address: 'ул. Знаменка, 1', lat: 55.750, lng: 37.610,
    gradient: 'linear-gradient(135deg,#a8b89a,#6a7a5a)', rating: 4.9, reviewsCount: 40, status: 'approved' },
  { id: 6, name: 'Сад «Эрмитаж»', category: 'parks', categoryLabel: 'Парки',
    description: 'Исторический сад с фонтанами и тенистыми аллеями.',
    address: 'ул. Каретный Ряд, 3', lat: 55.769, lng: 37.610,
    gradient: 'linear-gradient(135deg,#b8c8a8,#7a8a6a)', rating: 4.7, reviewsCount: 35, status: 'approved' },
  { id: 7, name: 'Цветы «Флора»', category: 'flowers', categoryLabel: 'Цветы',
    description: 'Букеты ручной сборки и комнатные растения.',
    address: 'ул. Маросейка, 9', lat: 55.757, lng: 37.640,
    gradient: 'linear-gradient(135deg,#d4b8c4,#9a7a8a)', rating: 4.6, reviewsCount: 14, status: 'approved' },
  { id: 8, name: 'Мастерская «Лепесток»', category: 'flowers', categoryLabel: 'Цветы',
    description: 'Флористика на заказ и сухоцветы.',
    address: 'ул. Покровка, 15', lat: 55.758, lng: 37.646,
    gradient: 'linear-gradient(135deg,#e0c4cc,#a88a94)', rating: 4.4, reviewsCount: 9, status: 'approved' },
  { id: 9, name: 'Антикафе «Тихий час»', category: 'students', categoryLabel: 'Места для студентов',
    description: 'Пространство для учёбы: розетки, тишина и безлимитный чай.',
    address: 'ул. Мясницкая, 24', lat: 55.762, lng: 37.636,
    gradient: 'linear-gradient(135deg,#b8c4d4,#7a8a9a)', rating: 4.8, reviewsCount: 27, status: 'approved' },
  { id: 10, name: 'Коворкинг «Парта»', category: 'students', categoryLabel: 'Места для студентов',
    description: 'Недорогой коворкинг рядом с вузами.',
    address: 'ул. Профсоюзная, 10', lat: 55.678, lng: 37.563,
    gradient: 'linear-gradient(135deg,#c4d4e0,#8a9aaa)', rating: 4.5, reviewsCount: 16, status: 'approved' },
  { id: 11, name: 'Бар «Полночь»', category: 'bars', categoryLabel: 'Бары',
    description: 'Коктейли, крафтовое пиво и живая музыка по пятницам.',
    address: 'ул. Никольская, 7', lat: 55.756, lng: 37.623,
    gradient: 'linear-gradient(135deg,#a89a8b,#5a4a3a)', rating: 4.6, reviewsCount: 29, status: 'approved' },
  { id: 12, name: 'Винный бар «Пробка»', category: 'bars', categoryLabel: 'Бары',
    description: 'Небольшой бар с винной картой и закусками.',
    address: 'ул. Пятницкая, 40', lat: 55.738, lng: 37.629,
    gradient: 'linear-gradient(135deg,#b8a89a,#6a5a4a)', rating: 4.7, reviewsCount: 21, status: 'approved' }
];

const MOCK_COLLECTIONS = [
  { id: 1, title: 'Кофейни для учёбы', description: 'Тихие места с Wi-Fi и розетками', placesCount: 4, gradient: 'linear-gradient(135deg,#c8b89a,#8a7a5a)' },
  { id: 2, title: 'Завтраки до 12:00', description: 'Лучшие утренние места города', placesCount: 3, gradient: 'linear-gradient(135deg,#d4c4a8,#9a8a6a)' },
  { id: 3, title: 'Атмосферные бары', description: 'Для вечерних встреч с друзьями', placesCount: 2, gradient: 'linear-gradient(135deg,#a89a8b,#5a4a3a)' },
  { id: 4, title: 'Парки и скверы', description: 'Где гулять в выходные', placesCount: 2, gradient: 'linear-gradient(135deg,#a8b89a,#6a7a5a)' },
  { id: 5, title: 'Цветочные мастерские', description: 'Букеты и растения ручной работы', placesCount: 2, gradient: 'linear-gradient(135deg,#d4b8c4,#9a7a8a)' }
];

const MOCK_REVIEWS = [
  { id: 1, placeId: 1, author: 'Анна', text: 'Отличный кофе и очень уютно, удобно работать.', status: 'approved' },
  { id: 2, placeId: 1, author: 'Игорь', text: 'Wi-Fi быстрый, розетки есть — идеально для учёбы.', status: 'approved' },
  { id: 3, placeId: 3, author: 'Мария', text: 'Очень вкусные сезонные блюда, рекомендую.', status: 'approved' },
  { id: 4, placeId: 9, author: 'Студент', text: 'Тихо, можно готовиться к экзаменам.', status: 'approved' }
];

const MOCK_STATS = {
  users: 128,
  places: MOCK_PLACES.length,
  views: 3450,
  reviews: 48,
  activity: [
    { date: '05.04', text: 'Новое заведение: «Кофе и точка»' },
    { date: '04.04', text: 'Новый отзыв на «Кофейня «Зерно»»' },
    { date: '03.04', text: 'Зарегистрирован новый пользователь' },
    { date: '02.04', text: 'Подборка «Кофейни для учёбы» обновлена' }
  ]
};

/* ---------- JWT ---------- */

function getToken() { return localStorage.getItem('token'); }
function setToken(t) { localStorage.setItem('token', t); }
function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}
function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

/* ---------- Базовый запрос с fallback ---------- */

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  try {
    const res = await fetch(API_BASE_URL + path, { ...options, headers });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    console.warn('[API] fallback → MOCK:', path, e.message);
    return null;
  }
}

/* ---------- Auth ---------- */

async function login(email, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  if (res) return res;

  if (email && password) {
    return {
      token: 'mock-token-' + Date.now(),
      user: { name: email.split('@')[0] || 'Пользователь', email }
    };
  }
  return null;
}

async function register(name, email, password) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  });
  if (res) return res;

  if (name && email && password) {
    return {
      token: 'mock-token-' + Date.now(),
      user: { name, email }
    };
  }
  return null;
}

/* ---------- Данные ---------- */

async function getCollections() {
  const res = await request('/collections');
  return res || MOCK_COLLECTIONS;
}

async function getPlaces() {
  const res = await request('/places');
  return res || MOCK_PLACES;
}

async function getPlaceById(id) {
  const res = await request('/places/' + id);
  return res || MOCK_PLACES.find(p => p.id === Number(id)) || null;
}

async function getPlaceReviews(placeId) {
  const res = await request('/places/' + placeId + '/reviews');
  return res || MOCK_REVIEWS.filter(r => r.placeId === Number(placeId));
}

async function addReview(placeId, text) {
  const user = getUser();
  const res = await request('/places/' + placeId + '/reviews', {
    method: 'POST',
    body: JSON.stringify({ text })
  });
  if (res) return res;

  const newReview = {
    id: Date.now(),
    placeId: Number(placeId),
    author: user ? user.name : 'Гость',
    text,
    status: 'approved'
  };
  MOCK_REVIEWS.push(newReview);
  return newReview;
}

async function getStats() {
  const res = await request('/stats');
  return res || MOCK_STATS;
}

async function moderatePlace(id, status) {
  const res = await request('/places/' + id + '/moderate', {
    method: 'POST',
    body: JSON.stringify({ status })
  });
  if (res) return res;

  const place = MOCK_PLACES.find(p => p.id === Number(id));
  if (place) place.status = status;
  return place;
}

async function moderateReview(id, status) {
  const res = await request('/reviews/' + id + '/moderate', {
    method: 'POST',
    body: JSON.stringify({ status })
  });
  if (res) return res;

  const review = MOCK_REVIEWS.find(r => r.id === Number(id));
  if (review) review.status = status;
  return review;
}