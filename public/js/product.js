(function () {
  const productContainer = document.getElementById('productContainer');
  const favBtn = document.getElementById('favBtn');
  const statusEl = document.getElementById('productStatus');
  const sameBrandRow = document.getElementById('sameBrandRow');
  const favoritesEl = document.getElementById('favorites');

  function setStatus(msg) {
    statusEl.textContent = msg || '';
  }

  function getProductId() {
    // /products/details/:productId
    const parts = window.location.pathname.split('/').filter(Boolean);
    return parts[parts.length - 1];
  }

  async function loadFavorites() {
    try {
      const data = await API.fetchJson('/favorites');
      favoritesEl.innerHTML = '';

      if (!data.favorites.length) {
        favoritesEl.innerHTML = '<p class="small">No favorites yet.</p>';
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
            // If this page is the same product, update button label too
            if (String(p._id) === String(productId)) {
              currentProduct.isFavorited = false;
              favBtn.textContent = 'Favorite';
            }
          } catch (err) {
            const redirect = API.pickRedirect(err);
            if (redirect) window.location.href = redirect;
            setStatus(`[${err.status}] ${err.message}`);
          }
        });

        favoritesEl.appendChild(row);
      });
    } catch (err) {
      console.error(err);
    }
  }

  let productId = null;
  let currentProduct = null;

  function renderProduct(p) {
    productContainer.innerHTML = `
      <img src="${p.imageUrl || ''}" alt="${p.name}" />
      <div>
        <h2>${p.name}</h2>
        <p><strong>Brand:</strong> ${p.brand}</p>
        <p><strong>Type:</strong> ${p.type}</p>
        <p><strong>Price:</strong> $${Number(p.price).toFixed(2)}</p>
        <p>${p.description || ''}</p>
      </div>
    `;

    favBtn.textContent = p.isFavorited ? 'Unfavorite' : 'Favorite';
  }

  function renderSameBrand(items) {
    sameBrandRow.innerHTML = '';
    if (!items.length) {
      sameBrandRow.innerHTML = '<p class="small">No other products from this brand.</p>';
      return;
    }

    items.forEach(p => {
      const card = document.createElement('div');
      card.className = 'row-card';
      card.innerHTML = `
        <img src="${p.imageUrl || ''}" alt="${p.name}" />
        <div>${p.name}</div>
      `;
      card.addEventListener('click', () => {
        window.location.href = `/products/details/${p._id}`;
      });
      sameBrandRow.appendChild(card);
    });
  }

  async function loadProduct() {
    setStatus('Loading product...');
    try {
      const data = await API.fetchJson(`/products/${productId}`);
      currentProduct = data.product;
      renderProduct(currentProduct);
      setStatus('');
    } catch (err) {
      const redirect = API.pickRedirect(err) || '/errors/product-doesnt-exist';
      window.location.href = redirect;
    }
  }

  async function loadSameBrand() {
    try {
      const data = await API.fetchJson(`/products/${productId}/same-brand`);
      renderSameBrand(data.sameBrand || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function toggleFavorite() {
    if (!currentProduct) return;

    try {
      if (currentProduct.isFavorited) {
        await API.fetchJson(`/favorites/${productId}`, { method: 'DELETE' });
        currentProduct.isFavorited = false;
        favBtn.textContent = 'Favorite';
      } else {
        await API.fetchJson(`/favorites/${productId}`, { method: 'POST' });
        currentProduct.isFavorited = true;
        favBtn.textContent = 'Unfavorite';
      }
      await loadFavorites();
    } catch (err) {
      const redirect = API.pickRedirect(err);
      if (redirect) window.location.href = redirect;
      setStatus(`[${err.status}] ${err.message}`);
    }
  }

  favBtn.addEventListener('click', toggleFavorite);

  (async () => {
    productId = getProductId();
    await loadProduct();
    await loadSameBrand();
    await loadFavorites();
  })();
})();
