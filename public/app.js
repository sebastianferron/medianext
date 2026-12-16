const $ = s => document.querySelector(s);

const categories = {
    TV: ['#ff4545', 'tv'],
    STREAM: ['#00d4ff', 'stream'],
    NEWS: ['#4c82ff', 'news'],
    AI: ['#a78bfa', 'ai'],
    CREATOR: ['#ff8a34', 'stream'],
    FILM: ['#ffca45', 'tv'],
    BUSINESS: ['#c4ff36', 'news'],
    TECH: ['#2dd4bf', 'ai']
};

const el = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
};

function image(c) {
    const im = el('img');
    im.src = '/assets/' + (categories[c.category]?.[1] || 'tv') + '.webp';
    im.alt = c.title;
    im.loading = 'lazy';
    return im;
}

function selectCourse(c) {
    $('#course-select').value = c.id;
    $('#formulario').scrollIntoView({ behavior: 'smooth' });
    $('#formulario input').focus({ preventScroll: true });
}

async function load() {
    try {
        const r = await fetch('/api/courses');
        if (!r.ok) throw Error();
        const courses = await r.json();

        $('#catalog').replaceChildren();

        if (!courses.length) {
            $('#catalog').append(el('p', 'Pronto anunciaremos nuestros primeros talleres.'));
            return;
        }

        for (const c of courses) {
            const op = el('option', c.title);
            op.value = c.id;
            $('#course-select').append(op);

            const card = el('article', '', 'course');
            const body = el('div', '', 'course-content');

            const tag = el('span', 'NEXT ' + c.category + ' / ' + (c.status === 'active' ? 'INSCRIPCIONES ABIERTAS' : 'PRÓXIMAMENTE'), 'tag');
            tag.style.color = categories[c.category]?.[0] || '#c4ff36';

            body.append(tag, el('h3', c.title), el('p', c.description));

            if (c.status === 'active' && c.price > 0) {
                body.append(el('strong', 'Bs ' + c.price));
            }

            const b = el('button', c.status === 'active' ? 'Solicitar información ↗' : 'Avísame cuando abra', 'btn');
            b.onclick = () => selectCourse(c);
            body.append(b);

            card.append(image(c), body);
            $('#catalog').append(card);
        }

        const featured = courses.find(c => c.featured && c.status === 'active');
        if (featured) {
            const s = $('#featured');
            s.hidden = false;

            const panel = el('div', '', 'panel featured-grid');
            const content = el('div');

            content.append(
                el('p', 'TALLER DESTACADO', 'eyebrow'),
                el('h2', featured.title),
                el('p', featured.description),
                el('p', featured.duration + ' · Online')
            );

            const b = el('button', 'Solicitar información', 'btn');
            b.onclick = () => selectCourse(featured);
            content.append(b);

            panel.append(image(featured), content);
            s.append(panel);
        }

        const dates = courses
            .filter(c => c.status === 'active' && Date.parse(c.start_at) > Date.now())
            .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));

        if (dates.length) {
            const tick = () => {
                const n = Math.max(0, Math.floor((Date.parse(dates[0].start_at) - Date.now()) / 1000));
                $('#countdown').textContent = `${Math.floor(n / 86400)} días · ${Math.floor(n % 86400 / 3600)} h · ${Math.floor(n % 3600 / 60)} min · ${n % 60} s`;
            };
            tick();
            setInterval(tick, 1000);
        }
    } catch (e) {
        $('#catalog').textContent = 'El catálogo no está disponible temporalmente.';
    }
}

load();

function initMedianextRibbon(root) {
  if (!root) return () => {};

  const ribbon = root.querySelector(".mn-ribbon");
  const svg = ribbon?.querySelector("svg");
  const path = ribbon?.querySelector("#mnRibbonPath");
  const text = ribbon?.querySelector("#mnRibbonText");

  if (!ribbon || !svg || !path || !text) {
    return () => {};
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let pathLength = 0;
  let sectionTop = 0;
  let scrollDistance = 1;

  let progress = 0;
  let desired = 0;

  let frame = 0;
  let lastTime = 0;
  let visible = true;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function draw() {
    if (!pathLength) return;
    const offset = pathLength * 0.18 * progress;
    text.setAttribute("startOffset", String(offset));
  }

  function measure() {
    width = ribbon.clientWidth;
    height = ribbon.clientHeight;

    const bounds = root.getBoundingClientRect();
    sectionTop = bounds.top + window.scrollY;
    scrollDistance = Math.max(root.offsetHeight, 1);

    pathLength = path.getTotalLength();

    updateDesired();
    draw();
  }

  function updateDesired() {
    desired = clamp((window.scrollY - sectionTop) / scrollDistance, 0, 1);
  }

  function animate(now) {
    frame = 0;
    if (!visible || document.hidden) {
      lastTime = 0;
      return;
    }

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 1 / 60;
    lastTime = now;

    if (reducedMotion.matches) {
      progress = desired;
    } else {
      progress += (desired - progress) * (1 - Math.exp(-dt / 0.14));
    }

    if (Math.abs(progress - desired) <= 0.0001) {
      progress = desired;
      draw();
      lastTime = 0;
      return;
    }

    draw();
    frame = requestAnimationFrame(animate);
  }

  function start() {
    if (!visible || document.hidden || frame) return;
    frame = requestAnimationFrame(animate);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }

  function onScroll() {
    updateDesired();
    start();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stop();
    } else {
      updateDesired();
      start();
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    measure();
    start();
  });

  resizeObserver.observe(ribbon);
  resizeObserver.observe(root);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      updateDesired();
      start();
    } else {
      stop();
    }
  });

  intersectionObserver.observe(root);

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  reducedMotion.addEventListener("change", onScroll);

  measure();
  progress = desired;
  draw();

  return function destroy() {
    stop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.removeEventListener("change", onScroll);
  };
}

initMedianextRibbon(document.querySelector('.mn-hero-v5'));

async function initWhatsAppFloat() {
    const btn = $('#whatsapp-float');
    if (!btn) return;

    try {
        const r = await fetch('/api/settings');
        if (r.ok) {
            const s = await r.json();
            if (s.whatsapp) {
                btn.href = 'https://wa.me/' + s.whatsapp.replace(/\D/g, '');
            }
        }
    } catch (e) {
        btn.href = 'https://wa.me/';
    }
}

initWhatsAppFloat();

$('#formulario').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.currentTarget;
    const b = f.querySelector('button');
    const out = $('#form-result');

    b.disabled = true;
    out.textContent = 'Enviando…';

    try {
        const r = await fetch('/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(f)))
        });
        const d = await r.json();

        if (!r.ok) throw Error(d.error || 'No se pudo enviar');

        out.textContent = 'Solicitud recibida. Gracias por tu interés.';
        f.reset();
    } catch (err) {
        out.textContent = err.message || 'No se pudo enviar. Intenta nuevamente.';
    } finally {
        b.disabled = false;
    }
});