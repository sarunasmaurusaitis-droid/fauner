// Parama ir atributika (filtrai saugomi nuorodoje, todėl jais galima pasidalinti)
import { api } from '../api.js?v=13';
import { esc, $, $$, icon, toast, plural } from '../app.js?v=13';
import { combo } from '../ui.js?v=13';

const eur = n => n.toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

const CATEGORIES = ['Visi', 'Apranga', 'Puodeliai', 'Maišeliai', 'Lipdukai'];
const SHELTERS = ['Kauno letenėlė', 'Vilniaus širdis', 'Klaipėdos uostas', 'Šiaulių letena', 'Panevėžio draugai'];
const SUPPORT_AMOUNTS = [5, 10, 20, 50];

// Fauner surinkta suma puslapio palaikymui
const PAGE_FUND = {
  raised: 640,
  goal: 1000
};


  // Tik Fauner parduodama atributika (50 % uždarbio keliauja paremti prieglaudoms)
const FAUNER_MERCH = [
  {
    id: 'fm-1',
    title: '„Fauner“ marškinėliai',
    category: 'Apranga',
    price: 38,
    inStock: true,
    badge: '50% uždarbio keliaus paremti prieglaudoms',
    summary: 'Jaukus kasdienis džemperis su „Fauner“ simbolika.',
    image: './js/art/hoodie.jpeg'
  },
  {
    id: 'fm-2',
    title: '„Fauner“ keraminis puodelis',
    category: 'Puodeliai',
    price: 14,
    inStock: true,
    badge: '50% uždarbio keliaus paremti prieglaudoms',
    summary: 'Patogus puodelis rytinei kavai ar arbatai.',
    image: './js/art/mug.jpg'
  },
  {
    id: 'fm-3',
    title: '„Fauner“ drobinis pirkinių maišelis',
    category: 'Maišeliai',
    price: 12,
    inStock: true,
    badge: '50% uždarbio keliaus paremti prieglaudoms',
    summary: 'Tvirtas daugkartinis krepšys su „Fauner“ logotipu.',
    image: './js/art/bag.jpg'
  },
  {
    id: 'fm-4',
    title: '„Fauner“ lipdukų rinkinys',
    category: 'Lipdukai',
    price: 6,
    inStock: false,
    badge: '50% uždarbio keliaus paremti prieglaudoms',
    summary: 'Atsparūs drėgmei lipdukai nešiojamam kompiuteriui ar gertuvei.',
    image: './js/art/sticker.jpg'
  }
];

const DEF = () => ({
  q: '',
  category: 'Visi',
  inStockOnly: false,
  sort: 'featured', // 'featured' | 'price-asc' | 'price-desc'
  selectedShelter: '',
  pageSupportAmount: 10,
  shelterAmount: 15
});

function readUrl() {
  const F = DEF();
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (q.get('q')) F.q = q.get('q');
  if (q.get('kategorija') && CATEGORIES.includes(q.get('kategorija'))) F.category = q.get('kategorija');
  if (q.get('sandelyje') === '1') F.inStockOnly = true;
  if (['featured', 'price-asc', 'price-desc'].includes(q.get('rikiuoti'))) F.sort = q.get('rikiuoti');
  if (q.get('prieglauda') && SHELTERS.includes(q.get('prieglauda'))) F.selectedShelter = q.get('prieglauda');
  return F;
}

function writeUrl(F) {
  const q = new URLSearchParams();
  if (F.q) q.set('q', F.q);
  if (F.category && F.category !== 'Visi') q.set('kategorija', F.category);
  if (F.inStockOnly) q.set('sandelyje', '1');
  if (F.sort !== 'featured') q.set('rikiuoti', F.sort);
  if (F.selectedShelter) q.set('prieglauda', F.selectedShelter);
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
      const hay = [item.title, item.category, item.summary, item.badge].join(' ').toLowerCase();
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
            ${item.inStock ? 'Yra sandėlyje' : 'Išparduota'}
          </span>
          <button type="button" class="btn primary" data-buy="${esc(item.id)}" ${!item.inStock ? 'disabled' : ''}>
            Į krepšelį
          </button>
        </div>
      </div>
    </article>
  `;
}

export async function render(box) {
  const F = readUrl();
  const u = api.user;
  let raisedTotal = PAGE_FUND.raised;

  const pct = () => Math.min(100, Math.round((raisedTotal / PAGE_FUND.goal) * 100));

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
        <p class="sub hello">${u ? `Ačiū, kad padedi, ${esc((u.name || '').split(' ')[0] || u.shelter_name)}` : 'Palaikyk „Fauner“ veiklą, įsigyk atributikos arba tiesiog paremk prieglaudą'}</p>

        <!-- 1. VIRŠUS: GIF + puslapio rėmimo juosta ir surinkta suma -->
        <div class="panel support-banner">
          <div class="support-top">
            <img src="./js/art/Puffy_support.GIF" alt="Žaismingas gyvūnėlis" class="support-gif">
            <div class="support-info">
              <span class="support-eyebrow">${icon('paw')} Palaikyk „Fauner“ puslapį</span>
              <h1 class="support-title">Surinkta: <span id="raised-amount">${eur(raisedTotal)}</span> <span class="sub small">iš ${eur(PAGE_FUND.goal)} tikslo</span></h1>
              <div class="support-bar" aria-hidden="true">
                <div class="support-bar-fill" id="raised-bar" style="width:${pct()}%"></div>
              </div>
              <p class="sub small">Tai padeda išlaikyti puslapio veikimą, serverius ir toliau nemokamai padėti gyvūnams rasti namus.</p>
            </div>
          </div>

          <div class="support-actions">
            <div class="pills" id="support-presets">
              ${SUPPORT_AMOUNTS.map(amt => `<button type="button" class="pill ${F.pageSupportAmount === amt ? 'on' : ''}" data-amt="${amt}">${amt} €</button>`).join('')}
            </div>
            <div class="row gap wrap support-custom-row">
              <input type="number" min="1" step="1" class="input support-input" id="support-custom" value="${esc(F.pageSupportAmount)}" aria-label="Rėmimo suma eurais">
              <button type="button" class="btn primary" id="support-send">${icon('heart')} Paremti puslapį</button>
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

        <!-- 3. TIESIOGINĖ PARAMA PRIEGLAUDAI -->
        <div class="panel direct-shelter-box">
          <h2>Nori tiesiog paremti prieglaudą?</h2>
          <p class="sub small">Jei nenori pirkti atributikos, pasirink prieglaudą ir skirk paramą tiesiogiai jai.</p>
          <div class="direct-shelter-grid">
            <div id="shelter-select"></div>
            <input type="number" min="1" step="1" class="input support-input" id="shelter-amt" value="${esc(F.shelterAmount)}" aria-label="Paramos prieglaudai suma eurais">
            <button type="button" class="btn primary" id="shelter-send">${icon('heart')} Paremti prieglaudą</button>
          </div>
        </div>
      </section>
    </div>
  `;

  const grid = $('#grid', box);
  const filters = $('#filters', box);
  $('#sort', box).value = F.sort;

  combo($('#shelter-select', box), {
    options: SHELTERS,
    value: F.selectedShelter ? [F.selectedShelter] : [],
    multi: false,
    allLabel: 'Pasirinkite prieglaudą',
    onChange: v => {
      F.selectedShelter = Array.isArray(v) ? (v[0] || '') : (v || '');
      writeUrl(F);
    }
  });

  function updateRaisedUi() {
    $('#raised-amount', box).textContent = `${eur(raisedTotal)}`;
    $('#raised-bar', box).style.width = `${pct()}%`;
  }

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
        toast(`Pridėta į krepšelį: ${chosen.title} (50% uždarbio keliaus paremti prieglaudoms)`);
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
    const keepSupport = F.pageSupportAmount;
    const keepShelter = F.selectedShelter;
    const keepShelterAmt = F.shelterAmount;
    Object.assign(F, DEF(), {
      pageSupportAmount: keepSupport,
      selectedShelter: keepShelter,
      shelterAmount: keepShelterAmt
    });
    $('#q', box).value = '';
    $('#stock', box).checked = false;
    $('#sort', box).value = 'featured';
    draw();
  }

  $$('#support-presets .pill', box).forEach(btn => {
    btn.onclick = () => {
      const amt = Number(btn.dataset.amt);
      F.pageSupportAmount = amt;
      $('#support-custom', box).value = amt;
      $$('#support-presets .pill', box).forEach(p => p.classList.toggle('on', Number(p.dataset.amt) === amt));
    };
  });

  $('#support-custom', box).oninput = e => {
    const val = Math.max(1, Number(e.target.value) || 0);
    F.pageSupportAmount = val;
    $$('#support-presets .pill', box).forEach(p => p.classList.toggle('on', Number(p.dataset.amt) === val));
  };

  $('#support-send', box).onclick = () => {
    const amt = Math.max(1, Number($('#support-custom', box).value) || 0);
    if (!amt) return toast('Įvesk teigiamą sumą', 'err');
    raisedTotal += amt;
    updateRaisedUi();
    toast(`Ačiū! Surinkta suma atnaujinta (+${eur(amt)})`);
  };

  $('#shelter-amt', box).oninput = e => {
    F.shelterAmount = Math.max(1, Number(e.target.value) || 0);
  };

  $('#shelter-send', box).onclick = () => {
    const amt = Math.max(1, Number($('#shelter-amt', box).value) || 0);
    if (!F.selectedShelter) return toast('Pirma pasirink prieglaudą', 'err');
    if (!amt) return toast('Įvesk teigiamą paramos sumą', 'err');
    toast(`Parama (${eur(amt)}) skirta prieglaudai „${F.selectedShelter}“!`);
  };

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