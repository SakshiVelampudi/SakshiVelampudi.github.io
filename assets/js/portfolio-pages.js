(() => {
    const main = document.querySelector('#portfolio-main');
    const menu = document.querySelector('.site-menu');
    const menuToggle = menu.querySelector('summary');
    const compactMenu = matchMedia('(max-width: 1000px)');
    const pages = [...main.querySelectorAll(':scope > section[id]')];
    const routes = new Map(pages.map(page => ['#' + page.id, page]));
    const navLinks = [...menu.querySelectorAll('nav a')];
    const home = routes.get('#sakshi');

    function syncMenu() {
        menu.open = !compactMenu.matches;
    }

    function resetScroll() {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    function showPage(moveFocus) {
        const current = routes.get(location.hash) || home;
        pages.forEach(page => {
            page.hidden = page !== current;
            page.classList.toggle('section-enter', page === current && page !== home);
        });
        navLinks.forEach(link => {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        if (compactMenu.matches) menu.open = false;
        if (moveFocus) {
            current.tabIndex = -1;
            current.focus({ preventScroll: true });
        }
        resetScroll();
    }

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    syncMenu();
    showPage(false);
    compactMenu.addEventListener('change', syncMenu);
    window.addEventListener('hashchange', () => showPage(true));
    window.addEventListener('load', resetScroll, { once: true });
    window.addEventListener('pageshow', event => {
        if (event.persisted) showPage(false);
    });

    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (link.hash === '#portfolio-main') {
            event.preventDefault();
            main.focus({ preventScroll: true });
            resetScroll();
        } else if (routes.has(link.hash) && (location.hash || '#sakshi') === link.hash) {
            event.preventDefault();
            showPage(true);
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && compactMenu.matches && menu.open) {
            menu.open = false;
            menuToggle.focus();
        }
    });

    const expertise = document.querySelector('.expertise');
    const tabs = [...expertise.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

    function selectTab(index, moveFocus = false) {
        tabs.forEach((tab, i) => {
            const selected = i === index;
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
            panels[i].hidden = !selected;
        });
        if (moveFocus) tabs[index].focus();
    }

    selectTab(0);
    expertise.dataset.ready = '';
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(index));
        tab.addEventListener('keydown', event => {
            const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
            let next;
            if (step) next = (index + step + tabs.length) % tabs.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = tabs.length - 1;
            else return;
            event.preventDefault();
            selectTab(next, true);
        });
    });
})();
