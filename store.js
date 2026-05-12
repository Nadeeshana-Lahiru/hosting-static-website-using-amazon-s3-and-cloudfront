// Shared catalog + cart store (localStorage)
(function () {
    const STORAGE_KEY = 'flavorhub.cart.v1';
    const CHECKOUT_KEY = 'flavorhub.checkout.v1';
    const ADDRESS_KEY = 'flavorhub.address.v1';
    const ORDERS_KEY = 'flavorhub.orders.v1';

    // Minimal product catalog used across pages
    const catalog = {
        'grilled-ribeye': {
            id: 'grilled-ribeye',
            name: 'Grilled Ribeye',
            category: 'Steak',
            rating: 4.9,
            calories: 740,
            price: 28.99,
            flags: { hot: true, isNew: false },
            desc: 'Premium ribeye grilled to perfection, finished with herb butter and a smoky char.',
            images: [
                'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Chef-seasoned with house spice blend', 'Served hot and freshly sliced', 'Pairs well with roasted veggies'],
            ingredients: ['Ribeye', 'Sea salt', 'Black pepper', 'Garlic', 'Rosemary', 'Butter'],
            nutrition: { Protein: '58g', Carbs: '12g', Fat: '46g', Sodium: '820mg' }
        },
        'classic-cheese-burger': {
            id: 'classic-cheese-burger',
            name: 'Classic Cheese Burger',
            category: 'Burger',
            rating: 4.8,
            calories: 620,
            price: 14.99,
            flags: { hot: false, isNew: true },
            desc: 'A timeless favorite with melty cheddar, crisp lettuce, and our signature sauce.',
            images: [
                'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Freshly toasted brioche bun', 'Hand-pressed beef patty', 'House-made sauce'],
            ingredients: ['Beef patty', 'Cheddar', 'Brioche bun', 'Lettuce', 'Tomato', 'Onion'],
            nutrition: { Protein: '36g', Carbs: '44g', Fat: '32g', Sodium: '980mg' }
        },
        'margherita-pizza': {
            id: 'margherita-pizza',
            name: 'Margherita Pizza',
            category: 'Pizza',
            rating: 4.7,
            calories: 560,
            price: 16.99,
            flags: { hot: false, isNew: false },
            desc: 'Classic Italian comfort: mozzarella, basil, and rich tomato sauce on a crisp crust.',
            images: [
                'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Stone-baked crust', 'Fresh basil on top', 'Mozzarella stretch perfection'],
            ingredients: ['Flour', 'Tomato sauce', 'Mozzarella', 'Basil', 'Olive oil'],
            nutrition: { Protein: '26g', Carbs: '64g', Fat: '22g', Sodium: '760mg' }
        },
        'pepperoni-pizza': {
            id: 'pepperoni-pizza',
            name: 'Pepperoni Pizza',
            category: 'Pizza',
            rating: 4.8,
            calories: 680,
            price: 18.99,
            flags: { hot: true, isNew: false },
            desc: 'Crispy pepperoni, bubbling cheese, and a bold sauce — crowd-pleasing every time.',
            images: [
                'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Spicy pepperoni bites', 'Extra cheese option', 'Oven-finished crisp'],
            ingredients: ['Flour', 'Tomato sauce', 'Mozzarella', 'Pepperoni', 'Oregano'],
            nutrition: { Protein: '30g', Carbs: '66g', Fat: '30g', Sodium: '1040mg' }
        },
        'grilled-chicken': {
            id: 'grilled-chicken',
            name: 'Grilled Chicken',
            category: 'Chicken',
            rating: 4.6,
            calories: 510,
            price: 18.99,
            flags: { hot: false, isNew: false },
            desc: 'Lean grilled chicken with a savory marinade and a smoky finish.',
            images: [
                'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['High protein, low fuss', 'Marinated overnight', 'Served with fresh greens'],
            ingredients: ['Chicken', 'Olive oil', 'Paprika', 'Garlic', 'Lemon', 'Herbs'],
            nutrition: { Protein: '52g', Carbs: '14g', Fat: '18g', Sodium: '620mg' }
        },
        'bbq-bacon-burger': {
            id: 'bbq-bacon-burger',
            name: 'BBQ Bacon Burger',
            category: 'Burger',
            rating: 4.7,
            calories: 790,
            price: 16.99,
            flags: { hot: true, isNew: false },
            desc: 'Smoky BBQ glaze, crispy bacon, and a juicy patty stacked high.',
            images: [
                'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Smoky BBQ sauce', 'Crispy bacon strips', 'Melty cheddar'],
            ingredients: ['Beef patty', 'Bacon', 'BBQ sauce', 'Cheddar', 'Brioche bun'],
            nutrition: { Protein: '40g', Carbs: '48g', Fat: '44g', Sodium: '1220mg' }
        },
        'chocolate-cake': {
            id: 'chocolate-cake',
            name: 'Chocolate Cake',
            category: 'Dessert',
            rating: 4.9,
            calories: 450,
            price: 9.99,
            flags: { hot: false, isNew: true },
            desc: 'Moist chocolate layers with silky ganache — pure indulgence.',
            images: [
                'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Rich ganache topping', 'Soft crumb texture', 'Perfect with coffee'],
            ingredients: ['Cocoa', 'Flour', 'Eggs', 'Butter', 'Sugar', 'Cream'],
            nutrition: { Protein: '6g', Carbs: '52g', Fat: '24g', Sodium: '260mg' }
        },
        'mixed-grill-platter': {
            id: 'mixed-grill-platter',
            name: 'Mixed Grill Platter',
            category: 'Grill',
            rating: 4.9,
            calories: 880,
            price: 32.99,
            flags: { hot: true, isNew: false },
            desc: 'A feast of grilled favorites — perfect for sharing and celebrating.',
            images: [
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=88',
                'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=86',
                'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=1400&q=86'
            ],
            details: ['Includes steak + chicken bites', 'House dipping sauces', 'Great for 2–3 people'],
            ingredients: ['Steak', 'Chicken', 'Spices', 'Sauces', 'Seasonal sides'],
            nutrition: { Protein: '74g', Carbs: '18g', Fat: '56g', Sodium: '1320mg' }
        },
        // Featured “category” links (still orderable as bundles)
        'gourmet-burgers': {
            id: 'gourmet-burgers',
            name: 'Gourmet Burgers',
            category: 'Burger',
            rating: 4.8,
            calories: 720,
            price: 12.99,
            flags: { hot: false, isNew: true },
            desc: 'Handcrafted gourmet burgers with bold flavors and premium ingredients.',
            images: [
                'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1400&q=88'
            ],
            details: ['Curated burger selection', 'Best value bundle', 'Chef recommended'],
            ingredients: ['Beef', 'Cheese', 'Brioche', 'Fresh veggies'],
            nutrition: { Protein: '34g', Carbs: '48g', Fat: '28g', Sodium: '920mg' }
        },
        'prime-steaks': {
            id: 'prime-steaks',
            name: 'Prime Steaks',
            category: 'Steak',
            rating: 4.9,
            calories: 820,
            price: 24.99,
            flags: { hot: true, isNew: false },
            desc: 'Premium cuts, expertly grilled, finished with signature seasoning and sauces.',
            images: [
                'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=88'
            ],
            details: ['Chef selection', 'Prime cuts only', 'Sear + rest perfection'],
            ingredients: ['Prime steak', 'Herbs', 'Butter', 'Seasoning'],
            nutrition: { Protein: '60g', Carbs: '10g', Fat: '48g', Sodium: '840mg' }
        },
        'italian-pasta': {
            id: 'italian-pasta',
            name: 'Italian Pasta',
            category: 'Pasta',
            rating: 4.7,
            calories: 610,
            price: 14.99,
            flags: { hot: false, isNew: false },
            desc: 'Comforting Italian pasta, made creamy, rich, and full of authentic flavor.',
            images: [
                'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1400&q=88'
            ],
            details: ['Authentic style', 'Creamy and rich', 'Family favorite'],
            ingredients: ['Pasta', 'Cream', 'Garlic', 'Herbs'],
            nutrition: { Protein: '22g', Carbs: '72g', Fat: '20g', Sodium: '740mg' }
        }
    };

    function safeParseCart(raw) {
        try {
            const parsed = JSON.parse(raw || 'null');
            if (!parsed || typeof parsed !== 'object') return {};
            return parsed;
        } catch {
            return {};
        }
    }

    function safeParse(raw, fallback) {
        try {
            const parsed = JSON.parse(raw || 'null');
            return parsed == null ? fallback : parsed;
        } catch {
            return fallback;
        }
    }

    function readCart() {
        return safeParseCart(localStorage.getItem(STORAGE_KEY));
    }

    function writeCart(cart) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        window.dispatchEvent(new CustomEvent('flavorhub:cart-changed', { detail: { cart } }));
    }

    function normalizeQty(qty) {
        const n = Math.max(1, Math.min(99, Number.isFinite(qty) ? qty : parseInt(String(qty || '1'), 10)));
        return Number.isFinite(n) ? n : 1;
    }

    function addToCart(id, qty = 1) {
        if (!catalog[id]) return;
        const cart = readCart();
        cart[id] = normalizeQty((cart[id] || 0) + normalizeQty(qty));
        writeCart(cart);
    }

    function setQty(id, qty) {
        if (!catalog[id]) return;
        const cart = readCart();
        const next = normalizeQty(qty);
        cart[id] = next;
        writeCart(cart);
    }

    function removeItem(id) {
        const cart = readCart();
        if (cart[id] == null) return;
        delete cart[id];
        writeCart(cart);
    }

    function clearCart() {
        writeCart({});
    }

    function getCartItems() {
        const cart = readCart();
        return Object.entries(cart)
            .filter(([id, qty]) => catalog[id] && qty > 0)
            .map(([id, qty]) => ({ product: catalog[id], qty: normalizeQty(qty) }));
    }

    function getCartCount() {
        return getCartItems().reduce((sum, it) => sum + it.qty, 0);
    }

    function readCheckout() {
        const v = safeParse(localStorage.getItem(CHECKOUT_KEY), { shipping: 'standard', coupon: '' });
        return {
            shipping: v?.shipping === 'express' ? 'express' : 'standard',
            coupon: String(v?.coupon || '').trim()
        };
    }

    function writeCheckout(next) {
        const v = {
            shipping: next?.shipping === 'express' ? 'express' : 'standard',
            coupon: String(next?.coupon || '').trim()
        };
        localStorage.setItem(CHECKOUT_KEY, JSON.stringify(v));
        window.dispatchEvent(new CustomEvent('flavorhub:cart-changed', { detail: { cart: readCart() } }));
    }

    function readAddress() {
        const a = safeParse(localStorage.getItem(ADDRESS_KEY), null);
        if (!a || typeof a !== 'object') return null;
        return {
            name: String(a.name || ''),
            phone: String(a.phone || ''),
            line: String(a.line || ''),
            city: String(a.city || ''),
            zip: String(a.zip || ''),
            note: String(a.note || '')
        };
    }

    function writeAddress(address) {
        const a = {
            name: String(address?.name || ''),
            phone: String(address?.phone || ''),
            line: String(address?.line || ''),
            city: String(address?.city || ''),
            zip: String(address?.zip || ''),
            note: String(address?.note || '')
        };
        localStorage.setItem(ADDRESS_KEY, JSON.stringify(a));
    }

    function getDiscount(subtotal, couponRaw) {
        const c = String(couponRaw || '').trim().toUpperCase();
        if (!c) return { code: '', amount: 0 };
        if (c === 'FLAVOR10') return { code: c, amount: subtotal * 0.10 };
        if (c === 'WELCOME5') return { code: c, amount: 5 };
        return { code: c, amount: 0 };
    }

    function getTotals(opts) {
        const items = getCartItems();
        const subtotal = items.reduce((sum, it) => sum + it.qty * it.product.price, 0);
        const checkout = opts || readCheckout();
        const shipping = checkout?.shipping === 'express' ? 'express' : 'standard';

        const baseDelivery = items.length
            ? (shipping === 'express' ? 6.99 : 3.99)
            : 0;
        const delivery = subtotal > 30 ? 0 : baseDelivery;

        const discount = getDiscount(subtotal, checkout?.coupon);
        const discountAmount = Math.min(subtotal, Math.max(0, discount.amount));

        const taxable = Math.max(0, subtotal - discountAmount);
        const tax = taxable * 0.06;
        const total = taxable + delivery + tax;
        return { subtotal, delivery, tax, total, shipping, discountCode: discount.code, discountAmount };
    }

    function money(v) {
        return `$${(Math.round(v * 100) / 100).toFixed(2)}`;
    }

    function readOrders() {
        const orders = safeParse(localStorage.getItem(ORDERS_KEY), []);
        return Array.isArray(orders) ? orders : [];
    }

    function addOrder(order) {
        const orders = readOrders();
        orders.unshift(order);
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 3)));
    }

    window.FlavorStore = {
        catalog,
        readCart,
        addToCart,
        setQty,
        removeItem,
        clearCart,
        getCartItems,
        getCartCount,
        readCheckout,
        writeCheckout,
        readAddress,
        writeAddress,
        getTotals,
        money
        ,
        readOrders,
        addOrder
    };
})();

