// Product details page interactions (gallery, tabs, qty, related navigation)
document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileNav();
    initScrollReveal();
    initSmoothScroll();
    initImageFallbacks();
    initCartCount();
    initCartNav();

    const id = new URLSearchParams(window.location.search).get('id') || 'classic-cheese-burger';
    renderProduct(id);
    initSearchOverlay(); // reuse the inline overlay behavior
    window.FlavorUI?.registerServiceWorker?.();
});

function getCatalog() {
    return window.FlavorStore?.catalog || {};
}

function renderProduct(id) {
    const catalog = getCatalog();
    const product = catalog[id] || catalog['classic-cheese-burger'];
    if (!product) return;

    // Crumbs + title/desc
    setText('crumbName', product.name);
    setText('productTitle', product.name);
    setText('productDesc', product.desc);
    setText('productRating', String(product.rating));
    setText('productCal', String(product.calories));
    setText('productCat', product.category);
    setText('productPrice', `$${product.price.toFixed(2)}`);

    // Pills
    const pillHot = document.getElementById('pillHot');
    const pillNew = document.getElementById('pillNew');
    if (pillHot) pillHot.style.display = product.flags?.hot ? 'inline-flex' : 'none';
    if (pillNew) pillNew.style.display = product.flags?.isNew ? 'inline-flex' : 'none';

    // Gallery
    const main = document.getElementById('productMainImg');
    const thumbs = document.getElementById('mediaThumbs');
    if (!main || !thumbs) return;

    main.alt = product.name;
    main.src = product.images[0];
    thumbs.innerHTML = '';

    product.images.forEach((src, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'media-thumb' + (idx === 0 ? ' active' : '');
        b.setAttribute('aria-label', `View image ${idx + 1}`);
        b.innerHTML = `<img src="${src.replace('w=1400', 'w=240')}" alt="" loading="lazy" decoding="async">`;
        b.addEventListener('click', () => swapMain(main, thumbs, src, b));
        thumbs.appendChild(b);
    });

    // Details list
    const detailList = document.getElementById('detailList');
    if (detailList) {
        detailList.innerHTML = product.details.map(d => `<li><i class="fas fa-check-circle"></i><span>${escapeHtml(d)}</span></li>`).join('');
    }

    // Ingredients chips
    const chips = document.getElementById('ingredientsChips');
    if (chips) {
        chips.innerHTML = product.ingredients.map(x => `<span class="chip">${escapeHtml(x)}</span>`).join('');
    }

    // Nutrition
    const nut = document.getElementById('nutritionGrid');
    if (nut) {
        nut.innerHTML = Object.entries(product.nutrition).map(([k, v]) => (
            `<div class="nut"><strong>${escapeHtml(v)}</strong><span>${escapeHtml(k)}</span></div>`
        )).join('');
    }

    // Reviews
    const reviews = document.getElementById('reviewsList');
    if (reviews) {
        const defaultReviews = [
            { name: 'Customer', stars: 5, text: 'Fantastic taste and fast delivery.' },
            { name: 'Guest', stars: 4, text: 'Great value and quality.' }
        ];
        const list = Array.isArray(product.reviews) && product.reviews.length ? product.reviews : defaultReviews;
        reviews.innerHTML = list.map(r => (
            `<div class="review">
                <div class="review-top">
                    <span class="review-name">${escapeHtml(r.name)}</span>
                    <span class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
                </div>
                <p>${escapeHtml(r.text)}</p>
            </div>`
        )).join('');
    }

    initTabs();
    initQty(product.price);
    initCtas(product, id);
    renderRelated(id);
}

function swapMain(main, thumbs, src, btn) {
    if (main.src === src) return;
    main.classList.add('is-swapping');
    const next = new Image();
    next.decoding = 'async';
    next.src = src;
    next.onload = () => {
        main.src = src;
        thumbs.querySelectorAll('.media-thumb').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        window.setTimeout(() => main.classList.remove('is-swapping'), 140);
    };
    next.onerror = () => main.classList.remove('is-swapping');
}

function initTabs() {
    const tabs = document.getElementById('tabs');
    if (!tabs) return;
    const btns = Array.from(tabs.querySelectorAll('.tab-btn'));
    const panels = {
        details: document.getElementById('tab-details'),
        ingredients: document.getElementById('tab-ingredients'),
        nutrition: document.getElementById('tab-nutrition'),
        reviews: document.getElementById('tab-reviews')
    };

    btns.forEach(b => {
        b.addEventListener('click', () => {
            const key = b.dataset.tab;
            if (!key || !panels[key]) return;
            btns.forEach(x => {
                x.classList.remove('active');
                x.setAttribute('aria-selected', 'false');
            });
            b.classList.add('active');
            b.setAttribute('aria-selected', 'true');

            Object.values(panels).forEach(p => p?.classList.remove('active'));
            panels[key].classList.add('active');
        });
    });
}

function initQty(price) {
    const minus = document.getElementById('qtyMinus');
    const plus = document.getElementById('qtyPlus');
    const input = document.getElementById('qtyInput');
    const priceEl = document.getElementById('productPrice');
    if (!minus || !plus || !input || !priceEl) return;

    const clampQty = () => {
        const v = Math.max(1, parseInt(input.value || '1', 10));
        input.value = String(v);
        priceEl.textContent = `$${(price * v).toFixed(2)}`;
    };

    minus.addEventListener('click', () => { input.value = String(Math.max(1, parseInt(input.value || '1', 10) - 1)); clampQty(); });
    plus.addEventListener('click', () => { input.value = String(parseInt(input.value || '1', 10) + 1); clampQty(); });
    input.addEventListener('input', clampQty);
    clampQty();
}

function initCtas(product, productId) {
    const addBtn = document.getElementById('addToCartBtn');
    const buyBtn = document.getElementById('buyNowBtn');
    const cartCount = document.getElementById('cartCount');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            if (window.FlavorStore?.addToCart) {
                const qty = Math.max(1, parseInt(document.getElementById('qtyInput')?.value || '1', 10));
                window.FlavorStore.addToCart(productId, qty);
            }
            const img = document.getElementById('productMainImg');
            if (img) flyToCart(img);
            addBtn.innerHTML = '<i class="fas fa-check"></i> Added';
            addBtn.style.background = '#2d6a4f';
            addBtn.style.boxShadow = '0 16px 48px rgba(45,106,79,0.25)';
            bumpCartCount();
            window.FlavorUI?.toast?.('Added to cart.', 'success');
            window.setTimeout(() => {
                addBtn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add to Cart';
                addBtn.style.background = '';
                addBtn.style.boxShadow = '';
            }, 1600);
        });
    }
    if (buyBtn) {
        buyBtn.addEventListener('click', () => {
            buyBtn.textContent = 'Processing...';
            buyBtn.disabled = true;
            window.setTimeout(() => {
                buyBtn.textContent = 'Buy Now';
                buyBtn.disabled = false;
                window.location.href = 'cart.html';
            }, 900);
        });
    }
}

function renderRelated(currentId) {
    const grid = document.getElementById('relatedGrid');
    if (!grid) return;
    const catalog = getCatalog();
    const ids = Object.keys(catalog).filter(id => id !== currentId);

    // deterministic but “fresh”: rotate by currentId hash
    const rot = Math.abs(hashCode(currentId)) % Math.max(1, ids.length);
    const shown = ids.slice(rot).concat(ids.slice(0, rot)).slice(0, 4);

    grid.innerHTML = shown.map(id => {
        const p = catalog[id];
        const img = (p.images?.[0] || '').replace('w=1400', 'w=800');
        return `
            <div class="related-card product-link" data-product="${escapeHtml(id)}">
                <div class="related-img"><img src="${img}" alt="${escapeHtml(p.name)}" width="800" height="600" loading="lazy" decoding="async"></div>
                <div class="related-info">
                    <h4>${escapeHtml(p.name)}</h4>
                    <div class="related-row">
                        <span class="related-price">$${p.price.toFixed(2)}</span>
                        <span class="related-rating"><i class="fas fa-star"></i> ${p.rating}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // nav
    grid.querySelectorAll('.product-link').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-product');
            if (id) window.location.href = `product.html?id=${encodeURIComponent(id)}`;
        });
    });
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function escapeHtml(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function hashCode(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return h;
}

function initCartCount() {
    const update = () => {
        const el = document.getElementById('cartCount');
        if (!el) return;
        const count = window.FlavorStore?.getCartCount ? window.FlavorStore.getCartCount() : parseInt(el.textContent || '0', 10);
        el.textContent = String(count);
    };
    update();
    window.addEventListener('flavorhub:cart-changed', update);
}

function bumpCartCount() {
    const el = document.getElementById('cartCount');
    if (!el) return;
    const count = window.FlavorStore?.getCartCount ? window.FlavorStore.getCartCount() : parseInt(el.textContent || '0', 10);
    el.textContent = String(count);
    el.style.transform = 'scale(1.25)';
    window.setTimeout(() => { el.style.transform = 'scale(1)'; }, 260);
}

function initCartNav() {
    const btn = document.getElementById('cartBtn');
    if (!btn) return;
    btn.addEventListener('click', () => window.location.href = 'cart.html');
}

// --- Reuse small utilities from index page (copied, not imported) ---
function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        header.style.boxShadow = (window.pageYOffset > 50)
            ? '0 4px 30px rgba(0,0,0,0.12)'
            : '0 2px 20px rgba(0,0,0,0.08)';
    });
}

function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('nav');
    if (!hamburger || !nav) return;
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                window.setTimeout(() => entry.target.classList.add('visible'), index * 70);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });

    revealElements.forEach(el => observer.observe(el));
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^=\"#\"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function initImageFallbacks() {
    const imgs = Array.from(document.querySelectorAll('img'));
    if (!imgs.length) return;

    const fallbackDataUri =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
              <defs>
                <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stop-color="#f3f0eb"/>
                  <stop offset="0.55" stop-color="#faf8f5"/>
                  <stop offset="1" stop-color="#efe9e1"/>
                </linearGradient>
              </defs>
              <rect width="1200" height="800" fill="url(#g)"/>
              <circle cx="980" cy="120" r="180" fill="rgba(196,30,58,0.12)"/>
              <circle cx="180" cy="700" r="240" fill="rgba(201,162,39,0.14)"/>
              <path d="M180 560 L420 340 L600 480 L760 360 L1020 560 L1020 680 L180 680 Z" fill="rgba(26,23,20,0.08)"/>
              <text x="80" y="120" font-family="Poppins, Arial, sans-serif" font-size="48" fill="rgba(26,23,20,0.55)">FlavorHub</text>
              <text x="80" y="178" font-family="Poppins, Arial, sans-serif" font-size="24" fill="rgba(26,23,20,0.45)">Image unavailable</text>
            </svg>
        `.trim());

    imgs.forEach(img => {
        img.addEventListener('error', () => {
            if (img.dataset.fallbackApplied === '1') return;
            img.dataset.fallbackApplied = '1';
            img.src = fallbackDataUri;
        }, { once: true });
    });
}

function initSearchOverlay() {
    const searchBtn = document.getElementById('searchBtn');
    if (!searchBtn) return;
    searchBtn.addEventListener('click', () => {
        const existing = document.querySelector('.search-overlay');
        if (existing) { existing.remove(); return; }

        const overlay = document.createElement('div');
        overlay.className = 'search-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;animation:fadeIn 0.3s ease;';
        overlay.innerHTML = `
            <div style="width:90%;max-width:600px;position:relative;">
                <input type="text" placeholder="Search for delicious food..." style="width:100%;padding:18px 24px;border:none;border-radius:50px;font-size:1.1rem;font-family:Poppins,sans-serif;outline:none;box-shadow:0 10px 40px rgba(0,0,0,0.3);" autofocus>
                <button onclick="this.closest('.search-overlay').remove()" style="position:absolute;right:15px;top:50%;transform:translateY(-50%);background:none;border:none;font-size:1.3rem;color:#999;cursor:pointer;">&times;</button>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    });
}

// Fly-to-cart (shared behavior)
function flyToCart(imgEl) {
    const cartBtn = document.getElementById('cartBtn');
    if (!cartBtn || !imgEl) return;
    const imgRect = imgEl.getBoundingClientRect();
    const cartRect = cartBtn.getBoundingClientRect();
    if (!imgRect.width || !imgRect.height) return;

    const clone = imgEl.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.left = `${imgRect.left}px`;
    clone.style.top = `${imgRect.top}px`;
    clone.style.width = `${imgRect.width}px`;
    clone.style.height = `${imgRect.height}px`;
    clone.style.borderRadius = '22px';
    clone.style.zIndex = '10000';
    clone.style.pointerEvents = 'none';
    clone.style.boxShadow = '0 24px 60px rgba(0,0,0,0.18)';
    clone.style.transformOrigin = 'center';
    clone.style.transition = 'transform 650ms cubic-bezier(0.22,1,0.36,1), opacity 650ms ease, filter 650ms ease';
    document.body.appendChild(clone);

    const dx = (cartRect.left + cartRect.width / 2) - (imgRect.left + imgRect.width / 2);
    const dy = (cartRect.top + cartRect.height / 2) - (imgRect.top + imgRect.height / 2);
    const scale = Math.max(0.12, Math.min(0.35, 44 / Math.max(imgRect.width, imgRect.height)));

    requestAnimationFrame(() => {
        clone.style.opacity = '0.15';
        clone.style.filter = 'saturate(1.15) contrast(1.05)';
        clone.style.transform = `translate(${dx}px, ${dy}px) scale(${scale}) rotate(-8deg)`;
    });
    window.setTimeout(() => clone.remove(), 720);
}

