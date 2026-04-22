/* =========================================
   SIBE – script.js
   Splash Auto-Dismiss · Canvas FX (Emojis) · Dark Mode · Reveal
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* --------------------------------------------------
       1. SPLASH SCREEN (Auto-dismiss, no button)
       -------------------------------------------------- */
    const splash = document.getElementById('splash');
    const splashBar = document.getElementById('splash-bar');
    const mainSite = document.getElementById('main-site');

    let splashDone = false;

    // Splash canvas – mini stars / sparkles
    (function initSplashCanvas() {
        const c = document.getElementById('splash-canvas');
        if (!c) return;
        const ctx = c.getContext('2d');
        c.width = window.innerWidth;
        c.height = window.innerHeight;

        const stars = Array.from({ length: 150 }, () => ({
            x: Math.random() * c.width,
            y: Math.random() * c.height,
            r: Math.random() * 2.5 + 1,
            a: Math.random(),
            da: (Math.random() - 0.5) * 0.03,
            vx: (Math.random() - 0.5) * 2.5,
            vy: (Math.random() - 0.5) * 2.5,
        }));

        function drawStars() {
            ctx.clearRect(0, 0, c.width, c.height);
            for (const s of stars) {
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(248,145,187,${s.a})`;
                ctx.fill();
                s.a += s.da;
                if (s.a < 0.05 || s.a > 1) s.da *= -1;
                s.x += s.vx;
                s.y += s.vy;
                if (s.x < 0) s.x = c.width;
                if (s.x > c.width) s.x = 0;
                if (s.y < 0) s.y = c.height;
                if (s.y > c.height) s.y = 0;
            }
            if (!splashDone) requestAnimationFrame(drawStars);
        }
        drawStars();
    })();

    function hideSplash() {
        if (splashDone) return;
        splashDone = true;
        splash.classList.add('out');
        mainSite.classList.remove('hidden');
        setTimeout(() => { splash.style.display = 'none'; }, 900);
        triggerReveal();  // kick off reveal animations
        countUpStats();   // animate counters
    }

    // Auto-fill progress bar and dismiss
    setTimeout(() => { if (splashBar) splashBar.style.width = '100%'; }, 50);
    setTimeout(hideSplash, 2800);


    /* --------------------------------------------------
       2. MAIN PAGE BACKGROUND CANVAS – floating emojis
       -------------------------------------------------- */
    let bgCtx, bgCanvas, bgSymbols = [], bgRAF;

    function initBgCanvas() {
        bgCanvas = document.getElementById('bg-canvas');
        if (!bgCanvas) return;
        bgCtx = bgCanvas.getContext('2d');
        resizeBg();
        window.addEventListener('resize', resizeBg);
        createSymbols();
        animateBg();
    }

    function resizeBg() {
        if (!bgCanvas) return;
        bgCanvas.width = window.innerWidth;
        // make sure it covers the whole document height
        bgCanvas.height = document.documentElement.scrollHeight || document.body.scrollHeight;
    }

    function createSymbols() {
        bgSymbols = [];
        const count = window.innerWidth < 768 ? 40 : 80;
        for (let i = 0; i < count; i++) {
            bgSymbols.push({
                x: Math.random() * bgCanvas.width,
                y: Math.random() * bgCanvas.height,
                r: Math.random() * 3 + 1,
                a: Math.random() * 0.4 + 0.1, // opacity
                vx: (Math.random() - 0.5) * 1.5,
                vy: (Math.random() - 0.5) * 1.5,
                da: (Math.random() - 0.5) * 0.015
            });
        }
    }

    function animateBg() {
        // Redraw at full height in case of dynamic resizes
        bgCanvas.height = document.documentElement.scrollHeight || document.body.scrollHeight;
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        for (const s of bgSymbols) {
            bgCtx.beginPath();
            bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            
            // Check if dark theme is active from HTML attribute
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            bgCtx.fillStyle = isDark ? `rgba(248,145,187,${s.a})` : `rgba(241,62,147,${s.a})`;
            bgCtx.fill();

            s.a += s.da;
            if (s.a < 0.05 || s.a > 0.6) s.da *= -1;

            s.x += s.vx;
            s.y += s.vy;

            // wrap around bounds
            if (s.x < -50) s.x = bgCanvas.width + 50;
            if (s.x > bgCanvas.width + 50) s.x = -50;
            if (s.y < -50) s.y = bgCanvas.height + 50;
            if (s.y > bgCanvas.height + 50) s.y = -50;
        }
        bgRAF = requestAnimationFrame(animateBg);
    }

    // Initialize Main Background immediately!
    initBgCanvas();


    /* --------------------------------------------------
       3. DARK MODE – Circle-With-Blur View Transitions
       -------------------------------------------------- */
    const html = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');

    const saved = localStorage.getItem('sibe-theme');
    if (saved) {
        html.setAttribute('data-theme', saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        html.setAttribute('data-theme', 'dark');
    }

    function applyTheme(t) {
        html.setAttribute('data-theme', t);
        localStorage.setItem('sibe-theme', t);
        // Refresh canvas height just in case theme shifts layout slightly
        setTimeout(resizeBg, 100); 
    }

    toggleBtn?.addEventListener('click', (e) => {
        const isDark = html.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';

        if (!document.startViewTransition) {
            applyTheme(next);
            return;
        }

        document.startViewTransition(() => applyTheme(next));
    });


    /* --------------------------------------------------
       4. MOBILE MENU
       -------------------------------------------------- */
    const menuBtn = document.getElementById('menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if(menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const open = navLinks.classList.toggle('open');
            const spans = menuBtn.querySelectorAll('span');
            spans[0].style.transform = open ? 'rotate(45deg) translate(5px, 6px)' : '';
            spans[1].style.opacity = open ? '0' : '1';
            spans[2].style.transform = open ? 'rotate(-45deg) translate(5px, -6px)' : '';
            document.body.style.overflow = open ? 'hidden' : '';
        });

        navLinks.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                navLinks.classList.remove('open');
                [0, 1, 2].forEach(i => { menuBtn.querySelectorAll('span')[i].style = ''; });
                document.body.style.overflow = '';
            });
        });
    }

    /* --------------------------------------------------
       5. NAVBAR SCROLL STYLE
       -------------------------------------------------- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar?.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });


    /* --------------------------------------------------
       6. SCROLL REVEAL (IntersectionObserver)
       -------------------------------------------------- */
    function triggerReveal() {
        const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-fade, .word-reveal');
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        els.forEach(el => io.observe(el));
    }


    /* --------------------------------------------------
       7. COUNT-UP STATS
       -------------------------------------------------- */
    function countUpStats() {
        const nums = document.querySelectorAll('.stat-num');
        nums.forEach(el => {
            const target = +el.dataset.target;
            const step = Math.max(1, Math.ceil(target / 60)); // ensure at least step of 1
            let cur = 0;
            const tick = setInterval(() => {
                cur += step;
                if (cur >= target) { cur = target; clearInterval(tick); }
                el.textContent = cur;
            }, 30);
        });
    }


    /* --------------------------------------------------
       8. FOOTER YEAR
       -------------------------------------------------- */
    const yr = document.getElementById('yr');
    if (yr) yr.textContent = new Date().getFullYear();

});
