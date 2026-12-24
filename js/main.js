// Bathiya TX — Shared UI logic (bag w/ localStorage, product cards, quick view, search, home sections)

(function () {
  const { STORE_CONFIG, CATEGORIES, PRODUCTS } = window;
  const BAG_STORAGE_KEY = 'bathiya_tx_bag_v1';

  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveBag(bag) {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }

  const state = {
    activeCategory: 'all',
    bag: loadBag(),
    toastTimer: null,
    qvProduct: null,
    qvSelectedSize: null,
  };

  const formatLKR = (amount) =>
    `${STORE_CONFIG.currency} ${Number(amount).toLocaleString('en-LK')}`;

  // -------------------------------------------------------------------------
  // Product Card Template (clean & minimal: image, name, price, button)
  // Optional options.ribbon adds a decorative satin bow ribbon on top edge.
  // -------------------------------------------------------------------------
  function createProductCard(product, options = {}) {
    const hasRibbon = Boolean(options && typeof options === 'object' && options.ribbon);
    const ribbonHtml = hasRibbon
      ? `<div aria-hidden="true" class="pointer-events-none select-none relative w-full h-0 z-20 flex items-center justify-center">
           <img src="${options.ribbon}" alt="" class="w-full max-w-none h-auto -translate-y-[2%] drop-shadow-[0_4px_8px_rgba(70,39,47,0.22)]">
         </div>`
      : '';

    return `
      <article class="card-refined relative bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant/60 overflow-hidden flex flex-col justify-between h-full">
        <div>
          <a href="product.html?id=${product.id}" class="group block w-full aspect-[3/4] bg-warm-cream overflow-hidden relative text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
            <img src="${product.image}" alt="${product.name}" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          </a>
          ${ribbonHtml}
          <div class="${hasRibbon ? 'px-3 pt-5 pb-3 sm:px-4 sm:pt-6 sm:pb-4' : 'p-3 sm:p-4'} flex flex-col gap-1">
            <a href="product.html?id=${product.id}" class="text-left font-title text-[16px] leading-[20px] sm:text-[20px] sm:leading-[24px] text-light-on-surface hover:text-light-primary transition-colors">
              ${product.name}
            </a>
            <p class="font-label text-[13px] sm:text-[14px] text-light-primary tabular-nums font-semibold pt-0.5">${formatLKR(product.price)}</p>
          </div>
        </div>
        <div class="px-3 pb-3 sm:px-4 sm:pb-4">
          <button type="button" data-add-id="${product.id}" class="bg-grad-card-btn w-full inline-flex items-center justify-center gap-1.5 text-light-on-primary-container border border-light-outline-variant/50 py-2 px-3 sm:py-2.5 sm:px-4 rounded-full font-label text-[12px] sm:text-label-lg">
            <span class="material-symbols-outlined text-[15px] sm:text-[16px]" aria-hidden="true">shopping_bag</span>
            <span>Add to Bag</span>
          </button>
        </div>
      </article>
    `;
  }

  // Expose reusable helpers for shop.js
  window.BathiyaUI = {
    createProductCard,
    formatLKR,
    openQuickView,
    addToBag,
    showToast,
  };

  // -------------------------------------------------------------------------
  // Home Page Sections (rendered only when target containers exist)
  // -------------------------------------------------------------------------
  function renderCategories() {
    const grid = document.getElementById('category-grid');
    if (!grid) return;
    grid.innerHTML = CATEGORIES.map(
      (cat) => `
        <a href="shop.html?category=${cat.id}" class="group relative aspect-[3/4] w-[46vw] min-w-[155px] max-w-[260px] shrink-0 snap-start lg:w-full lg:min-w-0 lg:max-w-none lg:shrink overflow-hidden rounded-2xl border border-light-outline-variant/60 text-left card-refined focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary block">
          <img src="${cat.image}" alt="${cat.alt}" loading="lazy" class="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]">
          <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t ${cat.overlayClass}"></div>
          <div class="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-end items-start">
            <div class="w-full flex items-end justify-between gap-2">
              <h3 class="font-headline text-[22px] sm:text-[28px] leading-[26px] sm:leading-[30px] text-white font-semibold">${cat.title}</h3>
              <span class="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-grad-blush text-light-on-primary-container shrink-0 transition-transform duration-300 group-hover:translate-x-0.5">
                <span class="material-symbols-outlined text-[15px] sm:text-[17px]" aria-hidden="true">arrow_forward</span>
              </span>
            </div>
          </div>
        </a>
      `
    ).join('');
  }

  function renderNewArrivals() {
    const grid = document.getElementById('new-arrivals-grid');
    if (!grid) return;
    const items = PRODUCTS.filter((p) => p.newArrival).slice(0, 4);
    grid.innerHTML = items.map((p) => createProductCard(p)).join('');
  }

  function renderPopularPicks() {
    const grid = document.getElementById('popular-picks-grid');
    if (!grid) return;
    const items = PRODUCTS.filter((p) => p.popular).slice(0, 4);
    grid.innerHTML = items.map(createProductCard).join('');
  }

  function renderSalesEdit() {
    const grid = document.getElementById('sales-grid');
    if (!grid) return;
    const items = PRODUCTS.filter((p) => p.onSale).slice(0, 4);
    grid.innerHTML = items.map(createProductCard).join('');
  }

  function renderKidsEdit() {
    const grid = document.getElementById('kids-edit-grid');
    if (!grid) return;
    const items = PRODUCTS.filter((p) => p.kidsEdit).slice(0, 4);
    grid.innerHTML = items.map(createProductCard).join('');
  }

  // -------------------------------------------------------------------------
  // Toast
  // -------------------------------------------------------------------------
  function showToast(message) {
    const toast = document.getElementById('bag-toast');
    const toastText = document.getElementById('bag-toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // -------------------------------------------------------------------------
  // Shopping Bag (persisted in localStorage)
  // -------------------------------------------------------------------------
  function addToBag(productId, size) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const chosenSize = size || product.sizes[0] || 'Free Size';
    const existing = state.bag.find(
      (item) => item.id === product.id && item.size === chosenSize
    );

    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: chosenSize,
        qty: 1,
      });
    }

    saveBag(state.bag);
    updateBagUI();
    showToast(`${product.name} (${chosenSize}) added to bag`);
  }

  function updateBagQty(index, delta) {
    const item = state.bag[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.bag.splice(index, 1);
    saveBag(state.bag);
    updateBagUI();
  }

  function updateBagUI() {
    const totalItems = state.bag.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = state.bag.reduce((sum, i) => sum + i.price * i.qty, 0);

    const badgeText = document.getElementById('bag-count-text');
    const drawerCount = document.getElementById('bag-drawer-count');
    const subtotalEl = document.getElementById('bag-subtotal');
    const itemsEl = document.getElementById('bag-items');
    const shipText = document.getElementById('free-shipping-text');
    const shipBar = document.getElementById('free-shipping-bar');
    const waBtn = document.getElementById('bag-whatsapp-btn');

    if (badgeText) badgeText.textContent = String(totalItems);
    if (drawerCount) drawerCount.textContent = String(totalItems);
    if (subtotalEl) subtotalEl.textContent = formatLKR(subtotal);

    if (shipText && shipBar) {
      const threshold = STORE_CONFIG.freeDeliveryThreshold;
      const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
      shipBar.style.width = `${pct}%`;
      if (subtotal >= threshold) {
        shipText.textContent = 'You unlocked free islandwide delivery!';
      } else {
        const remaining = threshold - subtotal;
        shipText.textContent = `Add ${formatLKR(remaining)} more for free islandwide delivery`;
      }
    }

    if (itemsEl) {
      if (state.bag.length === 0) {
        itemsEl.innerHTML = `
          <div class="flex-1 flex flex-col items-center justify-center text-center py-12 gap-gutter-sm text-light-on-surface-variant">
            <span class="material-symbols-outlined text-[40px] text-light-outline">shopping_bag</span>
            <p class="font-body text-body-md">Your shopping bag is currently empty.</p>
          </div>
        `;
      } else {
        itemsEl.innerHTML = state.bag
          .map(
            (item, idx) => `
              <div class="flex gap-gutter-md items-center pb-gutter-md border-b border-light-outline-variant">
                <img src="${item.image}" alt="${item.name}" class="w-16 h-20 object-cover rounded-sm shrink-0 bg-warm-cream">
                <div class="flex-1 min-w-0">
                  <p class="font-body text-title-md text-light-on-surface truncate">${item.name}</p>
                  <p class="font-label text-label-sm text-light-on-surface-variant">Size: ${item.size}</p>
                  <p class="font-label text-label-lg text-light-primary tabular-nums mt-0.5">${formatLKR(item.price)}</p>
                </div>
                <div class="flex items-center gap-1.5 border border-light-outline-variant rounded-full px-1.5 py-0.5">
                  <button type="button" data-qty-idx="${idx}" data-qty-delta="-1" aria-label="Decrease quantity" class="w-6 h-6 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">−</button>
                  <span class="font-label text-label-sm tabular-nums min-w-[16px] text-center">${item.qty}</span>
                  <button type="button" data-qty-idx="${idx}" data-qty-delta="1" aria-label="Increase quantity" class="w-6 h-6 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">+</button>
                </div>
              </div>
            `
          )
          .join('');
      }
    }

    if (waBtn) {
      if (state.bag.length === 0) {
        waBtn.classList.add('opacity-50', 'pointer-events-none');
        waBtn.href = '#';
      } else {
        waBtn.classList.remove('opacity-50', 'pointer-events-none');
        const lines = state.bag.map(
          (i) => `• ${i.name} (Size ${i.size}) x${i.qty} — ${formatLKR(i.price * i.qty)}`
        );
        const msg = `Hi ${STORE_CONFIG.brandName}, I'd like to order:\n${lines.join('\n')}\n\nSubtotal: ${formatLKR(subtotal)}`;
        waBtn.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Quick-View Modal
  // -------------------------------------------------------------------------
  function openQuickView(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    state.qvProduct = product;
    state.qvSelectedSize = product.sizes[0] || 'Free Size';

    const img = document.getElementById('qv-image');
    img.src = product.image;
    img.alt = product.name;
    document.getElementById('qv-category').textContent = product.categoryLabel;
    document.getElementById('qv-title').textContent = product.name;

    const priceEl = document.getElementById('qv-price');
    priceEl.innerHTML = product.originalPrice
      ? `${formatLKR(product.price)} <span class="text-[14px] text-light-outline line-through font-normal ml-2">${formatLKR(product.originalPrice)}</span>`
      : formatLKR(product.price);

    document.getElementById('qv-desc').textContent = product.description;
    document.getElementById('qv-color').textContent = product.color;

    renderQuickViewSizes();
    document.getElementById('quickview-modal').hidden = false;
  }

  function renderQuickViewSizes() {
    const container = document.getElementById('qv-sizes');
    if (!container || !state.qvProduct) return;
    container.innerHTML = state.qvProduct.sizes
      .map((sz) => {
        const active = sz === state.qvSelectedSize;
        return `
          <button type="button" data-qv-size="${sz}" class="px-4 py-1.5 rounded-full font-label text-label-sm border transition-all ${
            active
              ? 'bg-grad-primary text-light-on-primary border-transparent'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-blush-pink'
          }">${sz}</button>
        `;
      })
      .join('');
  }

  // -------------------------------------------------------------------------
  // Search Modal
  // -------------------------------------------------------------------------
  function renderSearchResults(query) {
    const container = document.getElementById('search-results');
    if (!container) return;

    const q = query.trim().toLowerCase();
    const matches = q
      ? PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q) ||
            p.color.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
      : PRODUCTS.slice(0, 8);

    if (matches.length === 0) {
      container.innerHTML = `<p class="text-center py-8 font-body text-body-md text-light-on-surface-variant">No products matched "${query}".</p>`;
      return;
    }

    container.innerHTML = matches
      .slice(0, 12)
      .map(
        (p) => `
          <div class="flex items-center gap-gutter-md p-gutter-sm rounded-md hover:bg-light-surface-container-low transition-colors">
            <img src="${p.image}" alt="${p.name}" class="w-12 h-16 object-cover rounded-sm shrink-0 bg-warm-cream">
            <div class="flex-1 min-w-0">
              <a href="product.html?id=${p.id}" class="font-body text-title-md text-light-on-surface hover:text-light-primary truncate block text-left w-full">${p.name}</a>
              <span class="font-label text-label-sm text-light-on-surface-variant">${p.categoryLabel} · ${p.color}</span>
            </div>
            <span class="font-label text-label-lg text-light-primary tabular-nums shrink-0">${formatLKR(p.price)}</span>
          </div>
        `
      )
      .join('');
  }

  // -------------------------------------------------------------------------
  // Event Binding
  // -------------------------------------------------------------------------
  function bindEvents() {
    const bagDrawer = document.getElementById('bag-drawer');
    const searchModal = document.getElementById('search-modal');
    const searchInput = document.getElementById('search-input');
    const qvModal = document.getElementById('quickview-modal');
    const mobileDrawer = document.getElementById('mobile-menu-drawer');

    document.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-id]');
      if (addBtn) {
        addToBag(addBtn.dataset.addId);
        return;
      }

      const qvBtn = e.target.closest('[data-quickview]');
      if (qvBtn) {
        openQuickView(qvBtn.dataset.quickview);
        return;
      }

      const searchQvBtn = e.target.closest('[data-search-qv]');
      if (searchQvBtn) {
        if (searchModal) searchModal.hidden = true;
        openQuickView(searchQvBtn.dataset.searchQv);
        return;
      }

      const qvSizeBtn = e.target.closest('[data-qv-size]');
      if (qvSizeBtn) {
        state.qvSelectedSize = qvSizeBtn.dataset.qvSize;
        renderQuickViewSizes();
        return;
      }

      const qtyBtn = e.target.closest('[data-qty-idx]');
      if (qtyBtn) {
        updateBagQty(Number(qtyBtn.dataset.qtyIdx), Number(qtyBtn.dataset.qtyDelta));
        return;
      }

      const jumpBtn = e.target.closest('[data-filter-jump]');
      if (jumpBtn) {
        const target = jumpBtn.dataset.filterJump;
        window.location.href = target === 'all' ? 'shop.html' : `shop.html?category=${target}`;
      }
    });

    document.getElementById('qv-close-btn')?.addEventListener('click', () => (qvModal.hidden = true));
    document.getElementById('qv-backdrop')?.addEventListener('click', () => (qvModal.hidden = true));
    document.getElementById('qv-add-btn')?.addEventListener('click', () => {
      if (state.qvProduct) {
        addToBag(state.qvProduct.id, state.qvSelectedSize);
        qvModal.hidden = true;
      }
    });

    document.getElementById('bag-open-btn')?.addEventListener('click', () => (bagDrawer.hidden = false));
    document.getElementById('bag-close-btn')?.addEventListener('click', () => (bagDrawer.hidden = true));
    document.getElementById('bag-backdrop')?.addEventListener('click', () => (bagDrawer.hidden = true));

    document.getElementById('search-open-btn')?.addEventListener('click', () => {
      searchModal.hidden = false;
      renderSearchResults(searchInput.value);
      setTimeout(() => searchInput.focus(), 50);
    });
    document.getElementById('search-close-btn')?.addEventListener('click', () => (searchModal.hidden = true));
    document.getElementById('search-backdrop')?.addEventListener('click', () => (searchModal.hidden = true));
    searchInput?.addEventListener('input', (e) => renderSearchResults(e.target.value));

    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => (mobileDrawer.hidden = false));
    document.getElementById('mobile-menu-close')?.addEventListener('click', () => (mobileDrawer.hidden = true));
    document.getElementById('mobile-menu-backdrop')?.addEventListener('click', () => (mobileDrawer.hidden = true));
    document.querySelectorAll('.mobile-nav-link').forEach((link) =>
      link.addEventListener('click', () => (mobileDrawer.hidden = true))
    );

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (qvModal && !qvModal.hidden) qvModal.hidden = true;
      if (searchModal && !searchModal.hidden) searchModal.hidden = true;
      if (bagDrawer && !bagDrawer.hidden) bagDrawer.hidden = true;
      if (mobileDrawer && !mobileDrawer.hidden) mobileDrawer.hidden = true;
    });
  }

  // -------------------------------------------------------------------------
  // Hero Carousel
  // -------------------------------------------------------------------------
  function initHeroCarousel() {
    const root = document.getElementById('hero-carousel');
    if (!root) return;

    const slides = Array.from(root.querySelectorAll('.hero-slide'));
    const dots = Array.from(root.querySelectorAll('[data-hero-dot]'));
    const prevBtn = document.getElementById('hero-prev-btn');
    const nextBtn = document.getElementById('hero-next-btn');
    if (slides.length <= 1) return;

    let current = 0;
    let timer = null;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle('is-active', active);
        slide.classList.toggle('z-10', active);
        slide.classList.toggle('opacity-100', active);
        slide.classList.toggle('visible', active);
        slide.classList.toggle('z-0', !active);
        slide.classList.toggle('opacity-0', !active);
        slide.classList.toggle('invisible', !active);
        slide.classList.toggle('pointer-events-none', !active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', String(active));
      });
    }

    function stopAuto() {
      clearInterval(timer);
      timer = null;
    }

    function startAuto() {
      if (prefersReduced) return;
      stopAuto();
      timer = setInterval(() => goTo(current + 1), 6000);
    }

    prevBtn?.addEventListener('click', () => {
      goTo(current - 1);
      startAuto();
    });
    nextBtn?.addEventListener('click', () => {
      goTo(current + 1);
      startAuto();
    });
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goTo(Number(dot.dataset.heroDot));
        startAuto();
      });
    });

    let touchStartX = 0;
    root.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    root.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        goTo(diff < 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });

    // Keyboard Left/Right arrow support for desktop
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        goTo(current - 1);
        startAuto();
      } else if (e.key === 'ArrowRight') {
        goTo(current + 1);
        startAuto();
      }
    });

    root.addEventListener('mouseenter', stopAuto);
    root.addEventListener('mouseleave', startAuto);
    root.addEventListener('focusin', stopAuto);
    root.addEventListener('focusout', startAuto);

    goTo(0);
    startAuto();
  }

  // Contact / message form (demo)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactForm.reset();
      const success = document.getElementById('contact-success');
      if (success) success.hidden = false;
      showToast('Message sent! We will reply soon.');
    });
  }

  // Scroll-triggered reveal animations
  function initScrollReveal() {
    const targets = document.querySelectorAll('main > section, .card-refined');
    if (!targets.length || !('IntersectionObserver' in window)) return;
    targets.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    targets.forEach((el) => io.observe(el));
  }

  // -------------------------------------------------------------------------
  // Init
  // -------------------------------------------------------------------------
  renderCategories();
  renderNewArrivals();
  renderPopularPicks();
  renderSalesEdit();
  renderKidsEdit();
  updateBagUI();
  bindEvents();
  initHeroCarousel();
  initScrollReveal();
})();
