/* =========================================================================
   共用動態效果（index.html / about.html）
   放在 </body> 前載入；所有效果都會在手機 / 減少動態效果設定下降級
   ========================================================================= */
(function () {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canAnimate = !reduce && window.innerWidth >= 768;

    /* ---------- 注入共用元素：進度條、顆粒、背景畫布 ---------- */
    const bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.prepend(bar);

    const grain = document.createElement('div');
    grain.className = 'grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.prepend(grain);

    const blob = document.querySelector('.blob');
    const bgLayer = blob ? blob.parentElement : null;
    let cvs = null, glow = null;
    if (bgLayer) {
        cvs = document.createElement('canvas');
        cvs.id = 'bg-field';
        cvs.setAttribute('aria-hidden', 'true');
        glow = document.createElement('div');
        glow.id = 'cursor-glow';
        bgLayer.append(cvs, glow);
    }

    /* ---------- 導覽列：目前頁面標示 ---------- */
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav a.transition-colors').forEach(a => {
        const href = a.getAttribute('href') || '';
        if (href === page) a.setAttribute('aria-current', 'page');
    });

    /* ---------- 尚未填寫的連結 ----------
       網址含 YOUR_ 的連結：本機預覽時以虛線標示，上線後自動隱藏，避免出現壞連結。
       data-file 的檔案連結（履歷、海報）：上線後若檔案不存在也會自動隱藏。 */
    const isLocal = location.protocol === 'file:' || /^(localhost|127\.|192\.168\.)/.test(location.hostname);
    function hideLink(a) {
        const wrap = a.closest('[data-todo-wrap]');
        (wrap || a).remove();
    }
    document.querySelectorAll('a[href*="YOUR_"]').forEach(a => {
        if (isLocal) { a.classList.add('todo-link'); a.title = '尚未設定網址'; }
        else hideLink(a);
    });
    if (!isLocal) {
        const checked = {};
        document.querySelectorAll('a[data-file]').forEach(a => {
            const href = a.getAttribute('href');
            checked[href] = checked[href] || fetch(href, { method: 'HEAD' }).then(r => r.ok).catch(() => false);
            checked[href].then(ok => { if (!ok) hideLink(a); });
        });
    }

    /* ---------- 經歷時間軸：捲動時依序亮起 ---------- */
    document.querySelectorAll('[data-timeline]').forEach(tl => {
        const items = tl.querySelectorAll('.tl-item');
        const fill = document.createElement('span');
        fill.className = 'tl-fill';
        tl.prepend(fill);
        if (reduce || !('IntersectionObserver' in window)) {
            items.forEach(i => i.classList.add('is-on'));
            fill.style.setProperty('--p', 1);
            return;
        }
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); }
        }), { rootMargin: '0px 0px -30% 0px' });
        items.forEach(i => io.observe(i));
        const update = () => {
            const r = tl.getBoundingClientRect();
            const p = Math.min(Math.max((innerHeight * 0.7 - r.top) / r.height, 0), 1);
            fill.style.setProperty('--p', p.toFixed(3));
        };
        addEventListener('scroll', update, { passive: true });
        addEventListener('resize', update);
        update();
    });

    /* ---------- 捲動進度條 + 導覽列收合 ---------- */
    const nav = document.querySelector('nav');
    let ticking = false;
    function onScroll() {
        const max = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
        if (nav) nav.classList.toggle('nav-scrolled', scrollY > 40);
        ticking = false;
    }
    addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    /* ---------- 文字解碼效果：data-scramble ---------- */
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*/<>';
    function scramble(el) {
        if (el._busy || reduce) return;
        el._busy = true;
        const final = el.dataset.text || (el.dataset.text = el.textContent.trim());
        const dur = 1100, start = performance.now();
        (function frame(now) {
            const p = Math.min((now - start) / dur, 1);
            const reveal = Math.floor(p * final.length);
            let out = '';
            for (let i = 0; i < final.length; i++) {
                const c = final[i];
                out += (i < reveal || ' ,-.'.includes(c)) ? c : CHARS[Math.random() * CHARS.length | 0];
            }
            el.textContent = out;
            if (p < 1) requestAnimationFrame(frame);
            else { el.textContent = final; el._busy = false; }
        })(start);
    }
    document.querySelectorAll('[data-scramble]').forEach((el, i) => {
        setTimeout(() => scramble(el), 350 + i * 180);
        if (fine) el.addEventListener('mouseenter', () => scramble(el));
    });

    /* ---------- 卡片聚光 + 3D 傾斜 ---------- */
    if (fine) {
        const cards = document.querySelectorAll('.glass-card[onclick^="openModal"], [data-spot]');
        cards.forEach(card => {
            card.classList.add('spot-card');
            const tilt = !reduce && card.matches('[onclick^="openModal"]');
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                const x = e.clientX - r.left, y = e.clientY - r.top;
                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');
                if (tilt) {
                    const rx = (y / r.height - 0.5) * -5;
                    const ry = (x / r.width - 0.5) * 5;
                    card.style.transform = 'perspective(1100px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
                }
            });
            if (tilt) {
                card.addEventListener('pointerenter', () => {
                    card.style.transition = 'transform .2s ease-out, box-shadow .3s ease, background-color .3s ease';
                });
                card.addEventListener('pointerleave', () => {
                    card.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1), box-shadow .3s ease, background-color .3s ease';
                    card.style.transform = '';
                });
            }
        });
    }

    /* ---------- 磁吸按鈕 ---------- */
    if (fine && !reduce) {
        document.querySelectorAll('.magnetic').forEach(b => {
            b.addEventListener('pointermove', e => {
                const r = b.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                b.style.transform = 'translate(' + x * 0.25 + 'px,' + y * 0.35 + 'px)';
            });
            b.addEventListener('pointerleave', () => { b.style.transform = ''; });
        });
    }

    /* ---------- 相片馬賽克封面：格子亮度隨機重排 ---------- */
    function initMosaic(box) {
        const cols = 16, rows = 9;
        const cells = [];
        for (let i = 0; i < cols * rows; i++) {
            const c = document.createElement('i');
            c.style.setProperty('--o', (0.04 + Math.random() * 0.32).toFixed(2));
            box.appendChild(c);
            cells.push(c);
        }
        if (reduce) return;
        let visible = false;
        new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(box);
        setInterval(() => {
            if (!visible || document.hidden) return;
            for (let k = 0; k < 10; k++) {
                const c = cells[Math.random() * cells.length | 0];
                c.style.setProperty('--o', (0.04 + Math.random() * 0.4).toFixed(2));
            }
        }, 260);
    }
    document.querySelectorAll('[data-mosaic]').forEach(initMosaic);

    /* ---------- 專案彈窗：重新排版 + 進場動畫 ---------- */
    const modal = document.getElementById('modal-overlay');
    if (modal) {
        const sheet = modal.firstElementChild;
        const scroller = modal.querySelector('.custom-scrollbar');
        const beam = modal.querySelector('.h-1.w-full');
        if (beam) { beam.classList.add('modal-beam'); sheet.appendChild(beam); }

        const cards = [...document.querySelectorAll('.glass-card[onclick^="openModal"]')];
        const idOf = c => (c.getAttribute('onclick').match(/openModal\('([^']+)'\)/) || [])[1];
        const stripColon = el => el.querySelectorAll('span').forEach(s => {
            if (!s.children.length) s.textContent = s.textContent.replace(/[：:]\s*$/, '');
        });

        modal.querySelectorAll('.modal-panel').forEach(panel => {
            const root = panel.children.length === 1 ? panel.children[0] : panel;
            root.classList.add('mp-root');

            const head = [...root.children].find(el => el.querySelector('button[onclick="closeModal()"]'));
            if (head) head.classList.add('mp-head');

            root.querySelectorAll('p.text-lg').forEach(p => p.classList.add('mp-lead'));
            root.querySelectorAll('p.text-xs.font-mono.uppercase').forEach(p => p.classList.add('mp-label'));

            // 亮點區：有列表的變成編號卡片格，單段說明的變成卡片
            root.querySelectorAll('.bg-white\\/\\[0\\.07\\]').forEach(box => {
                const ul = box.querySelector(':scope > ul');
                box.classList.add(ul ? 'mp-box' : 'mp-card');
                const title = box.querySelector(':scope > p:first-child');
                if (title) {
                    title.classList.add(ul ? 'mp-box-title' : 'mp-card-title');
                    if (ul) stripColon(title);
                }
                if (ul) {
                    // 項目數為奇數時，最後一張卡片佔滿整列
                    ['lang-zh', 'lang-en'].forEach(cls => {
                        const items = ul.querySelectorAll(':scope > li.' + cls);
                        if (items.length % 2 === 1) items[items.length - 1].classList.add('mp-wide');
                    });
                    const plain = ul.querySelectorAll(':scope > li:not(.lang-zh):not(.lang-en)');
                    if (plain.length % 2 === 1) plain[plain.length - 1].classList.add('mp-wide');
                }
            });

            // 架構圖箭頭
            root.querySelectorAll('div').forEach(d => {
                const t = d.textContent.trim();
                if (d.children.length <= 2 && (t === '→' || /^↓\s*─+▶$/.test(t))) d.classList.add('flow-arrow');
            });
            root.querySelectorAll('.flow-arrow').forEach((a, i) => { a.style.animationDelay = (i % 3) * 0.4 + 's'; });

            // 封面：沿用卡片上的影片 / 圖片 / 動態封面
            const id = panel.id.replace('modal-panel-', '');
            const card = cards.find(c => idOf(c) === id);
            if (card && head) {
                const media = card.querySelector('.aspect-video, .od-visual');
                if (media) {
                    const hero = media.cloneNode(true);
                    hero.classList.remove('mb-6');
                    hero.classList.add('mp-hero');
                    hero.setAttribute('aria-hidden', 'true');
                    hero.querySelectorAll('.viz-hover').forEach(n => n.remove());
                    hero.querySelectorAll('[data-mosaic]').forEach(b => { b.innerHTML = ''; initMosaic(b); });
                    hero.querySelectorAll('video').forEach(v => { v.muted = true; v.removeAttribute('autoplay'); });
                    const after = head.nextElementSibling && head.nextElementSibling.classList.contains('mp-links')
                        ? head.nextElementSibling : head;
                    after.after(hero);
                }
            }

            // 下一個專案
            if (card && cards.length > 1) {
                const next = cards[(cards.indexOf(card) + 1) % cards.length];
                const h4 = next.querySelector('h4');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'mp-next';
                btn.innerHTML = '<span class="mp-next-k"><span class="lang-zh">下一個專案</span><span class="lang-en">Next Project</span> →</span>';
                const t = document.createElement('span');
                t.className = 'mp-next-t';
                if (h4) t.innerHTML = h4.innerHTML;
                btn.appendChild(t);
                btn.addEventListener('click', () => {
                    openModal(idOf(next));
                    enter();
                });
                root.appendChild(btn);
            }
        });

        function enter() {
            const panel = modal.querySelector('.modal-panel:not(.hidden)');
            if (!panel) return;
            if (scroller) scroller.scrollTop = 0;
            modal.querySelectorAll('video').forEach(v => {
                if (panel.contains(v)) v.play().catch(() => { });
                else v.pause();
            });
            if (reduce) return;
            const root = panel.querySelector('.mp-root') || panel;
            [...root.children].filter(b => !b.classList.contains('mp-head')).forEach((b, i) => {
                b.classList.remove('panel-in');
                void b.offsetWidth;
                b.style.animationDelay = (0.05 + i * 0.07) + 's';
                b.classList.add('panel-in');
            });
        }

        new MutationObserver(() => {
            if (modal.classList.contains('modal-active')) enter();
            else modal.querySelectorAll('video').forEach(v => v.pause());
        }).observe(modal, { attributes: true, attributeFilter: ['class'] });
    }

    /* ---------- 背景互動點陣 ---------- */
    if (!cvs || !cvs.getContext) return;
    const ctx = cvs.getContext('2d');
    const GAP = 28, R = 150, R2 = 2 * R * R, CUT = 9 * R * R;
    let W = 0, H = 0;
    const m = { x: -9999, y: -9999, sx: -9999, sy: -9999, a: 0, ta: 0 };

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = innerWidth; H = innerHeight;
        cvs.width = W * dpr; cvs.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(t) {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        m.sx += (m.x - m.sx) * 0.12;
        m.sy += (m.y - m.sy) * 0.12;
        m.a += (m.ta - m.a) * 0.06;
        const oy = -((scrollY * 0.15) % GAP);
        for (let y = oy - GAP / 2; y < H + GAP; y += GAP) {
            for (let x = GAP / 2; x < W; x += GAP) {
                const dx = x - m.sx, dy = y - m.sy, d2 = dx * dx + dy * dy;
                const inf = d2 < CUT ? Math.exp(-d2 / R2) * m.a : 0;
                const wave = Math.sin(x * 0.011 + t * 0.0005) * Math.cos(y * 0.013 - t * 0.0004);
                let px = x, py = y;
                if (inf > 0.01) {
                    const d = Math.sqrt(d2) || 1;
                    px += dx / d * inf * 10;
                    py += dy / d * inf * 10;
                }
                const s = 1.1 + inf * 1.4;
                ctx.globalAlpha = 0.05 + (wave + 1) * 0.035 + inf * 0.5;
                ctx.fillRect(px - s / 2, py - s / 2, s, s);
            }
        }
        ctx.globalAlpha = 1;
        if (glow) {
            glow.style.transform = 'translate(' + m.sx + 'px,' + m.sy + 'px)';
            glow.style.opacity = m.a;
        }
    }

    resize();
    if (!canAnimate) {
        draw(0);
        addEventListener('resize', () => { resize(); draw(0); });
        return;
    }

    addEventListener('resize', resize);
    addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        m.x = e.clientX; m.y = e.clientY;
        if (m.sx < -9000) { m.sx = m.x; m.sy = m.y; }
        m.ta = 1;
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { m.ta = 0; });

    let raf = 0;
    function loop(t) { draw(t); raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) raf = requestAnimationFrame(loop);
    });
})();
