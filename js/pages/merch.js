// Parama ir atributika (filtrai saugomi nuorodoje, todėl jais galima pasidalinti)
import { api } from '../api.js?v=14';
import { esc, $, $$, icon, toast, plural } from '../app.js?v=14';

const eur = n => n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

const CATEGORIES = ['Visi', 'Apranga', 'Puodeliai', 'Maišeliai', 'Lipdukai'];
const DEF = () => ({
  q: '',
  category: 'Visi',
  inStockOnly: false,
  sort: 'featured' // 'featured' | 'price-asc' | 'price-desc'
});

function readUrl() {
  const F = DEF();
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (q.get('q')) F.q = q.get('q');
  if (q.get('kategorija') && CATEGORIES.includes(q.get('kategorija'))) F.category = q.get('kategorija');
  if (q.get('sandelyje') === '1') F.inStockOnly = true;
  if (['featured', 'price-asc', 'price-desc'].includes(q.get('rikiuoti'))) F.sort = q.get('rikiuoti');
  return F;
}

function writeUrl(F) {
  const q = new URLSearchParams();
  if (F.q) q.set('q', F.q);
  if (F.category && F.category !== 'Visi') q.set('kategorija', F.category);
  if (F.inStockOnly) q.set('sandelyje', '1');
  if (F.sort !== 'featured') q.set('rikiuoti', F.sort);
  const s = q.toString();
  const baseHash = location.hash.split('?')[0] || '#/parama';
  history.replaceState(null, '', `${baseHash}${s ? '?' + s : ''}`);
}

function filterMerch(items, F) {
  const needle = F.q.trim().toLowerCase();
  const list = items.filter(item => {
    if (F.category !== 'Visi' && item.category !== F.category) return false;
    if (F.inStockOnly && !item.inStock) return false;
    if (needle) {
      const hay = [item.title, item.category, item.summary].join(' ').toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  if (F.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (F.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  return list;
}

function merchCard(item) {
  return `
    <article class="card merch-card">
      <div class="merch-media">
        <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">
      </div>
      <div class="merch-body">
        <div class="row between">
          <span class="sub small">${esc(item.category)}</span>
          <strong class="merch-price">${eur(item.price)}</strong>
        </div>
        <h3 class="merch-title">${esc(item.title)}</h3>
        <p class="sub small">${esc(item.summary)}</p>
        <div class="row between merch-actions">
          <span class="stock-pill ${item.inStock ? 'ok' : 'out'}">
            ${item.inStock ? `Liko ${item.stock} vnt.` : 'Šiuo metu neturime'}
          </span>
          ${item.inStock ? `<button type="button" class="btn primary" data-buy="${esc(item.id)}">Į krepšelį</button>` : ''}
        </div>
      </div>
    </article>
  `;
}

export async function render(box) {
  const F = readUrl();
  const u = api.user;
  const FAUNER_MERCH = (await api.listMerch()).map(m => ({ ...m, price: Number(m.price), inStock: m.stock > 0 }));

  box.innerHTML = `
    <div class="search-layout merch-page">
      <aside class="filters panel" id="filters">
        <div class="f-head">
          <button type="button" class="icon-btn only-mobile" data-close aria-label="Uždaryti">${icon('x')}</button>
          <h3>Atributikos filtrai</h3>
          <button type="button" class="link" data-clear>Išvalyti</button>
        </div>

        <label class="switch">
          <span>Tik turima sandėlyje</span>
          <input type="checkbox" id="stock" ${F.inStockOnly ? 'checked' : ''}><i></i>
        </label>

        <div class="panel soft-callout">
          <strong>50% uždarbio keliaus paremti prieglaudoms</strong>
          <p class="sub small">Visą atributiką parduoda pats „Fauner“ puslapis. Pusė uždarbio skiriama prieglaudų rėmimui.</p>
        </div>

        <button type="button" class="btn primary block only-mobile" data-show>Rodyti</button>
      </aside>

      <section>
        <p class="sub hello">${u ? `Ačiū, kad padedi, ${esc((u.name || '').split(' ')[0] || u.shelter_name)}` : 'Palaikyk „Fauner“ veiklą įsigydamas atributiką'}</p>

        <div class="panel support-banner soon">
          <div class="support-top">
            <img src="./js/art/Puffy_support.GIF" alt="" class="support-gif">
            <div class="support-info">
              <span class="support-eyebrow">${icon('paw')} Parama „Fauner“ ir prieglaudoms</span>
              <h1 class="support-title">Jau greitai</h1>
              <p class="sub small">Ruošiame galimybę paremti „Fauner“ veiklą ir pasirinktą prieglaudą tiesiogiai. Kol kas gali padėti įsigydamas atributiką, kai ji vėl bus sandėlyje.</p>
            </div>
          </div>
        </div>

        <!-- 2. ATTRIBUTIKA (50% uždarbio keliaus paremti prieglaudoms) -->
        <div class="merch-section-head">
          <div>
            <h2>„Fauner“ atributika</h2>
            <p class="sub small">50% uždarbio keliaus paremti prieglaudoms</p>
          </div>
          <button type="button" class="btn ghost" id="copy-link">${icon('share')} Kopijuoti nuorodą</button>
        </div>

        <div class="searchbar">
          <label class="search-input">
            ${icon('search')}
            <input type="search" id="q" placeholder="Ieškoti atributikos (pvz., džemperis, puodelis)" value="${esc(F.q)}">
          </label>
          <button class="icon-btn dark only-mobile" id="open-filters" aria-label="Filtrai">
            ${icon('sliders')}<span class="badge" id="fcount" hidden></span>
          </button>
        </div>

        <div class="pills quick" id="cat-pills">
          ${CATEGORIES.map(c => `<button type="button" class="pill ${F.category === c ? 'on' : ''}" data-v="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>

        <div class="row between result-head">
          <b id="count"></b>
          <select id="sort" class="select-plain" aria-label="Rikiuoti">
            <option value="featured">Rekomenduojami</option>
            <option value="price-asc">Kaina: nuo mažiausios</option>
            <option value="price-desc">Kaina: nuo didžiausios</option>
          </select>
        </div>

        <div class="grid" id="grid"></div>

      </section>
    </div>
  `;

  const grid = $('#grid', box);
  const filters = $('#filters', box);
  $('#sort', box).value = F.sort;

  function draw() {
    const filtered = filterMerch(FAUNER_MERCH, F);
    $('#count', box).textContent = `Rasta: ${plural(filtered.length, 'prekė', 'prekės', 'prekių')}`;

    grid.innerHTML = filtered.length
      ? filtered.map(merchCard).join('')
      : `<div class="empty"><p>Pagal pasirinktus filtrus atributikos nerasta.</p><button type="button" class="btn ghost" data-clear>Išvalyti filtrus</button></div>`;

    $$('[data-clear]', grid).forEach(b => (b.onclick = clear));
    $$('[data-buy]', grid).forEach(btn => {
      btn.onclick = () => {
        const chosen = FAUNER_MERCH.find(x => x.id === btn.dataset.buy);
        if (!chosen) return;
        toast(`Pridėta į krepšelį: ${chosen.title}`);
      };
    });

    const activeCount = (F.category !== 'Visi' ? 1 : 0) + (F.inStockOnly ? 1 : 0);
    const badge = $('#fcount', box);
    badge.hidden = !activeCount;
    badge.textContent = activeCount;

    $$('#cat-pills .pill', box).forEach(b => b.classList.toggle('on', b.dataset.v === F.category));
    $('[data-show]', filters).textContent = `Rodyti ${filtered.length}`;
    writeUrl(F);
  }

  function clear() {
    Object.assign(F, DEF());
    $('#q', box).value = '';
    $('#stock', box).checked = false;
    $('#sort', box).value = 'featured';
    draw();
  }

  $('#q', box).oninput = e => { F.q = e.target.value; draw(); };
  $('#sort', box).onchange = e => { F.sort = e.target.value; draw(); };
  $('#stock', box).onchange = e => { F.inStockOnly = e.target.checked; draw(); };
  $$('[data-clear]', filters).forEach(b => (b.onclick = clear));
  $('[data-show]', filters).onclick = () => filters.classList.remove('open');
  $('[data-close]', filters).onclick = () => filters.classList.remove('open');
  $('#open-filters', box).onclick = () => filters.classList.add('open');

  $$('#cat-pills .pill', box).forEach(b => {
    b.onclick = () => {
      F.category = b.dataset.v;
      draw();
    };
  });

  $('#copy-link', box).onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Nuoroda nukopijuota!');
    } catch (_) {
      toast('Nepavyko nukopijuoti nuorodos', 'err');
    }
  };

  draw();
}