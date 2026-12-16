const $ = s => document.querySelector(s);

let key = '';
let data = { courses: [], leads: [] };

const message = t => $('#message').textContent = t;

function api(path, body) {
    return fetch('/api/admin/' + path, {
        method: body ? 'POST' : 'GET',
        headers: {
            Authorization: 'Bearer ' + key,
            ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    }).then(async r => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error || 'Error de comunicación');
        return d;
    });
}

$('#toggle-password').onclick = () => {
    const pwd = $('#password');
    if (pwd.type === 'password') {
        pwd.type = 'text';
    } else {
        pwd.type = 'password';
    }
};

function cell(row, t) {
    const td = document.createElement('td');
    td.textContent = t ?? '';
    row.append(td);
    return td;
}

function edit(c = {}) {
    const f = $('#editor');
    f.reset();

    for (const n of ['id', 'title', 'description', 'category', 'status', 'duration', 'price', 'program_by_day', 'special_guests']) {
        if (c[n] != null) f.elements[n].value = c[n];
    }

    if (c.start_at) {
        const dt = new Date(c.start_at);
        f.elements.start_at.value = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }

    f.elements.featured.checked = !!c.featured;
    f.hidden = false;
    f.scrollIntoView({ behavior: 'smooth' });
}

async function refresh() {
    data = await api('data');

    $('#courses').replaceChildren();

    for (const c of data.courses) {
        const tr = document.createElement('tr');

        cell(tr, c.title);
        cell(tr, c.category);
        cell(tr, {
            active: 'Activo',
            soon: 'Próximamente',
            hidden: 'Oculto',
            closed: 'Finalizado'
        }[c.status]);

        const b = document.createElement('button');
        b.className = 'btn secondary';
        b.textContent = 'Editar';
        b.onclick = () => edit(c);

        cell(tr, '').append(b);
        $('#courses').append(tr);
    }

    $('#leads').replaceChildren();
    $('#total').textContent = data.leads.length + ' registros recientes (máximo 500)';

    for (const l of data.leads) {
        const tr = document.createElement('tr');

        cell(tr, l.name);

        const a = document.createElement('a');
        a.textContent = l.phone;
        a.href = 'https://wa.me/' + l.phone.replace(/\D/g, '');
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        cell(tr, '').append(a);

        cell(tr, l.email);
        cell(tr, data.courses.find(c => c.id === l.course)?.title || l.course);

        const sel = document.createElement('select');
        for (const [v, n] of Object.entries({
            new: 'Nuevo',
            contacted: 'Contactado',
            converted: 'Convertido',
            archived: 'Archivado'
        })) {
            const op = document.createElement('option');
            op.value = v;
            op.textContent = n;
            sel.append(op);
        }

        sel.value = l.status;
        sel.onchange = async () => {
            try {
                await api('lead', { id: l.id, status: sel.value });
                l.status = sel.value;
                message('Estado actualizado');
            } catch (e) {
                sel.value = l.status;
                message(e.message);
            }
        };

        cell(tr, '').append(sel);
        $('#leads').append(tr);
    }
}

$('#login').onsubmit = async e => {
    e.preventDefault();
    const username = $('#username').value;
    const password = $('#password').value;
    key = username + ':' + password;

    try {
        await refresh();
        $('#username').value = '';
        $('#password').value = '';
        $('#login').hidden = true;
        $('#dashboard').hidden = false;
        message('');
    } catch (e) {
        key = '';
        message(e.message);
    }
};

$('#new').onclick = () => edit();
$('#refresh').onclick = () => refresh().catch(e => message(e.message));
$('#logout').onclick = () => location.reload();

$('#editor').onsubmit = async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget));

    if (b.start_at) b.start_at = new Date(b.start_at).toISOString();

    try {
        await api('course', b);
        $('#editor').hidden = true;
        await refresh();
        message('Curso guardado');
    } catch (e) {
        message(e.message);
    }
};

$('#csv').onclick = () => {
    const cols = ['name', 'country', 'city', 'age', 'phone', 'email', 'course', 'status', 'created_at'];
    const q = v => '"' + String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""') + '"';

    const blob = new Blob([
        '﻿' + [cols.join(','), ...data.leads.map(l => cols.map(c => q(l[c])).join(','))].join('\n')
    ], { type: 'text/csv;charset=utf-8' });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medianext-interesados.csv';
    a.click();
    URL.revokeObjectURL(url);
};

let settings = { whatsapp: '' };

async function loadSettings() {
    try {
        const s = await api('settings');
        settings = s.reduce((acc, cur) => ({ ...acc, [cur.key]: cur.value }), {});
        $('#settings-form input[name="whatsapp"]').value = settings.whatsapp || '';
    } catch (e) {
        message(e.message);
    }
}

$('#settings-toggle').onclick = async () => {
    const sec = $('#settings-section');
    if (sec.hidden) {
        sec.hidden = false;
        await loadSettings();
    } else {
        sec.hidden = true;
    }
};

$('#settings-form').onsubmit = async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget));
    try {
        await api('settings', b);
        message('Configuración guardada');
    } catch (e) {
        message(e.message);
    }
};

let siteTexts = {};

async function loadSiteTexts() {
    try {
        const settings = await api('settings');
        siteTexts = {};
        for (const s of settings) {
            const key = s.key.replace('text_', '');
            siteTexts[key] = s.value;
        }
        for (const [k, v] of Object.entries(siteTexts)) {
            const el = document.querySelector('[data-text="' + k + '"]');
            if (el) el.textContent = v;
        }
    } catch (e) {
        message('No se cargaron los textos');
    }
}

$('#texts-toggle').onclick = async () => {
    const sec = $('#texts-edit-section');
    if (sec.hidden) {
        sec.hidden = false;
        await loadSiteTexts();
    } else {
        sec.hidden = true;
    }
};

$('#texts-form').onsubmit = async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.currentTarget));
    try {
        for (const [k, v] of Object.entries(b)) {
            await fetch('/api/admin/settings', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + key,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ key: 'text_' + k, value: v })
            });
        }
        message('Textos guardados');
    } catch (e) {
        message(e.message);
    }
};