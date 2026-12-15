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