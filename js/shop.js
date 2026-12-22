// Bathiya TX — Filtered Collection Page Logic (shop.html)

(function () {
  const { PRODUCTS } = window;
  const UI = window.BathiyaUI;
  if (!UI || !document.getElementById('shop-grid')) return;

  const CATEGORY_META = {
    all: {
      title: 'All Products',
      eyebrow: 'Full Boutique Collection',
      description: 'Browse every dress, teen tee, boys essential, and baby set curated by Bathiya TX.',
      image: 'assets/images/hero/hero-family-banner.jpg',
      imgPos: 'object-[60%_20%]',
    },
    ladies: {
      title: 'Ladies',
      eyebrow: 'Sizes M – XL',
      description: 'Breathable floral, smocked, and ruched midi dresses designed for warm Sri Lankan days.',
      image: 'assets/images/hero/hero-lady-offer.jpg',
      imgPos: 'object-[76%_12%]',
    },
    girls: {
      title: 'Teens',
      eyebrow: 'Age 10 – 14',
      description: 'Soft 180 GSM combed cotton graphic tees in vibrant coastal and pastel shades.',
      image: 'assets/images/hero/hero-girl-offer.jpg',
      imgPos: 'object-[76%_12%]',
    },
    boys: {
      title: 'Kids',
      eyebrow: 'Tees & Shorts',
      description: 'Durable everyday cotton tees and play-ready cargo shorts for active kids.',
      image: 'assets/images/hero/category-boys.jpg',
      imgPos: 'object-top',
    },
    baby: {
      title: 'Babies',
      eyebrow: 'Soft Cotton 2-Piece Sets',
      description: 'Gentle, adorable dungarees, polos, and shorts sets made for little ones.',
      image: 'assets/images/hero/category-baby.jpg',
      imgPos: 'object-top',
    },
  };

  const COLLECTION_META = {
    all: null,
    new: { title: 'New Arrivals', eyebrow: 'Just In', description: 'Freshly added styles across Women, Teens, Boys, and Baby.' },
    popular: { title: 'Popular Picks', eyebrow: 'Customer Favorites', description: 'Our most-loved dresses, graphic tees, and everyday sets.' },
    sale: { title: 'Limited Time Sales', eyebrow: 'Special Offers', description: 'Save on selected boutique favorites while stocks last.' },
  };

  const params = new URLSearchParams(window.location.search);
  const state = {
    category: CATEGORY_META[params.get('category')] ? params.get('category') : 'all',
    collection: COLLECTION_META[params.get('collection')] !== undefined ? params.get('collection') : 'all',
    sort: 'featured',
  };

  function updateURL() {
    const next = new URLSearchParams();
    if (state.category !== 'all') next.set('category', state.category);
    if (state.collection !== 'all') next.set('collection', state.collection);
    const qs = next.toString();
    history.replaceState(null, '', qs ? `shop.html?${qs}` : 'shop.html');
  }

  function getFilteredProducts() {
    let list = PRODUCTS.slice();

    if (state.category !== 'all') {
      list = list.filter((p) => p.category === state.category);
    }
    if (state.collection === 'new') {
      list = list.filter((p) => p.newArrival);
    } else if (state.collection === 'popular') {
      list = list.filter((p) => p.popular);
    } else if (state.collection === 'sale') {
      list = list.filter((p) => p.onSale);
    }

    switch (state.sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return list;
  }

  function updateBannerAndNav() {
    const catMeta = CATEGORY_META[state.category];
    const colMeta = COLLECTION_META[state.collection];

    const eyebrow = colMeta && state.category === 'all' ? colMeta.eyebrow : catMeta.eyebrow;
    const title = colMeta && state.category === 'all' ? colMeta.title : catMeta.title;
    const desc = colMeta && state.category === 'all' ? colMeta.description : catMeta.description;

    document.title = `${title} — Bathiya TX`;
    document.getElementById('shop-eyebrow').textContent = eyebrow;
    document.getElementById('shop-title').textContent = title;
    document.getElementById('shop-desc').textContent = desc;

    const img = document.getElementById('shop-banner-img');
    if (img) {
      img.src = catMeta.image;
      img.alt = title;
      img.className = `absolute inset-0 w-full h-full object-cover ${catMeta.imgPos}`;
    }

    // Highlight active navbar link
    document.querySelectorAll('[data-nav-category]').forEach((link) => {
      const isMatch = link.dataset.navCategory === state.category;
      link.classList.toggle('is-active', isMatch);
      link.classList.toggle('text-light-on-surface', isMatch);
      link.classList.toggle('text-light-on-surface-variant', !isMatch);
    });

    // Category filter chips
    document.querySelectorAll('[data-shop-cat]').forEach((btn) => {
      const active = btn.dataset.shopCat === state.category;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-grad-primary', active);
      btn.classList.toggle('text-light-on-primary', active);
      btn.classList.toggle('border-transparent', active);
      btn.classList.toggle('bg-light-surface-container-lowest', !active);
      btn.classList.toggle('text-light-on-surface-variant', !active);
      btn.classList.toggle('border-light-outline-variant/80', !active);
    });

    // Collection chips (All / New Arrivals / Popular Picks / Sales)
    document.querySelectorAll('[data-shop-col]').forEach((btn) => {
      const active = btn.dataset.shopCol === state.collection;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-grad-blush', active);
      btn.classList.toggle('text-light-on-primary-container', active);
      btn.classList.toggle('border-light-primary/30', active);
      btn.classList.toggle('bg-transparent', !active);
      btn.classList.toggle('text-light-on-surface-variant', !active);
      btn.classList.toggle('border-light-outline-variant/60', !active);
    });
  }

  function render() {
    updateBannerAndNav();
    const grid = document.getElementById('shop-grid');
    const countEl = document.getElementById('shop-count');
    const list = getFilteredProducts();

    if (countEl) {
      countEl.textContent = `Showing ${list.length} ${list.length === 1 ? 'item' : 'items'}`;
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-16 text-center bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant/60 flex flex-col items-center gap-3">
          <span class="material-symbols-outlined text-[40px] text-light-outline">checkroom</span>
          <p class="font-title text-title-lg text-light-on-surface">No items match this filter yet</p>
          <p class="font-body text-body-md text-light-on-surface-variant">Try clearing your collection filter to see more styles.</p>
          <button type="button" id="reset-filters-btn" class="bg-grad-primary text-light-on-primary px-6 py-2.5 rounded-full font-label text-label-lg mt-2">Show All Items</button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        state.collection = 'all';
        updateURL();
        render();
      });
      return;
    }

    grid.innerHTML = list.map(UI.createProductCard).join('');
  }

  // Bind controls
  document.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-shop-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.shopCat;
      updateURL();
      render();
      return;
    }

    const colBtn = e.target.closest('[data-shop-col]');
    if (colBtn) {
      state.collection = colBtn.dataset.shopCol;
      updateURL();
      render();
    }
  });

  document.getElementById('shop-sort')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    render();
  });

  render();
})();
