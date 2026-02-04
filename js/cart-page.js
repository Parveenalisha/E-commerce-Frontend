/**
 * Cart page: list items, update quantity, remove, coupon discount, dynamic total
 */
(function () {
  const CART_ITEMS_KEY = 'kalka_shop_cart';
  const COUPON_KEY = 'kalka_applied_coupon';

  const coupons = {
    SAVE10: { type: 'percent', value: 10 },
    FLAT20: { type: 'fixed', value: 20 },
    HALFOFF: { type: 'percent', value: 50 },
  };

  const cartItemsEl = document.getElementById('cartItems');
  const cartContentEl = document.getElementById('cartContent');
  const emptyCartEl = document.getElementById('emptyCart');
  const cartSummaryEl = document.getElementById('cartSummary');
  const subtotalEl = document.getElementById('subtotal');
  const discountRowEl = document.getElementById('discountRow');
  const discountAmountEl = document.getElementById('discountAmount');
  const totalEl = document.getElementById('total');
  const couponCodeInput = document.getElementById('couponCode');
  const applyCouponBtn = document.getElementById('applyCoupon');
  const couponMessageEl = document.getElementById('couponMessage');
  const themeToggle = document.getElementById('themeToggle');

  let appliedCoupon = null;

  function getStoredCoupon() {
    try {
      return localStorage.getItem(COUPON_KEY);
    } catch {
      return null;
    }
  }

  function setStoredCoupon(code) {
    try {
      if (code) localStorage.setItem(COUPON_KEY, code);
      else localStorage.removeItem(COUPON_KEY);
    } catch (_) {}
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme || 'light');
    try {
      localStorage.setItem('kalka_theme', theme || 'light');
    } catch (_) {}
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem('kalka_theme');
      applyTheme(saved === 'dark' ? 'dark' : 'light');
    } catch (_) {
      applyTheme('light');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      applyTheme(isDark ? 'light' : 'dark');
    });
  }
  initTheme();

  function formatPrice(n) {
    return '₹' + Number(n).toFixed(2);
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function computeDiscount(subtotal) {
    if (!appliedCoupon || !coupons[appliedCoupon]) return 0;
    const c = coupons[appliedCoupon];
    if (c.type === 'percent') return (subtotal * c.value) / 100;
    return Math.min(c.value, subtotal);
  }

  function renderCart() {
    const cart = getCart();
    const hasItems = cart.length > 0;

    cartContentEl.classList.toggle('hidden', !hasItems);
    cartSummaryEl.classList.toggle('hidden', !hasItems);
    emptyCartEl.classList.toggle('hidden', hasItems);

    if (!hasItems) return;

    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img class="cart-item-image" src="${item.image}" alt="${escapeHtml(item.name)}">
        <div class="cart-item-details">
          <h3>${escapeHtml(item.name)}</h3>
          <span class="category">${escapeHtml(item.category)}</span>
        </div>
        <span class="cart-item-price">${formatPrice(item.price)}</span>
        <div class="qty-controls">
          <button type="button" class="qty-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span class="qty-value">${item.quantity}</span>
          <button type="button" class="qty-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">✕</button>
        <span class="cart-item-total">${formatPrice(item.price * item.quantity)}</span>
      </div>
    `).join('');

    cartItemsEl.querySelectorAll('.qty-minus').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = parseInt(this.dataset.id, 10);
        const item = cart.find(i => i.id === id);
        if (item) updateCartQuantity(id, item.quantity - 1);
        renderCart();
      });
    });
    cartItemsEl.querySelectorAll('.qty-plus').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = parseInt(this.dataset.id, 10);
        const item = cart.find(i => i.id === id);
        if (item) updateCartQuantity(id, item.quantity + 1);
        renderCart();
      });
    });
    cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', function () {
        removeFromCart(parseInt(this.dataset.id, 10));
        renderCart();
      });
    });

    const subtotal = getCartSubtotal();
    const discount = computeDiscount(subtotal);
    const total = Math.max(0, subtotal - discount);

    subtotalEl.textContent = formatPrice(subtotal);
    discountRowEl.classList.toggle('hidden', discount <= 0);
    discountAmountEl.textContent = discount > 0 ? '-' + formatPrice(discount) : formatPrice(0);
    totalEl.textContent = formatPrice(total);
  }

  if (applyCouponBtn && couponCodeInput) {
    applyCouponBtn.addEventListener('click', function () {
      const code = (couponCodeInput.value || '').trim().toUpperCase();
      couponMessageEl.textContent = '';
      couponMessageEl.className = 'coupon-message';
      if (!code) {
        couponMessageEl.textContent = 'Enter a coupon code.';
        couponMessageEl.classList.add('error');
        return;
      }
      if (coupons[code]) {
        appliedCoupon = code;
        setStoredCoupon(code);
        couponMessageEl.textContent = 'Coupon applied!';
        couponMessageEl.classList.add('success');
        renderCart();
      } else {
        appliedCoupon = null;
        setStoredCoupon(null);
        couponMessageEl.textContent = 'Invalid coupon code.';
        couponMessageEl.classList.add('error');
        renderCart();
      }
    });
  }

  appliedCoupon = getStoredCoupon();
  if (appliedCoupon && coupons[appliedCoupon]) {
    couponCodeInput.value = appliedCoupon;
    couponMessageEl.textContent = 'Coupon applied.';
    couponMessageEl.classList.add('success');
  }

  renderCart();
})();
