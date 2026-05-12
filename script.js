// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileNav();
    initFilterTabs();
    initScrollReveal();
    initNewsletterForm();
    initSmoothScroll();
    initHeroThumbnails();
    initCardTilt();
    initImageFallbacks();
    initProductNavigation();
    initCartCount();
    initCartNav();
    window.FlavorUI?.registerServiceWorker?.();
});

// ===== Sticky Header =====
function initHeader() {
    const header = document.getElementById('header');
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 50) {
            header.style.boxShadow = '0 4px 30px rgba(0,0,0,0.12)';
        } else {
            header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
        }
        lastScroll = currentScroll;
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.pageYOffset >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
}

// ===== Mobile Navigation =====
function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('nav');
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
    // Close menu on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// ===== Filter Tabs (Popular Section) =====
function initFilterTabs() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.popular-card');
    const popularGrid = document.getElementById('popularGrid');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button state with smooth transition
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            // Get visible and hidden cards
            const visibleCards = [];
            const hiddenCards = [];

            cards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    visibleCards.push(card);
                } else {
                    hiddenCards.push(card);
                }
            });

            // Fade out hidden cards smoothly
            hiddenCards.forEach(card => {
                card.classList.add('is-filtering-out');
                setTimeout(() => {
                    card.classList.add('hidden');
                    card.classList.remove('is-filtering-out');
                }, 400);
            });

            // Stagger elegant fade in for visible cards
            visibleCards.forEach((card, index) => {
                setTimeout(() => {
                    card.classList.remove('hidden');
                    card.classList.add('is-filtering-in');
                    setTimeout(() => {
                        card.classList.remove('is-filtering-in');
                    }, 650);
                }, index * 60);
            });
        });
    });
}

// ===== Hero Thumbnails (swap main image) =====
function initHeroThumbnails() {
    const heroImg = document.getElementById('heroMainImage');
    if (!heroImg) return;

    const thumbs = Array.from(document.querySelectorAll('.hero-thumbnails .thumb-item'));
    if (!thumbs.length) return;

    thumbs.forEach(t => {
        t.addEventListener('click', () => {
            const nextSrc = t.getAttribute('data-hero');
            if (!nextSrc || heroImg.getAttribute('src') === nextSrc) return;

            thumbs.forEach(x => x.classList.remove('active'));
            t.classList.add('active');

            heroImg.classList.add('is-swapping');
            const next = new Image();
            next.decoding = 'async';
            next.src = nextSrc;
            next.onload = () => {
                heroImg.setAttribute('src', nextSrc);
                window.setTimeout(() => heroImg.classList.remove('is-swapping'), 140);
            };
            next.onerror = () => heroImg.classList.remove('is-swapping');
        });
    });
}

// ===== Card Tilt (subtle, premium) =====
function initCardTilt() {
    const cards = document.querySelectorAll('.popular-card, .recipe-card, .blog-card, .featured-card');
    if (!cards.length) return;

    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const maxTilt = 6; // degrees
    const maxLift = 6; // px

    cards.forEach(card => {
        let rafId = 0;

        const onMove = (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const rx = (py - 0.5) * -2; // -1..1
            const ry = (px - 0.5) * 2;  // -1..1

            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                card.style.transform = `translateY(-${maxLift}px) rotateX(${(rx * maxTilt).toFixed(2)}deg) rotateY(${(ry * maxTilt).toFixed(2)}deg)`;
            });
        };

        const onLeave = () => {
            if (rafId) cancelAnimationFrame(rafId);
            card.style.transform = '';
        };

        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
    });
}

// ===== Image Fallback (fix broken images/alt text) =====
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

// ===== Product Navigation (cards -> product.html) =====
function initProductNavigation() {
    const productCards = Array.from(document.querySelectorAll('.product-link[data-product]'));
    if (!productCards.length) return;

    // Prevent nested "Add to cart" button from triggering navigation
    document.querySelectorAll('.add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => e.stopPropagation());
    });

    productCards.forEach(card => {
        card.setAttribute('role', card.getAttribute('role') || 'link');
        card.setAttribute('tabindex', card.getAttribute('tabindex') || '0');

        const go = () => {
            const id = card.getAttribute('data-product');
            if (!id) return;
            window.location.href = `product.html?id=${encodeURIComponent(id)}`;
        };

        card.addEventListener('click', go);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                go();
            }
        });
    });
}

// ===== Scroll Reveal Animation =====
function initScrollReveal() {
    const revealElements = document.querySelectorAll(
        '.featured-card, .popular-card, .recipe-card, .feature-card, .blog-card, .section-header, .offers-inner, .about-inner'
    );
    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => observer.observe(el));
}

// ===== Newsletter Form =====
function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        if (input.value) {
            const btn = form.querySelector('button');
            btn.textContent = 'Subscribed!';
            btn.style.background = '#4caf50';
            input.value = '';
            setTimeout(() => {
                btn.textContent = 'Subscribe';
                btn.style.background = '#2d2d2d';
            }, 2000);
        }
    });
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===== Add to Cart Button Animation =====
document.addEventListener('click', (e) => {
    if (e.target.closest('.add-cart')) {
        const btn = e.target.closest('.add-cart');
        const card = btn.closest('.product-link[data-product]');
        const productId = card?.getAttribute('data-product') || null;
        if (productId && window.FlavorStore?.addToCart) {
            window.FlavorStore.addToCart(productId, 1);
        }
        const img = card?.querySelector('img') || null;
        if (img) flyToCart(img);

        btn.innerHTML = '<i class="fas fa-check"></i>';
        btn.style.background = '#4caf50';
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-plus"></i>';
            btn.style.background = '#c41e3a';
        }, 1500);

        bumpCartCount();
        window.FlavorUI?.toast?.('Added to cart.', 'success');
    }
});

function initCartCount() {
    const update = () => {
        const el = document.querySelector('.cart-count');
        if (!el) return;
        const count = window.FlavorStore?.getCartCount ? window.FlavorStore.getCartCount() : parseInt(el.textContent || '0', 10);
        el.textContent = String(count);
    };
    update();
    window.addEventListener('flavorhub:cart-changed', update);
}

function bumpCartCount() {
    const el = document.querySelector('.cart-count');
    if (!el) return;
    const count = window.FlavorStore?.getCartCount ? window.FlavorStore.getCartCount() : parseInt(el.textContent || '0', 10);
    el.textContent = String(count);
    el.style.transform = 'scale(1.3)';
    setTimeout(() => { el.style.transform = 'scale(1)'; }, 280);
}

function initCartNav() {
    const btn = document.getElementById('cartBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });
}

// ===== Fly to cart animation =====
function flyToCart(imgEl) {
    const cartBtn = document.getElementById('cartBtn');
    if (!cartBtn || !imgEl) return;
    const imgRect = imgEl.getBoundingClientRect();
    const cartRect = cartBtn.getBoundingClientRect();
    if (!imgRect.width || !imgRect.height) return;

    const clone = imgEl.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.position = 'fixed';
    clone.style.left = `${imgRect.left}px`;
    clone.style.top = `${imgRect.top}px`;
    clone.style.width = `${imgRect.width}px`;
    clone.style.height = `${imgRect.height}px`;
    clone.style.borderRadius = '18px';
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

// ===== Staggered Element Animations =====
function initStaggeredAnimations() {
    // Animate featured cards with stagger
    const featuredCards = document.querySelectorAll('.featured-card');
    featuredCards.forEach((card, index) => {
        card.style.animation = `none`;
        card.offsetHeight; // Trigger reflow
        card.style.animation = `bounce-in 0.8s var(--ease-out) ${index * 0.15}s both`;
    });

    // Animate recipe cards with stagger
    const recipeCards = document.querySelectorAll('.recipe-card');
    recipeCards.forEach((card, index) => {
        card.style.animation = `none`;
        card.offsetHeight;
        card.style.animation = `bounce-in 0.8s var(--ease-out) ${index * 0.15}s both`;
    });

    // Animate feature cards with stagger
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach((card, index) => {
        card.style.animation = `none`;
        card.offsetHeight;
        card.style.animation = `bounce-in 0.8s var(--ease-out) ${index * 0.12}s both`;
    });

    // Animate blog cards with stagger
    const blogCards = document.querySelectorAll('.blog-card');
    blogCards.forEach((card, index) => {
        card.style.animation = `none`;
        card.offsetHeight;
        card.style.animation = `bounce-in 0.8s var(--ease-out) ${index * 0.15}s both`;
    });
}

// Call staggered animations after images load
window.addEventListener('load', initStaggeredAnimations);

// Also call after a short delay for dynamic content
setTimeout(initStaggeredAnimations, 500);

// ===== Search Button Toggle =====
const searchBtn = document.getElementById('searchBtn');
if (searchBtn) {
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
