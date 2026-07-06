document.addEventListener('DOMContentLoaded', function () {
    const nav = document.querySelector('nav');
    if (!nav) return;

    const ul = nav.querySelector('ul');
    if (!ul) return;

    const loginDiv = nav.querySelector('.login-signup');

    const hamburger = document.createElement('button');
    hamburger.className = 'hamburger';
    hamburger.setAttribute('aria-label', 'Toggle navigation');
    hamburger.innerHTML = '<span></span><span></span><span></span>';

    if (loginDiv) {
        nav.insertBefore(hamburger, loginDiv);
    } else {
        nav.appendChild(hamburger);
    }

    if (loginDiv) {
        const loginAnchor = loginDiv.querySelector('a');
        if (loginAnchor) {
            const li = document.createElement('li');
            li.className = 'mobile-login-item';
            const a = document.createElement('a');
            a.href = loginAnchor.getAttribute('href');
            a.textContent = loginAnchor.textContent.trim();
            li.appendChild(a);
            ul.appendChild(li);
        }
    }

    hamburger.addEventListener('click', function (e) {
        e.stopPropagation();
        hamburger.classList.toggle('open');
        ul.classList.toggle('open');
    });

    ul.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            hamburger.classList.remove('open');
            ul.classList.remove('open');
        });
    });

    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target)) {
            hamburger.classList.remove('open');
            ul.classList.remove('open');
        }
    });
});
