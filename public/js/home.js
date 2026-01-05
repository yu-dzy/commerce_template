(function () {
  const filtersEl = document.getElementById('filters');
  const gridEl = document.getElementById('grid');
  const favEl = document.getElementById('favorites');
  const statusEl = document.getElementById('status');

  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const pageLabel = document.getElementById('pageLabel');
  const applyBtn = document.getElementById('applyFilters');
  const clearBtn = document.getElementById('clearFilters');

  const state = {
    page: 1,
    brands: new Set(),
    types: new Set(),
    allowed: { brands: [], types: [] },
    totalPages: 1
  };

  function qs() {
    const p = new URLSearchParams();
    p.set('page', String(state.page));
    if (state.brands.size) p.set('brand', Array.from(state.brands).join(';'));
    if (state.types.size) p.set('type', Array.from(state.types).join(';'));
    return p.toString();
  }

  function setStatus(msg) {
    statusEl.textContent = msg || '';
  }

  function renderFilters() {
    const { brands, types } = state.allowed;

    function group(title, items, setRef, kind) {
      return `
        <div class="filter-group">
          <p class="filter-title">${title}</p>
          ${items.map(v => `
            <label class="checkbox">
              <input type="checkbox" data-kind="${kind}" value="${v}" ${setRef.has(v) ? 'checked' : ''} />
              <span>${v}</span>
            </label>
          `).join('')}
        </div>
      `;
    }

    filtersEl.innerHTML = `
      <div class="filters">
        ${group('Brand', brands, state.brands, 'brand')}
        ${group('Type', types, state.types, 'type')}
      </div>
    `;

    filtersEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const kind = e.target.dataset.kind;
        const val = e.target.value;
        const setRef = kind === 'brand' ? state.brands : state.types;

        if (e.target.checked) setRef.add(val);
        else setRef.delete(val);
      });
    });
  }

  function renderProducts(products) {
    gridEl.innerHTML = '';

    products.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card';

      card.innerHTML = `
        <img src="${p.imageUrl || ''}" alt="${p.name}" />
        <div class="meta">
          <div><strong>${p.name}</strong></div>
          <div class="small">${p.brand} · ${p.type}</div>
          <div class="price">$${Number(p.price).toFixed(2)}</div>
        </div>
      `;

      card.querySelector('img').addEventListener('click', () => {
        window.location.href = `/products/details/${p._id}`;
      });

      gridEl.appendChild(card);
    });
  }

  function setPager(page, totalPages) {
    pageLabel.textContent = totalPages === 0
      ? 'No results'
      : `Page ${page} of ${totalPages}`;

    prevBtn.disabled = page <= 1 || totalPages === 0;
    nextBtn.disabled = totalPages === 0 || page >= totalPages;
  }

  async function loadProducts() {
    setStatus('Loading products...');
    try {
      const data = await API.fetchJson(`/products?${qs()}`);

      if (data.meta && data.meta.code === 'NO_PRODUCTS') {
        // Show dedicated page for no-products per requirements
        window.location.href = data.meta.redirect || '/errors/no-products';
        return;
      }

      state.allowed = data.allowed || state.allowed;
      state.totalPages = data.pagination?.totalPages ?? 1;

      renderFilters();
      renderProducts(data.products || []);
      setPager(data.pagination.page, data.pagination.totalPages);

      setStatus('');
    } catch (err) {
      const redirect = API.pickRedirect(err);
      if (redirect) window.location.href = redirect;

      setStatus(`[${err.status}] ${err.message}`);
      console.error(err);
    }
  }

  async function loadFavorites() {
    try {
      const data = await API.fetchJson('/favorites');
      favEl.innerHTML = '';

      if (!data.favorites.length) {
        favEl.innerHTML = '<p class="small">No favorites yet. Open a product and click Favorite.</p>';
        return;
      }

      data.favorites.forEach(p => {
        const row = document.createElement('div');
        row.className = 'fav-item';
        row.innerHTML = `
          <div style="display:grid;gap:2px;">
            <span class="name">${p.name}</span>
            <span class="mini">${p.brand} · ${p.type}</span>
          </div>
          <button class="btn btn-secondary">Unfavorite</button>
        `;

        row.querySelector('.name').addEventListener('click', () => {
          window.location.href = `/products/details/${p._id}`;
        });

        row.querySelector('button').addEventListener('click', async () => {
          try {
            await API.fetchJson(`/favorites/${p._id}`, { method: 'DELETE' });
            await loadFavorites();
          } catch (err) {
            const redirect = API.pickRedirect(err);
            if (redirect) window.location.href = redirect;
            setStatus(`[${err.status}] ${err.message}`);
          }
        });

        favEl.appendChild(row);
      });
    } catch (err) {
      console.error(err);
    }
  }

  prevBtn.addEventListener('click', () => {
    if (state.page > 1) {
      state.page--;
      loadProducts();
    }
  });

  nextBtn.addEventListener('click', () => {
    state.page++;
    loadProducts();
  });

  applyBtn.addEventListener('click', () => {
    state.page = 1;
    loadProducts();
  });

  clearBtn.addEventListener('click', () => {
    state.page = 1;
    state.brands.clear();
    state.types.clear();
    loadProducts();
  });

  // Initial load: fetch page 1, then favorites
  (async () => {
    // We need allowed filters; easiest: loadProducts once which returns allowed lists
    await loadProducts();
    await loadFavorites();
  })();
})();
