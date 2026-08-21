/*
 * nav.js — single source of truth for the Babylon Redux site header.
 *
 * Every page carries an empty `<header class="header" data-nav></header>`
 * placeholder and loads this file with `<script src="nav.js" defer></script>`.
 * On DOMContentLoaded the script renders the navigation markup into that
 * placeholder, marks the current page's link with aria-current, and wires up
 * the dropdown toggle, outside-click / Escape / resize closing, and roving
 * arrow-key navigation. This replaces ~80–120 lines of identical markup +
 * script that used to be copy-pasted into all eight pages.
 */
(() => {
    'use strict';

    // The canonical navigation. Order is meaningful (matches the card grid on
    // the home page). `file` is matched against the current URL to set the
    // active link automatically, so no per-page customization is needed.
    const NAV_LINKS = [
        { file: 'index.html',     label: 'Home' },
        { file: 'ring.html',      label: 'Mood Ring' },
        { file: 'fragments.html', label: 'Tower Fragments' },
        { file: 'signal.html',    label: 'Star Signal' },
        { file: 'loop.html',      label: 'Index Loop' },
        { file: 'cipher.html',    label: 'Cipher Text' },
        { file: 'library.html',   label: 'Resources' },
    ];

    // Resolve the current page's filename. Empty segments and extensionless
    // directory paths (including "/babylon-redux") represent the home page.
    function currentFile() {
        const path = window.location.pathname;
        const last = path.substring(path.lastIndexOf('/') + 1);
        return last === '' || !last.includes('.') ? 'index.html' : last;
    }

    function buildHeader(host) {
        const active = currentFile();
        const items = NAV_LINKS.map(({ file, label }) => {
            const isCurrent = file === active;
            const current = isCurrent ? ' aria-current="page"' : '';
            return `<li role="none"><a href="${file}" class="nav-link" role="menuitem"${current}>${label}</a></li>`;
        }).join('\n                ');

        host.innerHTML = `
        <nav class="nav" aria-label="Main navigation">
            <button type="button" class="dropdown-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Toggle menu">
                Menu
            </button>
            <ul class="nav-links" role="menu" id="navMenu">
                ${items}
            </ul>
        </nav>`;
    }

    function wireBehavior(host) {
        const dropdownToggle = host.querySelector('.dropdown-toggle');
        const navLinks = host.querySelector('.nav-links');
        if (!dropdownToggle || !navLinks) return;

        let isDropdownOpen = false;

        function closeDropdown() {
            navLinks.classList.remove('active');
            dropdownToggle.classList.remove('active');
            dropdownToggle.setAttribute('aria-expanded', 'false');
            isDropdownOpen = false;
        }

        function openDropdown() {
            navLinks.classList.add('active');
            dropdownToggle.classList.add('active');
            dropdownToggle.setAttribute('aria-expanded', 'true');
            isDropdownOpen = true;
        }

        // Toggle on button click.
        dropdownToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            isDropdownOpen ? closeDropdown() : openDropdown();
        });

        // Close when clicking outside the nav.
        document.addEventListener('click', (e) => {
            if (isDropdownOpen && !host.contains(e.target)) {
                closeDropdown();
            }
        });

        // Close on Escape.
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isDropdownOpen) {
                closeDropdown();
            }
        });

        // Close when resizing up to desktop width.
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && isDropdownOpen) {
                closeDropdown();
            }
        });

        // Roving keyboard navigation within the menu.
        navLinks.addEventListener('keydown', (e) => {
            const items = [...navLinks.querySelectorAll('.nav-link')];
            const currentIndex = items.indexOf(document.activeElement);

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    items[(currentIndex + 1) % items.length].focus();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    items[currentIndex > 0 ? currentIndex - 1 : items.length - 1].focus();
                    break;
                case 'Home':
                    e.preventDefault();
                    items[0].focus();
                    break;
                case 'End':
                    e.preventDefault();
                    items[items.length - 1].focus();
                    break;
            }
        });
    }

    function init() {
        const host = document.querySelector('[data-nav]');
        if (!host) return;
        buildHeader(host);
        wireBehavior(host);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
