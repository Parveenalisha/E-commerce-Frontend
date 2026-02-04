/**
 * Product listing page: render products, category filter, search, dark mode, cart count
 */
(function () {
  const productsEl = document.getElementById('products');
  const noResultsEl = document.getElementById('noResults');
  const searchInput = document.getElementById('search');
  const themeToggle = document.getElementById('themeToggle');
  const cartCountEl = document.getElementById('cartCount');
  const heroCarousel = document.getElementById('heroCarousel');
  const featuredSection = document.getElementById('featuredSection');
  const mainProducts = document.getElementById('mainProducts');

  let currentCategory = 'all';
  let searchQuery = '';

  function updateCarouselVisibility() {
    const isAllHome = searchQuery.trim().length === 0 && currentCategory === 'all';
    if (heroCarousel) heroCarousel.classList.toggle('hidden', !isAllHome);
    if (featuredSection) featuredSection.classList.toggle('hidden', !isAllHome);
    if (mainProducts) mainProducts.classList.toggle('hidden', isAllHome);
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
      if (saved === 'dark') applyTheme('dark');
      else applyTheme('light');
    } catch (_) {
      applyTheme('light');
    }
  }

  function updateCartCount() {
    if (cartCountEl) {
      cartCountEl.textContent = getCartCount();
      cartCountEl.classList.remove('bounce');
      cartCountEl.offsetHeight;
      cartCountEl.classList.add('bounce');
      setTimeout(function () { cartCountEl.classList.remove('bounce'); }, 400);
    }
  }

  function filterProducts() {
    return PRODUCTS.filter(p => {
      const matchCategory = currentCategory === 'all' || p.category === currentCategory;
      const matchSearch = !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }

  function renderProducts() {
    const list = filterProducts();
    noResultsEl.classList.toggle('hidden', list.length > 0);
    productsEl.innerHTML = list.map(p => `
      <article class="product-card" data-id="${p.id}">
        <img class="product-image" src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
        <div class="product-info">
          <span class="product-category">${escapeHtml(p.category)}</span>
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <span class="product-price">${formatPrice(p.price)}</span>
          <button type="button" class="btn btn-primary add-to-cart" data-id="${p.id}">Add to Cart</button>
        </div>
      </article>
    `).join('');

    productsEl.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = parseInt(this.dataset.id, 10);
        addToCart(id, 1);
        updateCartCount();
      });
    });
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function formatPrice(n) {
    return '₹' + Number(n).toFixed(2);
  }

  // Category filter (navbar)
  document.querySelectorAll('.nav-cat').forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      document.querySelector('.nav-cat.active')?.classList.remove('active');
      this.classList.add('active');
      currentCategory = this.dataset.category || 'all';
      updateCarouselVisibility();
      renderProducts();
    });
  });

  // Search
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = this.value;
      updateCarouselVisibility();
      renderProducts();
    });
  }

  // Dark mode
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      applyTheme(isDark ? 'light' : 'dark');
    });
  }

  initTheme();
  updateCartCount();
  updateCarouselVisibility();
  renderProducts();

  // Hero carousel
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsEl = document.getElementById('carouselDots');
  if (track && track.children.length) {
    const slides = Array.from(track.children);
    const total = slides.length;
    let index = 0;
    let autoTimer = null;
    const AUTO_MS = 5000;

    function goTo(i) {
      index = (i + total) % total;
      track.style.transform = 'translateX(-' + index * 100 + '%)';
      dotsEl.querySelectorAll('button').forEach((btn, j) => btn.classList.toggle('active', j === index));
    }

    function next() {
      goTo(index + 1);
      resetAuto();
    }
    function prev() {
      goTo(index - 1);
      resetAuto();
    }

    function resetAuto() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(next, AUTO_MS);
    }

    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      btn.classList.toggle('active', i === 0);
      btn.addEventListener('click', function () {
        goTo(i);
        resetAuto();
      });
      dotsEl.appendChild(btn);
    });

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);
    resetAuto();
  }

  // Featured products (only visible when carousel is visible)
  const featuredTrack = document.getElementById('featuredTrack');
  const featuredPrev = document.getElementById('featuredPrev');
  const featuredNext = document.getElementById('featuredNext');
  if (featuredTrack && PRODUCTS.length) {
    const featured = PRODUCTS.slice(0, 8);
    featuredTrack.innerHTML = featured.map(p => `
      <article class="product-card" data-id="${p.id}">
        <img class="product-image" src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
        <div class="product-info">
          <span class="product-category">${escapeHtml(p.category)}</span>
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <span class="product-price">${formatPrice(p.price)}</span>
          <button type="button" class="btn btn-primary add-to-cart" data-id="${p.id}">Add to Cart</button>
        </div>
      </article>
    `).join('');
    featuredTrack.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', function () {
        addToCart(parseInt(this.dataset.id, 10), 1);
        updateCartCount();
      });
    });
    const gap = 16;
    let featIndex = 0;
    function updateFeatStep() {
      const card = featuredTrack.querySelector('.product-card');
      return (card ? card.getBoundingClientRect().width : 220) + gap;
    }
    function featGoTo(i) {
      const step = updateFeatStep();
      const maxIndex = Math.max(0, featured.length - 1);
      featIndex = Math.max(0, Math.min(i, maxIndex));
      featuredTrack.style.transform = 'translateX(-' + featIndex * step + 'px)';
    }
    if (featuredPrev) featuredPrev.addEventListener('click', function () { featGoTo(featIndex - 1); });
    if (featuredNext) featuredNext.addEventListener('click', function () { featGoTo(featIndex + 1); });
    window.addEventListener('resize', function () { featGoTo(featIndex); });
  }
})();
