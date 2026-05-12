document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileNav();
    initScrollReveal();
    initSmoothScroll();
    initImageFallbacks();
    initSearchOverlay();

    initCartCount();
    initCheckoutOptions();
    loadAddress();
    renderCart();
    wireActions();
    window.FlavorUI?.registerServiceWorker?.();
});

function renderCart() {
    const list = document.getElementById('cartItemsList');
    const empty = document.getElementById('emptyState');
    if (!list || !empty) return;

    const items = window.FlavorStore?.getCartItems ? window.FlavorStore.getCartItems() : [];
    const hasItems = items.length > 0;
    empty.style.display = hasItems ? 'none' : 'block';
    list.innerHTML = hasItems ? items.map(it => rowHtml(it.product, it.qty)).join('') : '';

    updateSummary();
}

function rowHtml(p, qty) {
    const img = (p.images?.[0] || '').replace('w=1400', 'w=240').replace('w=800', 'w=240');
    const line = (p.price * qty);
    return `
        <div class="cart-row" data-id="${escapeHtml(p.id)}">
            <div class="item">
                <div class="item-img"><img src="${img}" alt="${escapeHtml(p.name)}" width="240" height="240" loading="lazy" decoding="async"></div>
                <div class="item-info">
                    <div class="item-name">${escapeHtml(p.name)}</div>
                    <div class="item-meta">
                        <span><i class="fas fa-tag"></i> ${escapeHtml(p.category)}</span>
                        <span><i class="fas fa-star"></i> ${p.rating}</span>
                        <span><i class="fas fa-bolt"></i> ${p.calories} kcal</span>
                    </div>
                </div>
                <button class="remove" type="button" title="Remove" aria-label="Remove ${escapeHtml(p.name)}">
                    <i class="fas fa-xmark"></i>
                </button>
            </div>
            <div class="qty" aria-label="Quantity selector">
                <button class="qty-btn minus" type="button" aria-label="Decrease quantity"><i class="fas fa-minus"></i></button>
                <input class="qty-input" type="number" min="1" value="${qty}" aria-label="Quantity">
                <button class="qty-btn plus" type="button" aria-label="Increase quantity"><i class="fas fa-plus"></i></button>
            </div>
            <div class="price">${window.FlavorStore?.money ? window.FlavorStore.money(line) : `$${line.toFixed(2)}`}</div>
        </div>
    `;
}

function wireActions() {
    const list = document.getElementById('cartItemsList');
    const clearBtn = document.getElementById('clearCartBtn');
    const form = document.getElementById('addressForm');
    const modal = document.getElementById('confirmModal');
    const cancel = document.getElementById('cancelOrderBtn');
    const confirm = document.getElementById('confirmOrderBtn');
    const toast = document.getElementById('toast');
    const couponBtn = document.getElementById('applyCouponBtn');
    const couponInput = document.getElementById('couponInput');
    const shipRadios = Array.from(document.querySelectorAll('input[name="ship"]'));

    if (list) {
        list.addEventListener('click', (e) => {
            const row = e.target.closest('.cart-row');
            if (!row) return;
            const id = row.getAttribute('data-id');
            if (!id) return;

            if (e.target.closest('.remove')) {
                window.FlavorStore?.removeItem?.(id);
                renderCart();
                bumpCartCount();
                return;
            }

            if (e.target.closest('.qty-btn.minus')) {
                const input = row.querySelector('.qty-input');
                const v = Math.max(1, parseInt(input.value || '1', 10) - 1);
                input.value = String(v);
                window.FlavorStore?.setQty?.(id, v);
                renderCart();
                bumpCartCount();
                return;
            }

            if (e.target.closest('.qty-btn.plus')) {
                const input = row.querySelector('.qty-input');
                const v = Math.min(99, parseInt(input.value || '1', 10) + 1);
                input.value = String(v);
                window.FlavorStore?.setQty?.(id, v);
                renderCart();
                bumpCartCount();
            }
        });

        list.addEventListener('input', (e) => {
            const input = e.target.closest('.qty-input');
            if (!input) return;
            const row = input.closest('.cart-row');
            const id = row?.getAttribute('data-id');
            if (!id) return;
            const v = Math.max(1, Math.min(99, parseInt(input.value || '1', 10)));
            input.value = String(v);
            window.FlavorStore?.setQty?.(id, v);
            renderCart();
            bumpCartCount();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            window.FlavorStore?.clearCart?.();
            renderCart();
            bumpCartCount();
            window.FlavorUI?.toast?.('Cart cleared.', 'info');
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const items = window.FlavorStore?.getCartItems?.() || [];
            if (!items.length) {
                window.FlavorUI?.toast?.('Your cart is empty.', 'info');
                return;
            }
            persistAddress();
            openConfirm();
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target?.dataset?.close === 'true') closeConfirm();
        });
    }
    if (cancel) cancel.addEventListener('click', closeConfirm);
    if (confirm) {
        confirm.addEventListener('click', () => {
            // "Place" order: clear cart + success
            const items = window.FlavorStore?.getCartItems?.() || [];
            const totals = window.FlavorStore?.getTotals?.() || { total: 0 };
            const address = window.FlavorStore?.readAddress?.() || null;
            window.FlavorStore?.addOrder?.({
                id: `FH-${Date.now()}`,
                at: new Date().toISOString(),
                items: items.map(it => ({ id: it.product.id, name: it.product.name, qty: it.qty, price: it.product.price })),
                total: totals.total,
                address
            });
            window.FlavorStore?.clearCart?.();
            closeConfirm();
            renderCart();
            bumpCartCount();
            window.FlavorUI?.toast?.('Order placed successfully. We’ll deliver soon.', 'success');
        });
    }

    if (couponBtn && couponInput) {
        couponBtn.addEventListener('click', () => {
            const code = String(couponInput.value || '').trim();
            const current = window.FlavorStore?.readCheckout?.() || { shipping: 'standard', coupon: '' };
            window.FlavorStore?.writeCheckout?.({ ...current, coupon: code });
            updateSummary();
            const totals = window.FlavorStore?.getTotals?.() || {};
            if (code && (totals.discountAmount || 0) > 0) {
                window.FlavorUI?.toast?.('Coupon applied.', 'success');
            } else if (code) {
                window.FlavorUI?.toast?.('Coupon not valid.', 'error');
            } else {
                window.FlavorUI?.toast?.('Coupon cleared.', 'info');
            }
        });
    }

    shipRadios.forEach(r => {
        r.addEventListener('change', () => {
            if (!r.checked) return;
            const current = window.FlavorStore?.readCheckout?.() || { shipping: 'standard', coupon: '' };
            window.FlavorStore?.writeCheckout?.({ ...current, shipping: r.value });
            updateSummary();
        });
    });

    function openConfirm() {
        if (!modal) return;
        const totals = window.FlavorStore?.getTotals?.() || { total: 0 };
        const count = window.FlavorStore?.getCartCount?.() || 0;
        const itemsEl = document.getElementById('modalItems');
        const totalEl = document.getElementById('modalTotal');
        if (itemsEl) itemsEl.textContent = String(count);
        if (totalEl) totalEl.textContent = window.FlavorStore?.money ? window.FlavorStore.money(totals.total) : `$${totals.total.toFixed(2)}`;
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        trapFocus(modal);
    }

    function closeConfirm() {
        if (!modal) return;
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        releaseFocus(modal);
    }

    // ESC closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (modal?.getAttribute('aria-hidden') === 'false') closeConfirm();
    });
}

function updateSummary() {
    const sSub = document.getElementById('sumSubtotal');
    const sDel = document.getElementById('sumDelivery');
    const sTax = document.getElementById('sumTax');
    const sTot = document.getElementById('sumTotal');
    if (!sSub || !sDel || !sTax || !sTot) return;

    const totals = window.FlavorStore?.getTotals?.() || { subtotal: 0, delivery: 0, tax: 0, total: 0, discountAmount: 0 };
    const money = window.FlavorStore?.money || ((v) => `$${v.toFixed(2)}`);
    sSub.textContent = money(totals.subtotal);
    sDel.textContent = totals.delivery === 0 && totals.subtotal > 0 ? 'Free' : money(totals.delivery);
    sTax.textContent = money(totals.tax);
    sTot.textContent = money(totals.total);

    const dRow = document.getElementById('sumDiscountRow');
    const dEl = document.getElementById('sumDiscount');
    if (dRow && dEl) {
        const d = Math.max(0, totals.discountAmount || 0);
        dRow.style.display = d > 0 ? 'flex' : 'none';
        dEl.textContent = `-${money(d)}`;
    }
}

function initCartCount() {
    const update = () => {
        const el = document.getElementById('cartCount');
        if (!el) return;
        el.textContent = String(window.FlavorStore?.getCartCount?.() || 0);
    };
    update();
    window.addEventListener('flavorhub:cart-changed', update);
}

function bumpCartCount() {
    const el = document.getElementById('cartCount');
    if (!el) return;
    el.textContent = String(window.FlavorStore?.getCartCount?.() || 0);
    el.style.transform = 'scale(1.25)';
    window.setTimeout(() => { el.style.transform = 'scale(1)'; }, 260);
}

// --- Reuse small utilities (copied from other pages) ---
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
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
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

function escapeHtml(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function initCheckoutOptions() {
    const checkout = window.FlavorStore?.readCheckout?.() || { shipping: 'standard', coupon: '' };
    const couponInput = document.getElementById('couponInput');
    if (couponInput) couponInput.value = checkout.coupon || '';
    document.querySelectorAll('input[name="ship"]').forEach(r => {
        r.checked = r.value === (checkout.shipping || 'standard');
    });
    updateSummary();
}

function loadAddress() {
    const a = window.FlavorStore?.readAddress?.();
    if (!a) return;
    setVal('addrName', a.name);
    setVal('addrPhone', a.phone);
    setVal('addrLine', a.line);
    setVal('addrCity', a.city);
    setVal('addrZip', a.zip);
    setVal('addrNote', a.note);

    // autosave on input (debounced)
    const form = document.getElementById('addressForm');
    if (!form) return;
    let t = 0;
    form.addEventListener('input', () => {
        window.clearTimeout(t);
        t = window.setTimeout(persistAddress, 220);
    });
}

function persistAddress() {
    window.FlavorStore?.writeAddress?.({
        name: getVal('addrName'),
        phone: getVal('addrPhone'),
        line: getVal('addrLine'),
        city: getVal('addrCity'),
        zip: getVal('addrZip'),
        note: getVal('addrNote')
    });
}

function getVal(id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '') : '';
}

function setVal(id, v) {
    const el = document.getElementById(id);
    if (el) el.value = v || '';
}

// --- Modal focus trap (accessibility) ---
function trapFocus(modal) {
    const card = modal.querySelector('.modal-card');
    if (!card) return;
    const focusables = card.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
    const list = Array.from(focusables).filter(el => !el.hasAttribute('disabled'));
    if (!list.length) return;
    modal.__fhFocusTrap = {
        first: list[0],
        last: list[list.length - 1],
        prev: document.activeElement
    };
    list[0].focus();
    modal.__fhKeyHandler = (e) => {
        if (e.key !== 'Tab') return;
        const state = modal.__fhFocusTrap;
        if (!state) return;
        if (e.shiftKey && document.activeElement === state.first) {
            e.preventDefault();
            state.last.focus();
        } else if (!e.shiftKey && document.activeElement === state.last) {
            e.preventDefault();
            state.first.focus();
        }
    };
    document.addEventListener('keydown', modal.__fhKeyHandler);
}

function releaseFocus(modal) {
    if (modal?.__fhKeyHandler) document.removeEventListener('keydown', modal.__fhKeyHandler);
    const prev = modal?.__fhFocusTrap?.prev;
    modal.__fhKeyHandler = null;
    modal.__fhFocusTrap = null;
    if (prev && prev.focus) prev.focus();
}

