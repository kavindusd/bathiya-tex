// Bathiya Tex — Dedicated Product Detail Page (product.html)

(function () {
  const { STORE_CONFIG, PRODUCTS } = window;
  const UI = window.BathiyaUI;
  if (!UI || !document.getElementById('product-detail')) return;

  const CATEGORY_NAMES = {
    ladies: 'Ladies',
    girls: 'Teens',
    boys: 'Kids',
    baby: 'Babies',
  };

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  const product = PRODUCTS.find((p) => p.id === productId);

  const detailEl = document.getElementById('product-detail');
  const notFoundEl = document.getElementById('product-not-found');

  if (!product) {
    detailEl.hidden = true;
    notFoundEl.hidden = false;
    return;
  }

  let selectedSize = product.sizes[0] || 'Free Size';
  let quantity = 1;

  // Populate page metadata & content
  document.title = `${product.name} — Bathiya Tex`;
  const catLabel = CATEGORY_NAMES[product.category] || 'Shop';

  const catLink = document.getElementById('pd-cat-link');
  catLink.textContent = catLabel;
  catLink.href = `shop.html?category=${product.category}`;
  document.getElementById('pd-breadcrumb-name').textContent = product.name;

  const img = document.getElementById('pd-image');
  img.src = product.image;
  img.alt = product.name;

  document.getElementById('pd-title').textContent = product.name;
  document.getElementById('pd-desc').textContent = product.description;
  document.getElementById('pd-color').textContent = product.color;

  const priceEl = document.getElementById('pd-price');
  priceEl.innerHTML = product.originalPrice
    ? `${UI.formatLKR(product.price)} <span class="text-[16px] text-light-outline line-through font-normal ml-2">${UI.formatLKR(product.originalPrice)}</span>`
    : UI.formatLKR(product.price);

  function updateWhatsAppLink() {
    const waBtn = document.getElementById('pd-wa-btn');
    const msg = `Hi ${STORE_CONFIG.brandName}, I'd like to order:\n• ${product.name} (Size ${selectedSize}) x${quantity} — ${UI.formatLKR(product.price * quantity)}`;
    waBtn.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function renderSizes() {
    const container = document.getElementById('pd-sizes');
    container.innerHTML = product.sizes
      .map((sz) => {
        const active = sz === selectedSize;
        return `
          <button type="button" data-pd-size="${sz}" class="px-5 py-2 rounded-full font-label text-label-sm border transition-all ${
            active
              ? 'bg-grad-primary text-light-on-primary border-transparent shadow-sm'
              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-blush-pink'
          }">${sz}</button>
        `;
      })
      .join('');
  }

  document.getElementById('pd-sizes').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pd-size]');
    if (!btn) return;
    selectedSize = btn.dataset.pdSize;
    renderSizes();
    updateWhatsAppLink();
  });

  const qtyVal = document.getElementById('pd-qty-val');
  document.getElementById('pd-qty-dec').addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    qtyVal.textContent = String(quantity);
    updateWhatsAppLink();
  });
  document.getElementById('pd-qty-inc').addEventListener('click', () => {
    quantity = Math.min(20, quantity + 1);
    qtyVal.textContent = String(quantity);
    updateWhatsAppLink();
  });

  document.getElementById('pd-add-btn').addEventListener('click', () => {
    for (let i = 0; i < quantity; i++) {
      UI.addToBag(product.id, selectedSize);
    }
  });

  // Related products
  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);
  document.getElementById('related-view-all').href = `shop.html?category=${product.category}`;
  document.getElementById('related-grid').innerHTML = related
    .map((p) => UI.createProductCard(p))
    .join('');

  renderSizes();
  updateWhatsAppLink();
})();
