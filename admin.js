/* ============================================================
   Логика админ-панели «Локали»
   ============================================================ */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', async () => {
  setupTabs();
  await loadStats();
  await loadPlaces();
  await loadCollections();
  await loadReviews();

  document.getElementById('addCollectionForm').addEventListener('submit', async e => {
    e.preventDefault();
    const title = e.target.title.value.trim();
    const description = e.target.description.value.trim();
    if (!title) return;

    const created = await request('/collections', {
      method: 'POST',
      body: JSON.stringify({ title, description })
    });
    if (!created) {
      MOCK_COLLECTIONS.push({ id: Date.now(), title, description, placesCount: 0, gradient: 'linear-gradient(135deg,#c8b89a,#8a7a5a)' });
    }
    e.target.reset();
    await loadCollections();
  });
});

function setupTabs() {
  document.querySelectorAll('.admin-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.panel).classList.add('active');
    });
  });
}

async function loadStats() {
  const s = await getStats();
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><span>Пользователи</span><strong>${esc(s.users)}</strong></div>
    <div class="stat-card"><span>Заведения</span><strong>${esc(s.places)}</strong></div>
    <div class="stat-card"><span>Просмотры</span><strong>${esc(s.views)}</strong></div>
    <div class="stat-card"><span>Отзывы</span><strong>${esc(s.reviews)}</strong></div>
  `;
  document.getElementById('activityList').innerHTML = (s.activity || [])
    .map(a => `<div class="review"><b>${esc(a.date)}</b><p>${esc(a.text)}</p></div>`).join('');
}

async function loadPlaces() {
  const places = await getPlaces();
  const tbody = document.getElementById('placesTableBody');
  tbody.innerHTML = places.map(p => `
    <tr>
      <td>${esc(p.name)}</td>
      <td>${esc(p.categoryLabel)}</td>
      <td>${esc(p.address)}</td>
      <td><span class="badge ${esc(p.status)}">${esc(p.status)}</span></td>
      <td>
        <button class="btn-sm" onclick="changePlaceStatus(${p.id}, 'approved')">Одобрить</button>
        <button class="btn-sm danger" onclick="changePlaceStatus(${p.id}, 'rejected')">Отклонить</button>
      </td>
    </tr>
  `).join('');
}

async function changePlaceStatus(id, status) {
  await moderatePlace(id, status);
  await loadPlaces();
  await loadStats();
}

async function loadCollections() {
  const cols = await getCollections();
  document.getElementById('collectionsList').innerHTML = cols.map(c => `
    <div class="review">
      <b>${esc(c.title)} (${esc(c.placesCount)} мест)</b>
      <p>${esc(c.description)}</p>
    </div>
  `).join('');
}

async function loadReviews() {
  const places = await getPlaces();
  const container = document.getElementById('reviewsAdminList');
  let all = [];
  for (const p of places) {
    const revs = await getPlaceReviews(p.id);
    all = all.concat(revs.map(r => ({ ...r, placeName: p.name })));
  }
  container.innerHTML = all.length ? all.map(r => `
    <div class="review">
      <b>${esc(r.author)} — ${esc(r.placeName)} <span class="badge ${esc(r.status || 'approved')}">${esc(r.status || 'approved')}</span></b>
      <p>${esc(r.text)}</p>
      <div style="margin-top:8px;">
        <button class="btn-sm" onclick="changeReviewStatus(${r.id}, 'approved')">Одобрить</button>
        <button class="btn-sm secondary" onclick="changeReviewStatus(${r.id}, 'hidden')">Скрыть</button>
      </div>
    </div>
  `).join('') : '<p>Отзывов пока нет.</p>';
}

async function changeReviewStatus(id, status) {
  await moderateReview(id, status);
  await loadReviews();
  await loadStats();
}