/* ==============================================
   THEME.JS — Dark Mode Toggle + Accessibility
   ============================================== */

(function () {
    /* ── 1. Apply saved theme immediately (no flash) ── */
    const saved = localStorage.getItem('sfTheme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);

    document.addEventListener('DOMContentLoaded', function () {

        /* ── 2. Inject skip-to-content link ── */
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        document.body.insertBefore(skipLink, document.body.firstChild);

        /* ── 3. Mark the main landmark ── */
        const firstSection = document.querySelector('section, main, .inner-section, .login-signup-section, .signup-section, .login-section');
        if (firstSection && !firstSection.id) firstSection.id = 'main-content';
        if (firstSection) firstSection.setAttribute('tabindex', '-1');

        /* ── 4. Inject dark mode toggle button into nav ── */
        const nav = document.querySelector('nav');
        if (nav) {
            const toggle = document.createElement('button');
            toggle.className = 'theme-toggle';
            toggle.setAttribute('aria-label', 'Toggle dark mode');
            toggle.setAttribute('aria-pressed', saved === 'dark' ? 'true' : 'false');
            toggle.textContent = saved === 'dark' ? '☀️' : '🌙';

            const loginDiv = nav.querySelector('.login-signup');
            const hamburger = nav.querySelector('.hamburger');

            if (loginDiv) {
                nav.insertBefore(toggle, loginDiv);
            } else if (hamburger) {
                nav.insertBefore(toggle, hamburger);
            } else {
                nav.appendChild(toggle);
            }

            toggle.addEventListener('click', function () {
                const current = document.documentElement.getAttribute('data-theme');
                const next = current === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                localStorage.setItem('sfTheme', next);
                toggle.textContent = next === 'dark' ? '☀️' : '🌙';
                toggle.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
                toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
            });
        }

        /* ── 5. Improve hamburger accessibility ── */
        const hamburger = document.querySelector('.hamburger');
        const navUl = document.querySelector('nav ul');
        if (hamburger && navUl) {
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-controls', 'primary-nav');
            navUl.id = 'primary-nav';

            hamburger.addEventListener('click', function () {
                const expanded = hamburger.getAttribute('aria-expanded') === 'true';
                hamburger.setAttribute('aria-expanded', String(!expanded));
            });

            /* Close on Escape key */
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && navUl.classList.contains('open')) {
                    navUl.classList.remove('open');
                    hamburger.classList.remove('open');
                    hamburger.setAttribute('aria-expanded', 'false');
                    hamburger.focus();
                }
            });
        }

        /* ── 6. Add aria-label to nav ── */
        const nav2 = document.querySelector('nav');
        if (nav2 && !nav2.getAttribute('aria-label')) {
            nav2.setAttribute('aria-label', 'Main navigation');
        }

        /* ── 7. Back-to-top button ── */
        const btt = document.createElement('button');
        btt.className = 'back-to-top';
        btt.setAttribute('aria-label', 'Back to top');
        btt.innerHTML = '&#8679;';
        document.body.appendChild(btt);

        window.addEventListener('scroll', function () {
            if (window.scrollY > 300) {
                btt.classList.add('visible');
            } else {
                btt.classList.remove('visible');
            }
        }, { passive: true });

        btt.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        /* ── 8. Ensure all images without alt text get one ── */
        document.querySelectorAll('img:not([alt])').forEach(function (img) {
            img.setAttribute('alt', '');
        });

        /* ── 9. Nav: swap "Login/Signup" → "My Account" when signed in ── */
        const loginLink = document.querySelector('.login-signup a');
        if (loginLink && localStorage.getItem('token')) {
            loginLink.textContent = 'My Account';
            loginLink.href = 'account.html';
        }
    });
})();
