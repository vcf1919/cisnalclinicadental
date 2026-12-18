/* =========================================================
   CISNAL Clínica Dental — Interacciones
   JS sin dependencias (MapLibre se carga aparte, solo al llegar al mapa)
   Los datos salen de js/config.js · respeta prefers-reduced-motion
   ========================================================= */
(() => {
  'use strict';

  const C = window.CISNAL || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Datos de config.js → HTML ---------- */
  function applyConfig() {
    if (C.telefono) {
      $$('[data-tel]').forEach((a) => { a.href = `tel:${C.telefono.enlace}`; });
      $$('[data-tel-text]').forEach((el) => { el.textContent = C.telefono.visible; });
      $$('a[data-tel][aria-label]').forEach((a) => { a.setAttribute('aria-label', `Llamar al ${C.telefono.visible}`); });
    }
    if (C.whatsapp) {
      $$('[data-wa]').forEach((a) => {
        const msg = C.whatsapp[a.dataset.wa] || C.whatsapp.mensajeCita;
        a.href = `https://wa.me/${C.whatsapp.numero}?text=${encodeURIComponent(msg)}`;
      });
    }
    if (C.google) {
      $$('[data-google-nota]').forEach((el) => { el.textContent = C.google.nota; });
      $$('[data-google-resenas]').forEach((el) => { el.textContent = C.google.resenas; });
      $$('[data-google-link]').forEach((a) => { a.href = C.google.enlace; });
    }
    if (C.redes) {
      $$('[data-ig]').forEach((a) => { a.href = C.redes.instagram; });
      $$('[data-fb]').forEach((a) => { a.href = C.redes.facebook; });
    }
    const fin = $('[data-financiacion]');
    if (fin) {
      fin.hidden = !C.financiacionVisible;
      if (C.financiacion) fin.textContent = C.financiacion;
    }
    if (C.mapa) $$('[data-route]').forEach((a) => { a.href = C.mapa.comoLlegar; });
  }

  /* ---------- Cabecera ---------- */
  function initHeader() {
    const header = $('[data-header]');
    if (!header || !hasIO) return;
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:12px;pointer-events:none;';
    document.body.prepend(sentinel);
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-scrolled', !entry.isIntersecting);
    }).observe(sentinel);
  }

  /* ---------- Menú móvil ---------- */
  function initMobileMenu() {
    const toggle = $('.menu-toggle');
    const menu = $('#mobile-menu');
    if (!toggle || !menu) return;
    let open = false;

    const focusables = () => [...$$('.site-header a, .site-header button'), ...$$('a, button', menu)]
      .filter((el) => el.getClientRects().length > 0);

    const setOpen = (value) => {
      open = value;
      toggle.setAttribute('aria-expanded', String(value));
      toggle.setAttribute('aria-label', value ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('menu-open', value);
      if (value) {
        menu.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      } else {
        menu.classList.remove('is-open');
        setTimeout(() => { if (!open) menu.hidden = true; }, reduceMotion ? 0 : 300);
      }
    };

    toggle.addEventListener('click', () => setOpen(!open));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (!open) return;
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); return; }
      if (e.key !== 'Tab') return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches && open) setOpen(false); });
  }

  /* ---------- Enlace activo según la sección visible ---------- */
  function initScrollSpy() {
    const links = $$('.site-nav a[href^="#"]');
    if (!links.length || !hasIO) return;
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        const link = byId.get(entry.target.id);
        if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'location'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => obs.observe(s));
  }

  /* ---------- Revelado al hacer scroll ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!hasIO || reduceMotion) { items.forEach((el) => el.classList.add('is-visible')); return; }
    const obs = new IntersectionObserver((entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
        .forEach((entry, i) => {
          entry.target.style.setProperty('--stagger', i);
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => obs.observe(el));
  }

  /* ---------- Horario: abierto/cerrado (hora de Madrid) y tabla ---------- */
  const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  function madridNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return {
      day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')),
      minutes: Number(get('hour')) * 60 + Number(get('minute')),
    };
  }
  // Devuelve { open, title, detail } según el horario de config.js
  function openStatus(horario, now) {
    const today = horario[now.day];
    if (today.abre && now.minutes >= toMin(today.abre) && now.minutes < toMin(today.cierra)) {
      return { open: true, title: 'Abierto ahora', detail: `hasta las ${today.cierra}` };
    }
    if (today.abre && now.minutes < toMin(today.abre)) {
      return { open: false, title: 'Cerrado ahora', detail: `abrimos hoy a las ${today.abre}` };
    }
    for (let i = 1; i <= 7; i++) {
      const d = (now.day + i) % 7;
      const h = horario[d];
      if (!h.abre) continue;
      const when = i === 1 ? 'mañana' : `el ${h.dia.toLowerCase()}`;
      return { open: false, title: 'Cerrado ahora', detail: `abrimos ${when} a las ${h.abre}` };
    }
    return { open: false, title: 'Cerrado', detail: '' };
  }
  function initHours() {
    const horario = C.horario;
    if (!horario) return;
    const card = $('[data-open-status]');
    const table = $('[data-hours]');
    // Tabla por días, de lunes a domingo
    if (table) {
      const order = [1, 2, 3, 4, 5, 6, 0];
      table.innerHTML = order.map((d) => {
        const h = horario[d];
        const cls = [h.abre ? '' : 'is-closed', d === 4 && !h.abre ? 'is-thursday' : ''].filter(Boolean).join(' ');
        return `<div data-day="${d}"${cls ? ` class="${cls}"` : ''}><dt>${esc(h.dia)}</dt><dd>${h.abre ? `${esc(h.abre)} a ${esc(h.cierra)}` : 'Cerrado'}</dd></div>`;
      }).join('');
    }
    const update = () => {
      const now = madridNow();
      if (card) {
        const s = openStatus(horario, now);
        card.classList.toggle('is-open', s.open);
        card.classList.toggle('is-closed', !s.open);
        $('[data-status-title]', card).textContent = s.title;
        $('[data-status-text]', card).textContent = s.detail ? `, ${s.detail}` : '';
      }
      if (table) $$('[data-day]', table).forEach((row) => row.classList.toggle('is-today', Number(row.dataset.day) === now.day));
    };
    update();
    setInterval(update, 60 * 1000);
  }

  /* ---------- Recorrido de 4 pasos: la línea avanza con el scroll ---------- */
  function initJourney() {
    const journey = $('[data-journey]');
    if (!journey) return;
    const track = $('.journey__track', journey);
    const steps = $$('[data-journey-step]', journey);
    if (reduceMotion || !hasIO) {
      track.style.setProperty('--progress', 1);
      steps.forEach((s) => s.classList.add('is-reached'));
      return;
    }
    let active = false;
    let ticking = false;
    const horizontal = window.matchMedia('(min-width: 900px)');
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const r = track.getBoundingClientRect();
      // 0 cuando el inicio del recorrido llega al 75 % de la pantalla; 1 cuando el final llega al 55 %
      const start = vh * 0.75;
      const end = vh * 0.55;
      const total = r.height + (start - end);
      const p = Math.min(Math.max((start - r.top) / total, 0), 1);
      track.style.setProperty('--progress', p.toFixed(3));
      steps.forEach((s, i) => {
        const at = horizontal.matches ? i / (steps.length - 1) : (s.offsetTop) / Math.max(r.height - 16, 1);
        s.classList.toggle('is-reached', p >= at - 0.001);
      });
    };
    const request = () => { if (active && !ticking) { ticking = true; requestAnimationFrame(update); } };
    new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) request(); }, { rootMargin: '20% 0px' }).observe(track);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
  }

  /* ---------- Opiniones: carrusel de dos filas en sentidos opuestos ---------- */
  // Extracto de una reseña larga: corta en el último espacio antes de ~200 caracteres.
  // «Leer más» sustituye el extracto por el texto completo, literal.
  const excerpt = (t) => `${t.slice(0, t.lastIndexOf(' ', 200))}…`;
  function reviewCard(r, hidden, i) {
    const long = r.texto.length > 240;
    const initial = esc(r.nombre.trim().charAt(0));
    const stars = '<svg class="icon icon--star"><use href="#i-star"/></svg>'.repeat(5);
    return `<article class="review"${hidden ? ' aria-hidden="true"' : ''}>
      <div class="review__stars" role="img" aria-label="5 estrellas">${stars}</div>
      <p class="review__text" data-i="${i}">${esc(long ? excerpt(r.texto) : r.texto)}</p>
      ${long ? `<button class="review__more" type="button" aria-expanded="false"${hidden ? ' tabindex="-1"' : ''}>Leer más</button>` : ''}
      <p class="review__author"><span class="review__avatar" aria-hidden="true">${initial}</span><span><strong>${esc(r.nombre)}</strong><span>${esc(r.fecha)} en Google</span></span></p>
    </article>`;
  }
  function initReviews() {
    const root = $('[data-reviews]');
    const list = C.resenas;
    if (!root || !list || !list.length) return;

    if (reduceMotion) {
      // Sin movimiento: cuadrícula estática con cada reseña una sola vez
      root.classList.add('marquee--static');
      root.innerHTML = list.map((r, i) => reviewCard(r, false, i)).join('');
    } else {
      const half = Math.ceil(list.length / 2);
      const rows = [list.slice(0, half), list.slice(half)];
      root.innerHTML = rows.map((items, i) => {
        // Cada fila se repite dos veces para que el bucle no tenga saltos; la copia se oculta a lectores de pantalla
        const base = i ? half : 0;
        const once = items.map((r, k) => reviewCard(r, false, base + k)).join('');
        const copy = items.map((r, k) => reviewCard(r, true, base + k)).join('');
        return `<div class="marquee__row${i ? ' marquee__row--rev' : ''}"><div class="marquee__track" style="--dur:${70 + i * 8}s">${once}${copy}</div></div>`;
      }).join('');

      // En pantallas táctiles, tocar detiene / reanuda
      root.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
        if (e.target.closest('.review__more')) { root.classList.add('is-paused'); return; }
        root.classList.toggle('is-paused');
      });
      document.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' && !root.contains(e.target)) root.classList.remove('is-paused');
      });
    }

    // "Leer más": despliega la reseña entera (en la original y en su copia)
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('.review__more');
      if (!btn) return;
      const card = btn.closest('.review');
      const text = $('.review__text', card);
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const full = list[Number(text.dataset.i)].texto;
      text.textContent = expanded ? excerpt(full) : full;
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.textContent = expanded ? 'Leer más' : 'Leer menos';
    });
  }

  /* ---------- Formulario de cita (modo demo) ---------- */
  // En la web definitiva: modoDemo = false en config.js y poner aquí la URL que recibe
  // el formulario (una Pages Function propia que envíe un email, o un servicio de formularios).
  const FORM_ENDPOINT = '';

  function initForm() {
    const form = $('[data-form]');
    if (!form) return;
    const status = $('[data-form-status]', form);
    const success = $('[data-form-success]');
    const submit = $('button[type="submit"]', form);
    const rules = {
      nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
      telefono: (v) => {
        const raw = v.replace(/[\s().-]/g, '');
        const national = raw.replace(/^(\+|00)34/, '');
        if (/^[6789]\d{8}$/.test(national)) return true;
        if (/^(\+|00)\d{8,15}$/.test(raw)) return true;
        return 'Escribe un teléfono válido (9 cifras).';
      },
      motivo: (v) => v !== '' || 'Elige un motivo (si dudas, «Otro»).',
      privacidad: (v, el) => el.checked || 'Necesitamos tu permiso para llamarte.',
    };
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const validate = (el) => {
      const res = rules[el.name](el.value, el);
      const ok = res === true;
      el.setAttribute('aria-invalid', String(!ok));
      const err = document.getElementById(`${el.id}-error`);
      if (err) err.textContent = ok ? '' : res;
      return ok;
    };
    fields.forEach((el) => {
      const re = () => { el.dataset.touched = '1'; if (el.getAttribute('aria-invalid') === 'true') validate(el); };
      el.addEventListener('input', re);
      el.addEventListener('change', re);
      el.addEventListener('blur', () => { if (el.dataset.touched) validate(el); });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const results = fields.map(validate);
      const firstInvalid = fields[results.indexOf(false)];
      if (firstInvalid) { firstInvalid.focus(); return; }
      submit.classList.add('is-loading');
      submit.disabled = true;
      status.classList.remove('is-error');
      status.textContent = 'Enviando…';
      try {
        if (C.modoDemo !== false || !FORM_ENDPOINT) {
          // Demo: no se envía nada; solo se enseña el flujo
          await new Promise((r) => setTimeout(r, 700));
        } else {
          const res = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(new FormData(form)).toString(),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        }
        status.textContent = '';
        form.reset();
        fields.forEach((el) => { el.removeAttribute('aria-invalid'); delete el.dataset.touched; });
        form.hidden = true;
        success.hidden = false;
        success.focus();
      } catch {
        status.classList.add('is-error');
        status.textContent = `No hemos podido enviar tu solicitud. Llámanos al ${C.telefono ? C.telefono.visible : '665 95 80 64'}.`;
      } finally {
        submit.classList.remove('is-loading');
        submit.disabled = false;
      }
    });
    $('[data-form-reset]')?.addEventListener('click', () => {
      success.hidden = true;
      form.hidden = false;
      form.elements.nombre.focus();
    });
  }

  /* ---------- Mapa 3D (MapLibre GL + OpenFreeMap, sin claves ni cookies) ---------- */
  // Se carga solo al acercarse a la sección. Si algo falla (sin WebGL, sin red…),
  // se queda la imagen estática con el botón "Cómo llegar".
  const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';
  const MAPLIBRE = 'assets/vendor/maplibre/maplibre-gl.mjs';
  const MAPLIBRE_CSS = 'assets/vendor/maplibre/maplibre-gl.css';

  function webglOK() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { return false; }
  }

  async function loadMap(box) {
    const canvas = $('[data-map-canvas]', box);
    if (!canvas || !webglOK() || !C.mapa) return;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = MAPLIBRE_CSS;
    document.head.appendChild(css);
    const lib = await import(new URL(MAPLIBRE, document.baseURI).href);
    const maplibregl = lib.default || lib;
    const center = [C.mapa.lng, C.mapa.lat];
    const map = new maplibregl.Map({
      container: canvas,
      style: MAP_STYLE,
      center,
      zoom: 16.6,
      pitch: 55,
      bearing: -28,
      maxPitch: 70,
      attributionControl: { compact: true },
      cooperativeGestures: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda para hacer zoom en el mapa',
        'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda para hacer zoom en el mapa',
        'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
        'NavigationControl.ZoomIn': 'Acercar',
        'NavigationControl.ZoomOut': 'Alejar',
        'NavigationControl.ResetBearing': 'Orientar al norte',
      },
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    let failed = false;
    const giveUp = () => { if (failed) return; failed = true; box.classList.remove('is-ready'); try { map.remove(); } catch { /* nada */ } };
    const timer = setTimeout(giveUp, 15000);

    map.on('load', () => {
      // Edificios en volumen con el gris piedra de la marca
      const layers = map.getStyle().layers;
      const firstLabel = layers.find((l) => l.type === 'symbol')?.id;
      const src = Object.keys(map.getStyle().sources).find((s) => map.getStyle().sources[s].type === 'vector');
      layers.filter((l) => l['source-layer'] === 'building' && l.type === 'fill').forEach((l) => map.setLayoutProperty(l.id, 'visibility', 'none'));
      map.addLayer({
        id: 'cisnal-3d',
        type: 'fill-extrusion',
        source: src,
        'source-layer': 'building',
        minzoom: 14,
        paint: {
          'fill-extrusion-color': ['case', ['boolean', ['feature-state', 'hover'], false], '#B9B0A4', '#D3CEC6'],
          'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.92,
          'fill-extrusion-vertical-gradient': true,
        },
      }, firstLabel);
      // Marcador con el cisne del logo
      const el = document.createElement('div');
      el.className = 'map-marker';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', 'CISNAL Clínica Dental, Carrer Nou 1');
      el.innerHTML = '<img src="assets/img/cisne-blanco.svg" width="24" height="28" alt="">';
      new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -6] }).setLngLat(center).addTo(map);
    });
    map.once('idle', () => { clearTimeout(timer); if (!failed) box.classList.add('is-ready'); });
    map.on('error', (e) => { if (!map.loaded() && /style|Failed to fetch/i.test(String(e?.error?.message || ''))) giveUp(); });
  }

  function initMap() {
    const box = $('[data-map]');
    if (!box) return;
    const go = () => loadMap(box).catch(() => box.classList.remove('is-ready'));
    if (!hasIO) { go(); return; }
    const obs = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      go();
    }, { rootMargin: '600px 0px' });
    obs.observe(box);
  }

  /* ---------- WhatsApp flotante: oculto en el hero, en "Pedir cita" y en el pie ---------- */
  function initFab() {
    const fab = $('[data-fab]');
    if (!fab || !hasIO) return;
    const hide = new Set();
    const targets = [$('#inicio'), $('#cita'), $('#como-llegar .info-block:last-child'), $('[data-footer]')].filter(Boolean);
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) hide.add(e.target); else hide.delete(e.target); });
      fab.classList.toggle('is-visible', hide.size === 0);
    }, { threshold: 0 });
    targets.forEach((t) => obs.observe(t));
  }

  function initYear() {
    const y = String(new Date().getFullYear());
    $$('[data-year]').forEach((el) => { if (el.textContent !== y) el.textContent = y; });
  }

  applyConfig();
  initHeader();
  initMobileMenu();
  initScrollSpy();
  initReveal();
  initHours();
  initJourney();
  initReviews();
  initForm();
  initMap();
  initFab();
  initYear();
})();
