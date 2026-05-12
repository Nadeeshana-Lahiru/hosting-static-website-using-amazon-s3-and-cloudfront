// Shared UI helpers: toast + small utilities + SW registration
(function () {
    const TOAST_ID = 'fh_toast_host';

    function ensureToastHost() {
        let host = document.getElementById(TOAST_ID);
        if (host) return host;

        host = document.createElement('div');
        host.id = TOAST_ID;
        host.style.cssText = [
            'position:fixed',
            'left:0',
            'right:0',
            'bottom:18px',
            'z-index:10000',
            'display:flex',
            'justify-content:center',
            'pointer-events:none'
        ].join(';');
        document.body.appendChild(host);
        return host;
    }

    function toast(message, type = 'info') {
        const host = ensureToastHost();
        const card = document.createElement('div');
        const icon = type === 'success'
            ? 'fa-check'
            : type === 'error'
                ? 'fa-triangle-exclamation'
                : 'fa-circle-info';

        card.className = 'fh-toast';
        card.style.cssText = [
            'display:flex',
            'align-items:center',
            'gap:10px',
            'padding:12px 14px',
            'border-radius:999px',
            'background:rgba(18,16,14,0.92)',
            'color:rgba(255,255,255,0.92)',
            'border:1px solid rgba(255,255,255,0.12)',
            'box-shadow:0 18px 55px rgba(0,0,0,0.35)',
            'transform:translateY(10px)',
            'opacity:0',
            'transition:transform 220ms cubic-bezier(0.22,1,0.36,1), opacity 220ms ease'
        ].join(';');
        card.innerHTML = `<i class="fas ${icon}" style="color:${type === 'success' ? '#7ae582' : type === 'error' ? '#ff7b7b' : '#ffd166'}"></i><span>${escapeHtml(message)}</span>`;

        host.appendChild(card);
        requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });

        window.setTimeout(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            window.setTimeout(() => card.remove(), 260);
        }, 2400);
    }

    function escapeHtml(str) {
        return String(str)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        // For file://, SW is usually blocked. Works when served via http(s).
        if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.FlavorUI = { toast, registerServiceWorker };
})();

