(() => {
    const header = document.querySelector('.site-header');
    const menu = header.querySelector('.site-menu');
    const menuToggle = menu.querySelector('summary');
    const compactMenu = matchMedia('(max-width: 1000px)');
    const navLinks = [...menu.querySelectorAll('nav a')];
    const sections = navLinks.map(link => document.querySelector(link.hash));
    let activeIndex = -1;
    let updateQueued = false;

    function syncMenu() {
        menu.open = !compactMenu.matches;
    }

    function updateActiveSection() {
        updateQueued = false;
        const cutoff = Math.max(header.getBoundingClientRect().bottom + 18, innerHeight * 0.28);
        const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        let index = 0;
        if (atBottom) {
            index = sections.length - 1;
        } else {
            sections.forEach((section, i) => {
                if (section.getBoundingClientRect().top <= cutoff) index = i;
            });
        }
        if (index === activeIndex) return;
        navLinks[activeIndex]?.removeAttribute('aria-current');
        navLinks[index].setAttribute('aria-current', 'location');
        activeIndex = index;
    }

    function scheduleActiveUpdate() {
        if (updateQueued) return;
        updateQueued = true;
        requestAnimationFrame(updateActiveSection);
    }

    function updateHeaderHeight() {
        const height = Math.ceil(header.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--sticky-header-height', height + 'px');
        scheduleActiveUpdate();
    }

    syncMenu();
    updateHeaderHeight();
    compactMenu.addEventListener('change', syncMenu);
    window.addEventListener('scroll', scheduleActiveUpdate, { passive: true });
    window.addEventListener('resize', updateHeaderHeight);
    window.addEventListener('pageshow', scheduleActiveUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(updateHeaderHeight).observe(header);

    menu.querySelector('nav').addEventListener('click', event => {
        if (compactMenu.matches && event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && compactMenu.matches && menu.open) {
            menu.open = false;
            menuToggle.focus();
        }
    });

    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const reveals = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('section-enter');
                reveals.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -60px 0px' });
        document.querySelectorAll('main > .section').forEach(section => reveals.observe(section));
    }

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
