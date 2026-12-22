// Bathiya Tex — Demo Checkout & Payment Gateway Logic

(function () {
  const { STORE_CONFIG } = window;
  const BAG_STORAGE_KEY = 'bathiya_tx_bag_v1';

  const formatLKR = (amount) =>
    `${STORE_CONFIG.currency} ${Number(amount).toLocaleString('en-LK')}`;

  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function clearBag() {
    try {
      localStorage.removeItem(BAG_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  const bag = loadBag();
  const emptyEl = document.getElementById('checkout-empty');
  const formEl = document.getElementById('checkout-form');
  const successEl = document.getElementById('checkout-success');

  if (bag.length === 0) {
    emptyEl.hidden = false;
    formEl.hidden = true;
    return;
  }

  const subtotal = bag.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = subtotal >= STORE_CONFIG.freeDeliveryThreshold ? 0 : STORE_CONFIG.deliveryFee;
  const total = subtotal + delivery;

  // Render summary
  document.getElementById('co-items').innerHTML = bag
    .map(
      (item) => `
        <div class="flex items-center gap-3.5 pb-3.5 border-b border-light-outline-variant/50 last:border-b-0 last:pb-0">
          <img src="${item.image}" alt="${item.name}" class="w-14 h-18 object-cover rounded-md shrink-0 bg-warm-cream">
          <div class="flex-1 min-w-0">
            <p class="font-title text-[18px] leading-tight text-light-on-surface truncate">${item.name}</p>
            <p class="font-label text-[11px] text-light-on-surface-variant">Size ${item.size} · Qty ${item.qty}</p>
          </div>
          <p class="font-label text-[13px] text-light-primary tabular-nums font-semibold shrink-0">${formatLKR(item.price * item.qty)}</p>
        </div>
      `
    )
    .join('');

  document.getElementById('co-subtotal').textContent = formatLKR(subtotal);
  document.getElementById('co-delivery').textContent = delivery === 0 ? 'Free' : formatLKR(delivery);
  document.getElementById('co-total').textContent = formatLKR(total);

  // Payment method toggle
  const panels = {
    card: document.getElementById('panel-card'),
    cod: document.getElementById('panel-cod'),
    bank: document.getElementById('panel-bank'),
  };
  const submitText = document.getElementById('co-submit-text');

  function updatePaymentMethod(method) {
    Object.keys(panels).forEach((k) => (panels[k].hidden = k !== method));
    if (method === 'card') {
      submitText.textContent = `Pay ${formatLKR(total)} (Demo)`;
    } else if (method === 'cod') {
      submitText.textContent = `Place Order · ${formatLKR(total)}`;
    } else {
      submitText.textContent = `Confirm Order · ${formatLKR(total)}`;
    }
  }

  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', (e) => updatePaymentMethod(e.target.value));
  });
  updatePaymentMethod('card');

  // Auto-format card number & expiry
  document.getElementById('card-number')?.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });

  document.getElementById('card-expiry')?.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  // Simulated demo checkout submission
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('co-submit-btn');
    btn.disabled = true;
    btn.classList.add('opacity-75', 'pointer-events-none');
    submitText.textContent = 'Processing demo order...';

    const method = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';
    const methodLabel =
      method === 'card' ? 'Card (Demo Gateway)' : method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer (Demo)';
    const name = document.getElementById('co-name').value.trim();
    const phone = document.getElementById('co-phone').value.trim();
    const address = document.getElementById('co-address').value.trim();
    const district = document.getElementById('co-district').value;
    const orderId = `BTX-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    setTimeout(() => {
      clearBag();
      formEl.hidden = true;
      successEl.hidden = false;
      document.getElementById('co-order-id').textContent = orderId;
      document.getElementById('co-receipt').innerHTML = `
        <p><span class="text-light-on-surface-variant">Customer:</span> <strong class="text-light-on-surface">${name}</strong></p>
        <p><span class="text-light-on-surface-variant">Phone:</span> ${phone}</p>
        <p><span class="text-light-on-surface-variant">Delivery:</span> ${address}, ${district}</p>
        <p><span class="text-light-on-surface-variant">Payment:</span> ${methodLabel}</p>
        <p class="pt-1 border-t border-light-outline-variant/60 mt-1"><span class="text-light-on-surface-variant">Total:</span> <strong class="text-light-primary tabular-nums">${formatLKR(total)}</strong></p>
      `;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1100);
  });
})();
