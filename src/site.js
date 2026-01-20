export class Site {
    static init() {
        try {
            const links = document.querySelectorAll('.main-nav a');
            const path = location.pathname.split('/').pop();
            links.forEach(a => {
                const href = a.getAttribute('href');
                if (href && href === path) a.classList.add('active');
            });
        } catch (e) {/* noop */ }
    }
}
Site.init();