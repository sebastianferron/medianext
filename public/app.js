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

function formatProgramByDay(program) {
    if (!program) return '';
    const days = program.split('###');
    return days.map((day, i) => {
        const isHeader = i === 0 ? false : true;
        if (day.trim().startsWith('Día')) {
            return '<h3>' + day.trim() + '</h3>';
        }
        return '<div class="program-day">' + day.trim().replace(/\|/g, ', ') + '</div>';
    }).join('');
}

function renderCourseDetail(c) {
    const detail = $('#course-detail');
    detail.hidden = false;

    $('#detail-title').textContent = c.title;
    const catEl = $('#detail-category');
    catEl.textContent = c.category;
    catEl.style.color = categories[c.category]?.[0] || '#c4ff36';

    $('#detail-description').textContent = c.description;

    const progDiv = $('#detail-program');
    progDiv.innerHTML = '';
    if (c.program_by_day && c.program_by_day.trim()) {
        const h4 = document.createElement('h4');
        h4.textContent = 'Programa por día';
        progDiv.appendChild(h4);
        progDiv.innerHTML += formatProgramByDay(c.program_by_day);
    }

    const guestsDiv = $('#detail-guests');
    guestsDiv.innerHTML = '';
    if (c.special_guests && c.special_guests.trim()) {
        const guests = c.special_guests.split(',').map(g => g.trim()).filter(g => g);
        if (guests.length) {
            const h4 = document.createElement('h4');
            h4.textContent = 'Invitados especiales';
            guestsDiv.appendChild(h4);
            const ul = document.createElement('ul');
            ul.className = 'guests-list';
            for (const guest of guests) {
                const li = document.createElement('li');
                li.textContent = guest;
                ul.appendChild(li);
            }
            guestsDiv.appendChild(ul);
        }
    }

    detail.scrollIntoView({ behavior: 'smooth' });
}

$('#close-detail').onclick = () => {
    $('#course-detail').hidden = true;
};

let siteTexts = {};

function applySiteTexts() {
    const t = siteTexts;
    if (!t || Object.keys(t).length === 0) return;

    if (t.site_title) document.title = t.site_title;
    if (t.site_description) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.content = t.site_description;
    }

    for (const [key, value] of Object.entries(t)) {
        if (!value) continue;

        if (key === 'benefit1' || key === 'benefit2' || key === 'benefit3' || key === 'benefit4') {
            continue;
        }

        const elements = document.querySelectorAll('[data-text="' + key + '"]');
        elements.forEach(el => {
            if (el.tagName === 'META' || el.tagName === 'TITLE') {
                if (key === 'site_title') document.title = value;
                if (key === 'site_description') el.content = value;
            } else if (el.tagName === 'TEXT') {
                el.textContent = value;
            } else {
                el.innerHTML = value;
            }
        });
    }

    if (t.hero_form_button_text) {
        const btnText = $('#submit-text');
        if (btnText) btnText.textContent = t.hero_form_button_text;
    }

    const benefitMap = [
        { text: t.benefit1, key: 'benefit1' },
        { text: t.benefit2, key: 'benefit2' },
        { text: t.benefit3, key: 'benefit3' },
        { text: t.benefit4, key: 'benefit4' }
    ];
    benefitTexts.forEach((el, i) => {
        if (benefitMap[i] && benefitMap[i].text) {
            el.innerHTML = benefitMap[i].text;
        }
    });

    const faqTexts = [
        { q: t.faq1_question, a: t.faq1_answer },
        { q: t.faq2_question, a: t.faq2_answer },
        { q: t.faq3_question, a: t.faq3_answer },
        { q: t.faq4_question, a: t.faq4_answer }
    ];
    const faqDetails = document.querySelectorAll('#faq details');
    faqDetails.forEach((detail, i) => {
        if (faqTexts[i]) {
            const summary = detail.querySelector('summary');
            const p = detail.querySelector('p');
            if (summary && faqTexts[i].q) summary.textContent = faqTexts[i].q;
            if (p && faqTexts[i].a) p.textContent = faqTexts[i].a;
        }
    });
}

async function loadSiteTexts() {
    try {
        const r = await fetch('/api/settings');
        if (r.ok) {
            const s = await r.json();
            siteTexts = {};
            for (const key of Object.keys(s)) {
                const shortKey = key.replace('text_', '');
                siteTexts[shortKey] = s[key];
            }
            applySiteTexts();
        }
    } catch (e) {
        console.error('No se cargaron los textos del sitio');
    }
}

async function load() {
    try {
        const r = await fetch('/api/courses');
        if (!r.ok) throw Error();
        const courses = await r.json();

        // Connect next course widget
        const upcoming = courses
            .filter(c => c.status === 'active' && c.start_at && Date.parse(c.start_at) > Date.now())
            .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));

        if (upcoming.length) {
            const nextCourse = upcoming[0];
            const card = $('#next-course-card');
            if (card) {
                card.dataset.startDate = nextCourse.start_at;
                card.dataset.courseId = nextCourse.id;
                const titleEl = card.querySelector('.mn-course-title');
                if (titleEl) titleEl.textContent = nextCourse.title;
            }
        }

        $('#catalog').replaceChildren();

        if (!courses.length) {
            $('#catalog').append(el('p', 'Pronto anunciaremos nuestros primeros cursos.'));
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

            const infoBtn = el('button', 'Más info', 'btn secondary small');
            infoBtn.className = 'btn secondary small';
            infoBtn.onclick = () => renderCourseDetail(c);
            body.append(infoBtn);

            const b = el('button', c.status === 'active' ? 'Solicitar información ↗' : 'Avísame cuando abrir', 'btn');
            b.onclick = () => selectCourse(c);
            body.append(b);

            card.append(image(c), body);
            $('#catalog').append(card);
        }
    } catch (e) {
        $('#catalog').textContent = 'El catálogo no está disponible temporalmente.';
    }
}

loadSiteTexts().then(() => load()).then(() => {
    initNextCourseWidget();
    initPrivacyModals();
    initConsentLogic();
});

function initConsentLogic() {
    const consent = $('#consent-checkbox');
    const submitBtn = $('#submit-btn');
    if (consent && submitBtn) {
        consent.onchange = () => {
            submitBtn.disabled = !consent.checked;
        };
        // Initial state
        submitBtn.disabled = !consent.checked;
    }
}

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

async function initPrivacyModals() {
    const termsModal = $('#terms-modal');
    const privacyModal = $('#privacy-modal');
    const termsContent = $('#terms-content');
    const privacyContent = $('#privacy-content');
    const termsTitle = $('#terms-title');
    const privacyTitle = $('#privacy-title');

    if (!termsModal || !privacyModal || !termsContent || !privacyContent) return;

    let activeModal = null;
    let previousOverflow = '';

    const openModal = (modal, content, titleEl, titleKey, contentKey) => {
        if (activeModal?.open) return;
        if (titleEl && siteTexts[titleKey]) titleEl.textContent = siteTexts[titleKey];
        content.innerHTML = siteTexts[contentKey] || '';
        activeModal = modal;
        previousOverflow = document.body.style.overflow || '';
        modal.showModal();
        document.body.style.overflow = 'hidden';
    };

    const closeModal = (modal) => {
        if (!modal) return;
        activeModal = null;
        modal.close();
      if (previousOverflow) document.body.style.overflow = previousOverflow;
        else document.body.style.overflow = '';
    };

    const modalClickHandler = (modal) => (e) => {
        const closeBtn = e.target.closest('.mn-legal-close');
        const confirmBtn = e.target.closest('[data-close-dialog]');
        const backdropClick = e.target === modal;

        if (closeBtn || confirmBtn || backdropClick) {
            e.preventDefault();
            closeModal(modal);
        }
    };

    termsModal.addEventListener('click', modalClickHandler(termsModal));
    privacyModal.addEventListener('click', modalClickHandler(privacyModal));

    termsModal.addEventListener('cancel', (e) => {
        e.preventDefault();
        closeModal(termsModal);
    });

    privacyModal.addEventListener('cancel', (e) => {
        e.preventDefault();
        closeModal(privacyModal);
    });

    termsModal.addEventListener('close', () => {
        if (activeModal === termsModal) {
            if (previousOverflow) document.body.style.overflow = previousOverflow;
            else document.body.style.overflow = '';
            activeModal = null;
        }
    });

    privacyModal.addEventListener('close', () => {
        if (activeModal === privacyModal) {
            if (previousOverflow) document.body.style.overflow = previousOverflow;
            else document.body.style.overflow = '';
            activeModal = null;
        }
    });

    document.addEventListener('click', e => {
        const termsLink = e.target.closest('[data-action="open-terms"]');
        const privacyLink = e.target.closest('[data-action="open-privacy"]');

        if (!termsLink && !privacyLink) return;

        e.preventDefault();
        if (termsLink) {
            openModal(termsModal, termsContent, termsTitle, 'terms_title', 'terms');
        }
        if (privacyLink) {
            openModal(privacyModal, privacyContent, privacyTitle, 'privacy_title', 'privacy');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeModal) {
            e.preventDefault();
            closeModal(activeModal);
        }
    });
}

$('#formulario').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.currentTarget;
    const b = f.querySelector('button');
    const out = $('#form-result');

    b.disabled = true;
    const originalText = $('#submit-text')?.textContent || '¡Reservar curso!';
    const btnTextEl = $('#submit-text');
    if (btnTextEl) btnTextEl.textContent = 'Procesando...';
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
        if ($('#consent-checkbox')) $('#consent-checkbox').checked = false;
        b.disabled = true; // Stay disabled after reset
    } catch (err) {
        out.textContent = err.message || 'No se pudo enviar. Intenta nuevamente.';
    } finally {
        if (btnTextEl) btnTextEl.textContent = originalText;
        if (!$('#consent-checkbox')?.checked) b.disabled = true;
        else b.disabled = false;
    }
});

function initNextCourseWidget() {
    const card = $('#next-course-card');
    if (!card) return () => {};

    const startDate = new Date(card.dataset.startDate || '').getTime();
    const fields = {
        days: card.querySelector('[data-time="days"]'),
        hours: card.querySelector('[data-time="hours"]'),
        minutes: card.querySelector('[data-time="minutes"]'),
        seconds: card.querySelector('[data-time="seconds"]')
    };
    const footer = card.querySelector('.mn-course-footer');
    let timer = null;

    function updateCountdown() {
        if (!Number.isFinite(startDate)) {
            footer.textContent = 'Fecha de inicio por confirmar';
            return;
        }

        const distance = Math.max(0, startDate - Date.now());
        const totalSeconds = Math.floor(distance / 1000);
        const values = {
            days: Math.floor(totalSeconds / 86400),
            hours: Math.floor(totalSeconds / 3600) % 24,
            minutes: Math.floor(totalSeconds / 60) % 60,
            seconds: totalSeconds % 60
        };

        Object.entries(values).forEach(([key, value]) => {
            if (fields[key]) fields[key].textContent = String(value).padStart(2, '0');
        });

        if (distance <= 0) {
            footer.textContent = 'El curso ya comenzó';
            if (timer !== null) {
                clearInterval(timer);
                timer = null;
            }
        }
    }

    updateCountdown();
    if (Number.isFinite(startDate) && startDate > Date.now()) {
        timer = setInterval(updateCountdown, 1000);
    }

    const btn = card.querySelector('[data-action="reserve-course"]');
    if (btn) {
        btn.onclick = () => {
            const courseId = card.dataset.courseId;
            if (!courseId) return;
            $('#course-select').value = courseId;
            $('#formulario').scrollIntoView({ behavior: 'smooth' });
            $('#formulario input').focus({ preventScroll: true });
        };
    }

    return () => {
        if (timer !== null) clearInterval(timer);
    };
}