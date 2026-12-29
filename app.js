/* ============================================================
   Логика главной страницы «Локали»
   ============================================================ */

const CATEGORIES = [
  { key: 'coffees', label: 'Кофейни', desc: 'Уютные места с кофе', gradient: 'linear-gradient(135deg,#dfd3c3,#c7b198)' },
  { key: 'restaurants', label: 'Рестораны', desc: 'Локальная и авторская кухня', gradient: 'linear-gradient(135deg,#e2d5c4,#bda991)' },
  { key: 'parks', label: 'Парки', desc: 'Скверы и зелёные зоны', gradient: 'linear-gradient(135deg,#cfd8c7,#a5b598)' },
  { key: 'flowers', label: 'Цветы', desc: 'Флористика и мастерские', gradient: 'linear-gradient(135deg,#e6d4da,#c9a9b5)' },
  { key: 'students', label: 'Места для студентов', desc: 'Wi-Fi, розетки, тишина', gradient: 'linear-gradient(135deg,#d0dae4,#a4b5c6)' },
  { key: 'bars', label: 'Бары', desc: 'Вечерние встречи', gradient: 'linear-gradient(135deg,#d5cec6,#ada094)' }
];

const INFO_TEXTS = {
  1: {
    title: 'О платформе «Локали»',
    body: 'Кроссплатформенное приложение объединяет малый локальный бизнес и клиентов через тематические подборки, геолокацию и честные отзывы.'
  },
  2: {
    title: 'Для владельцев бизнеса',
    body: 'Продвигайте своё заведение без больших рекламных бюджетов: оформляйте карточку, добавляйтесь в подборки и общайтесь с гостями.'
  }
};

const state = {
  collections: [],
  places: [],
  carouselIndex: 0,
  carouselTimer: null,
  map: null,
  markers: []
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', init);

async function init() {
  state.collections = await getCollections();
  state.places = await getPlaces();

  renderCarousel();
  renderCategories();
  initMap();

  setupCarousel();
  setupBurger();
  setupModals();
  setupAuth();
  setupSearch();
  setupMoreButtons();
  updateHeader();
}

/* ---------- Карусель ---------- */

function renderCarousel() {
  const track = document.getElementById('carouselTrack');
  track.innerHTML = state.collections.map((c, i) => `
    <div class="carousel-card" data-index="${i}">
      <div class="card-cover" style="background:${esc(c.gradient)}"></div>
      <div class="card-body">
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.description)}</p>
        <span class="card-count">${esc(c.placesCount)} мест</span>
      </div>
    </div>
  `).join('');

  renderDots();
  updateCarousel();

  track.querySelectorAll('.carousel-card').forEach(card => {
    card.addEventListener('click', () => {
      if (card.classList.contains('active')) {
        openCollectionModal(Number(card.dataset.index));
      } else {
        state.carouselIndex = Number(card.dataset.index);
        updateCarousel();
        restartAutoplay();
      }
    });
  });
}

function renderDots() {
  const dots = document.getElementById('carouselDots');
  dots.innerHTML = state.collections.map((_, i) =>
    `<button data-index="${i}" aria-label="Слайд ${i + 1}"></button>`
  ).join('');
  dots.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.carouselIndex = Number(btn.dataset.index);
      updateCarousel();
      restartAutoplay();
    });
  });
}

function updateCarousel() {
  const cards = document.querySelectorAll('.carousel-card');
  const n = cards.length;
  if (!n) return;
  const active = state.carouselIndex;

  cards.forEach((card, i) => {
    const diff = ((i - active) % n + n) % n;
    card.className = 'carousel-card';
    if (diff === 0) card.classList.add('active');
    else if (diff === 1 && n >= 2) card.classList.add('next');
    else if (diff === n - 1 && n >= 3) card.classList.add('prev');
    else if (diff === 2 && n >= 5) card.classList.add('next2');
    else if (diff === n - 2 && n >= 5) card.classList.add('prev2');
  });

  document.querySelectorAll('#carouselDots button').forEach((btn, i) => {
    btn.classList.toggle('active', i === active);
  });
}

function nextSlide() {
  if (!state.collections.length) return;
  state.carouselIndex = (state.carouselIndex + 1) % state.collections.length;
  updateCarousel();
}

function prevSlide() {
  if (!state.collections.length) return;
  state.carouselIndex = (state.carouselIndex - 1 + state.collections.length) % state.collections.length;
  updateCarousel();
}

function restartAutoplay() {
  clearInterval(state.carouselTimer);
  state.carouselTimer = setInterval(nextSlide, 4500);
}

function setupCarousel() {
  document.getElementById('carouselNext').addEventListener('click', () => { nextSlide(); restartAutoplay(); });
  document.getElementById('carouselPrev').addEventListener('click', () => { prevSlide(); restartAutoplay(); });
  restartAutoplay();
}

/* ---------- Бургер ---------- */

function setupBurger() {
  const btn = document.getElementById('burgerBtn');
  const nav = document.getElementById('mobileNav');
  btn.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

/* ---------- Категории ---------- */

function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  grid.innerHTML = CATEGORIES.map(cat => `
    <div class="category-card" data-category="${esc(cat.key)}" style="background:${esc(cat.gradient)}">
      <h3>${esc(cat.label)}</h3>
      <span>${esc(cat.desc)}</span>
    </div>
  `).join('');

  grid.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => openCategoryModal(card.dataset.category));
  });
}

/* ---------- Карта Leaflet ---------- */

function initMap() {
  const mapEl = document.getElementById('map');
  if (typeof L === 'undefined') {
    mapEl.innerHTML = '<div class="map-fallback">Карта временно недоступна (нужен интернет).</div>';
    return;
  }

  state.map = L.map('map').setView([55.7558, 37.6173], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(state.map);

  state.places.forEach(p => {
    if (p.lat == null || p.lng == null) return;
    const marker = L.marker([p.lat, p.lng]).addTo(state.map);
    marker.bindPopup(`
      <b>${esc(p.name)}</b><br>
      <small>${esc(p.address)}</small><br>
      <button type="button" onclick="openPlaceModal(${p.id})" style="margin-top:6px;padding:4px 10px;border:none;border-radius:6px;background:#5b6652;color:#fff;cursor:pointer;">
        Подробнее
      </button>
    `);
    state.markers.push(marker);
  });
}

/* ---------- Поиск ---------- */

function setupSearch() {
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  if (!input || !results) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      results.classList.remove('open');
      results.innerHTML = '';
      return;
    }

    const foundPlaces = state.places.filter(p =>
      p.name.toLowerCase().includes(q) || (p.categoryLabel || '').toLowerCase().includes(q)
    );
    const foundCols = state.collections.filter(c =>
      c.title.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q)
    );

    const html = [
      ...foundPlaces.map(p => `<div class="search-result-item" data-place="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.categoryLabel)} · ${esc(p.address)}</span></div>`),
      ...foundCols.map(c => `<div class="search-result-item" data-col="${state.collections.indexOf(c)}"><b>Подборка: ${esc(c.title)}</b><span>${esc(c.description)}</span></div>`)
    ].join('');

    results.innerHTML = html || '<div class="search-result-item"><span>Ничего не найдено</span></div>';
    results.classList.add('open');

    results.querySelectorAll('[data-place]').forEach(el => {
      el.addEventListener('click', () => {
        results.classList.remove('open');
        openPlaceModal(Number(el.dataset.place));
      });
    });
    results.querySelectorAll('[data-col]').forEach(el => {
      el.addEventListener('click', () => {
        results.classList.remove('open');
        openCollectionModal(Number(el.dataset.col));
      });
    });
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-bar')) results.classList.remove('open');
  });
}

/* ---------- Модалки ---------- */

function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function setupModals() {
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
}

function setupMoreButtons() {
  document.querySelectorAll('.more-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const info = INFO_TEXTS[btn.dataset.info];
      if (!info) return;
      document.getElementById('collectionModalContent').innerHTML = `
        <h2>${esc(info.title)}</h2>
        <p>${esc(info.body)}</p>
      `;
      openModal('collectionModal');
    });
  });
}

async function openPlaceModal(placeId) {
  const place = await getPlaceById(placeId);
  if (!place) return;
  const reviews = await getPlaceReviews(placeId);

  const content = document.getElementById('placeModalContent');
  content.innerHTML = `
    <div class="place-cover" style="background:${esc(place.gradient)}"></div>
    <p class="place-category">${esc(place.categoryLabel)}</p>
    <h2 style="margin:0 0 8px;">${esc(place.name)}</h2>
    <p>${esc(place.description)}</p>
    <p class="place-address">Адрес: ${esc(place.address)}</p>
    <p class="place-rating">Рейтинг: ${esc(place.rating)} ★ (${esc(reviews.length)} отзывов)</p>
    <h3>Отзывы</h3>
    <div class="reviews-list" id="reviewsList">
      ${reviews.length ? reviews.map(r => `<div class="review"><b>${esc(r.author)}</b><p>${esc(r.text)}</p></div>`).join('') : '<p>Пока нет отзывов.</p>'}
    </div>
    <form id="reviewForm">
      <textarea name="text" required placeholder="Поделитесь впечатлением..."></textarea>
      <button type="submit" class="btn-primary">Оставить отзыв</button>
    </form>
  `;

  document.getElementById('reviewForm').addEventListener('submit', async e => {
    e.preventDefault();
    const text = e.target.text.value.trim();
    if (!text) return;
    await addReview(placeId, text);
    openPlaceModal(placeId);
  });

  openModal('placeModal');
}

function openCollectionModal(index) {
  const col = state.collections[index];
  if (!col) return;
  document.getElementById('collectionModalContent').innerHTML = `
    <div class="place-cover" style="background:${esc(col.gradient)}"></div>
    <h2 style="margin:0 0 8px;">${esc(col.title)}</h2>
    <p>${esc(col.description)}</p>
    <p class="place-address">В подборке: ${esc(col.placesCount)} мест</p>
    <div class="reviews-list">
      ${state.places.slice(0, 4).map(p => `
        <div class="search-result-item" onclick="openPlaceModal(${p.id})">
          <b>${esc(p.name)}</b>
          <span>${esc(p.address)}</span>
        </div>
      `).join('')}
    </div>
  `;
  openModal('collectionModal');
}

function openCategoryModal(categoryKey) {
  const cat = CATEGORIES.find(c => c.key === categoryKey);
  const filtered = state.places.filter(p => p.category === categoryKey);
  document.getElementById('collectionModalContent').innerHTML = `
    <h2 style="margin:0 0 12px;">${esc(cat ? cat.label : 'Места')}</h2>
    <div class="reviews-list">
      ${filtered.length ? filtered.map(p => `
        <div class="search-result-item" onclick="openPlaceModal(${p.id})">
          <b>${esc(p.name)}</b>
          <span>${esc(p.address)} · ★ ${esc(p.rating)}</span>
        </div>
      `).join('') : '<p>В этой категории пока нет мест.</p>'}
    </div>
  `;
  openModal('collectionModal');
}

/* ---------- Авторизация ---------- */

function setupAuth() {
  const openBtn = document.getElementById('openAuthBtn');
  const profileBtn = document.getElementById('profileBtn');
  const mobileAuthBtn = document.getElementById('mobileAuthBtn');

  const triggerAuth = () => {
    const user = getUser();
    if (user) {
      if (confirm(`Вы вошли как ${user.name}. Выйти?`)) {
        clearToken();
        updateHeader();
      }
      return;
    }
    openModal('authModal');
  };

  openBtn.addEventListener('click', triggerAuth);
  profileBtn.addEventListener('click', triggerAuth);
  if (mobileAuthBtn) {
    mobileAuthBtn.addEventListener('click', () => {
      document.getElementById('mobileNav').classList.remove('open');
      triggerAuth();
    });
  }

  document.querySelectorAll('.auth-tabs button').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tabs button').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      document.getElementById('loginForm').hidden = !isLogin;
      document.getElementById('registerForm').hidden = isLogin;
    });
  });

  document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const res = await login(e.target.email.value.trim(), e.target.password.value);
    if (res && res.token) {
      setToken(res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      closeModal('authModal');
      updateHeader();
    } else {
      alert('Не удалось войти');
    }
  });

  document.getElementById('registerForm').addEventListener('submit', async e => {
    e.preventDefault();
    const res = await register(e.target.name.value.trim(), e.target.email.value.trim(), e.target.password.value);
    if (res && res.token) {
      setToken(res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      closeModal('authModal');
      updateHeader();
    } else {
      alert('Не удалось зарегистрироваться');
    }
  });
}

function updateHeader() {
  const user = getUser();
  const btn = document.getElementById('openAuthBtn');
  if (user) {
    btn.textContent = `${user.name} • Выйти`;
  } else {
    btn.innerHTML = 'Регистрация <span>•</span> Войти';
  }
}