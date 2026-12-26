'use strict';
/* Himnario Cantos Espirituales. Sin dependencias: abre index.html desde cualquier servidor web. */
const CONFIG = {
  audios: true, // false = oculta el reproductor en toda la web
  iglesia: 'Iglesia de Cristo, congregación Playa Vista',
  lugar: 'Mpio. de Chiapa de Corzo',
  hermano: 'Hno. Pablo Germán Muñoz Escobar'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Conserva la longitud letra a letra, para poder resaltar sobre el texto original.
const llano = s => [...s].map(c => c.normalize('NFD')[0].toLowerCase()).join('');

const DIB = {
  libro: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500Zm0 0V20"/>',
  cuadro: '<rect x="3" y="4.500" width="18" height="15" rx="2"/><path d="m3.500 17 5.500-6 4.500 5 2.500-2.500 4.500 4"/><circle cx="16" cy="9" r="1.500"/>',
  lupa: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  teclas: '<path d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01" stroke-width="4"/>',
  cor: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11Z"/>',
  atras: '<path d="m15 5-7 7 7 7"/>', sig: '<path d="m9 5 7 7-7 7"/>',
  sube: '<path d="m5 15 7-7 7 7"/>', baja: '<path d="m5 9 7 7 7-7"/>',
  cerrar: '<path d="m6 6 12 12M18 6 6 18"/>', borrar: '<path d="M9 5h11v14H9l-6-7Zm3 4 5 6m0-6-5 6"/>',
  letra: '<path d="m3 18 5-12 5 12M5 14h6M15 18l3-8 3 8m-5-3h4"/>',
  lista: '<path d="M4 6h11M4 12h11M4 18h6M18 14v6M15 17h6"/>',
  pantalla: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
  compartir: '<path d="M12 15V4m-4 4 4-4 4 4M5 12v8h14v-8"/>',
  play: '<path d="M8 5v14l11-7Z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  bajar: '<path d="M12 4v11m-4-4 4 4 4-4M5 20h14"/>', hecho: '<path d="m5 12 5 5 9-10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.01"/>', mas: '<path d="M12 5v14M5 12h14"/>',
  lapiz: '<path d="m4 20 1-5L16 4l4 4L9 19Zm10-14 4 4"/>', basura: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  orden: '<path d="M8 20V4M4 8l4-4 4 4M16 4v16m-4-4 4 4 4-4"/>', nota: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  puntos: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="5"/>'
};
const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${DIB[n]}</svg>`;

/* ---------- datos guardados en el dispositivo ---------- */
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('ce-' + k)) ?? d } catch { return d } };
const guarda = (k, v) => { try { localStorage.setItem('ce-' + k, JSON.stringify(v)) } catch { avisa('Este navegador no deja guardar los cambios') } };
const valido = n => Number.isInteger(n) && n >= 1 && n <= H.length;
let H = [], buscado = '';
let favs = lee('favs', []), listas = lee('listas', []);
const aj = { tam: 24, animar: true, fuente: 'lora', tema: 'auto', repetir: true, ...lee('ajustes', {}) };
const FUENTES = { lora: ['Clásica', 'Lora,Georgia,serif'], sis: ['Sencilla', 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'], kalam: ['A mano', 'Kalam,cursive'] };

function aplica() {
  const r = document.documentElement;
  r.style.setProperty('--letra', aj.tam + 'px');
  r.style.setProperty('--guion', aj.tam >= 44 ? 'auto' : 'manual'); // solo se parten palabras con letra muy grande
  r.style.setProperty('--fl', (FUENTES[aj.fuente] || FUENTES.lora)[1]);
  r.classList.toggle('quieta', !aj.animar);
  if (aj.tema === 'auto') delete r.dataset.tema; else r.dataset.tema = aj.tema;
}

let tAviso;
function avisa(t, deshacer) {
  const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); a.classList.toggle('con', !!deshacer);
  if (deshacer) { const b = document.createElement('button'); b.textContent = 'Deshacer'; b.onclick = () => { a.classList.remove('ver'); deshacer() }; a.append(b) }
  if (D.open) D.append(a); else document.body.append(a); // dentro del diálogo, para que no quede tapado
  clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), deshacer ? 6000 : 2600);
}

/* ---------- búsqueda: número, título o cualquier frase ---------- */
function prepara() {
  for (const h of H) { h.ti = llano(h.t); h.li = h.v.flatMap(v => v[1]); h.ll = h.li.map(llano); h.todo = h.ll.join(' ').replace(/[^a-z0-9ñ ]/g, '').replace(/ +/g, ' ') }
}
function resalta(t, q) {
  const i = llano(t).indexOf(q);
  return i < 0 || !q ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
}
function busca(txt) {
  const q = llano(txt.trim());
  if (!q) return H.map(h => ({ h }));
  if (/^\d+$/.test(q)) return H.filter(h => String(h.n).startsWith(q)).map(h => ({ h }));
  const s = q.replace(/[^a-z0-9ñ ]/g, '').replace(/ +/g, ' ').trim(), ps = s.split(' '), a = [], b = [], c = [];
  if (!s) return [];
  for (const h of H) {
    const ti = h.ti.replace(/[^a-z0-9ñ ]/g, '');
    if (ti.includes(s)) { (ti.startsWith(s) ? a : b).push({ h, q }); continue }
    if (h.todo.includes(s)) {
      let k = h.ll.findIndex(l => l.replace(/[^a-z0-9ñ ]/g, '').includes(s));
      if (k < 0) k = h.ll.findIndex(l => l.includes(ps[0]));
      c.push({ h, q, l: h.li[Math.max(k, 0)] });
    } else if (ps.length > 1 && ps.every(p => ti.includes(p) || h.todo.includes(p))) {
      const k = h.ll.findIndex(l => l.includes(ps.reduce((x, y) => y.length > x.length ? y : x)));
      c.push({ h, q: '', l: k < 0 ? '' : h.li[k] });
    }
  }
  return [...a, ...b, ...c];
}

/* ---------- piezas ---------- */
const esFav = n => favs.includes(n);
const fila = ({ h, q = '', l }) => `<li><a href="#/himno/${h.n}"><span class="n">${h.n}</span><span class="ti">${resalta(h.t, q)}${l ? `<small>${resalta(l, q)}</small>` : ''}</span></a>
<button class="fv ${esFav(h.n) ? 'on' : ''}" data-fav="${h.n}" aria-pressed="${esFav(h.n)}" aria-label="Favorito: ${esc(h.t)}">${ico('cor', 'rell')}</button></li>`;
const leyenda = () => `<b>${esc(CONFIG.iglesia)}</b><br>${esc(CONFIG.lugar)}<br>${esc(CONFIG.hermano)}`;
const cuantos = (n, uno, varios = uno + 's') => n === 1 ? '1 ' + uno : n + ' ' + varios;
const cab = (volver = '#/', t = '', num = true) => `<div class="cab"><div class="caja"><a class="volver" data-volver href="${volver}">${ico('atras')}<span>Regresar</span></a><span class="d">${esc(t)}</span>${num ? `<button class="volver num" data-ac="teclado" aria-label="Ir a un número">${ico('teclas')}<span>Número</span></button>` : ''}</div></div>`;
const vacio = (t, p, b = '') => `<div class="vacio"><b>${t}</b><p>${p}</p>${b}</div>`;
const caja = (v, t) => `<div class="busca"><label for="q">${ico('lupa')}<input id="q" type="search" autocomplete="off" enterkeyhint="search" aria-label="Buscar himno por nombre, número o letra" placeholder="${t}" value="${esc(v)}"></label><button type="button" class="limpia" id="qx" aria-label="Borrar lo escrito" ${v ? '' : 'hidden'}>${ico('cerrar')}</button></div>`;

function ponFav(n) {
  favs = esFav(n) ? favs.filter(x => x !== n) : [...favs, n];
  guarda('favs', favs);
  $$(`[data-fav="${n}"]`).forEach(b => { b.classList.toggle('on', esFav(n)); b.setAttribute('aria-pressed', esFav(n)) });
  avisa(esFav(n) ? 'Guardado en favoritos' : 'Quitado de favoritos');
}

/* ---------- ilustraciones y efectos ---------- */
function portada() {
  return `<section class="port"><img class="foto" src="escenas/portada.webp" alt="" width="1800" height="1080" fetchpriority="high"><div class="velo" aria-hidden="true"></div><div class="caja"><div class="tx"><h1>Cantos Espirituales</h1><p>Himnario con ${H.length} himnos</p><p class="ley">${leyenda()}</p></div></div></section>`;
}
const ambiente = k => !TEMAS.cae(k) ? '' : `<div class="lluvia ll-${TEMAS.cae(k)}">${Array.from({ length: 12 }, (_, i) => `<i class="petalo p${i % 4}" style="left:${(i * 31 + 4) % 100}%;animation-duration:${(9 + i * 5 % 8)}s;animation-delay:-${(i * 2.3).toFixed(1)}s"></i>`).join('')}</div>`;
const escena = k => `<div class="banda" aria-hidden="true">${TEMAS.dibujo(k)}${ambiente(k)}</div>`;
function colores(k) { // toda la página toma los colores del tema
  const r = document.documentElement.style, m = $('meta[name=theme-color]');
  if (!k) { ['--laca', '--pri', '--bg', '--sup', '--ray'].forEach(v => r.removeProperty(v)); m.content = '#142a40'; return }
  const c = TEMAS.color(k), t = TEMAS.tinte(k);
  r.setProperty('--laca', c); r.setProperty('--pri', `light-dark(${c},${t})`); m.content = c;
  r.setProperty('--bg', `light-dark(color-mix(in srgb,${c} 4%,#fff),color-mix(in srgb,${c} 20%,#06090c))`);
  r.setProperty('--sup', `light-dark(color-mix(in srgb,${c} 11%,#fff),color-mix(in srgb,${c} 42%,#0a0e12))`);
  r.setProperty('--ray', `light-dark(color-mix(in srgb,${c} 22%,#fff),color-mix(in srgb,${c} 60%,#1a2024))`);
}
const calma = () => !aj.animar || matchMedia('(prefers-reduced-motion:reduce)').matches;
function brillo(x, y, r, ms) { // halo dorado, discreto
  if (calma()) return;
  const f = document.createElement('i'); f.className = 'halo'; f.style.cssText = `left:${x}px;top:${y}px;width:${r}px;height:${r}px`;
  (D.open ? D : document.body).append(f);
  f.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => f.remove();
}
addEventListener('pointerdown', e => { if (e.target.closest('.btn,.loseta,.barra button,.barra a,.tec button,.sig a,.temas a')) brillo(e.clientX, e.clientY, 150, 600) });

/* ---------- vistas ---------- */
const V = $('#vista');
function buscador(pinta) { // caja de búsqueda de la portada y de «Todos los himnos»
  const q = $('#q'), x = $('#qx');
  q.oninput = () => { buscado = q.value; x.hidden = !buscado; pinta() };
  x.onclick = () => { q.value = ''; q.oninput(); q.focus() };
  q.onkeydown = e => { if (e.key === 'Enter') { const r = busca(q.value), n = /^\d+$/.test(q.value.trim()) && +q.value; if (n && valido(n)) location.hash = '#/himno/' + n; else if (r.length === 1) location.hash = '#/himno/' + r[0].h.n; else q.blur() } };
  pinta();
}
const hallados = r => r.length ? `<ol class="lis">${r.map(fila).join('')}</ol>` : vacio('No encontré ese himno', 'Prueba con menos palabras o con otra parte de la letra.');
function inicio() {
  document.title = 'Cantos Espirituales';
  const los = (href, c, i, t, p) => `<a class="loseta l-${c}" href="${href}">${ico(i)}<span>${t}<small>${p}</small></span></a>`, f = favs.filter(valido).length;
  V.innerHTML = portada() + `<div class="caja ini">${caja(buscado, 'Busca un himno')}
<nav class="losetas" aria-label="Secciones"><button class="loseta l-sol" data-ac="teclado">${ico('teclas')}<span>Marcar número<small>Si ya sabes cuál es</small></span></button>${los('#/todos', 'crema', 'libro', 'Todos los himnos', 'Del 1 al ' + H.length)}${los('#/temas', 'cielo', 'cuadro', 'Por temas', cuantos(TEMAS.lista.length, 'tema'))}${los('#/favoritos', 'rosa', 'cor', 'Favoritos', f ? cuantos(f, 'himno') : 'Los que más te gustan')}${los('#/listas', 'coral', 'lista', 'Mis listas', listas.length ? cuantos(listas.length, 'lista') : 'Para el culto')}</nav><div id="res"></div></div>
<footer class="pie"><div class="caja"><p>${esc(CONFIG.iglesia)}, ${esc(CONFIG.lugar)}</p><a class="btn" href="#/acerca">${ico('info')}Ayuda e instalación</a></div></footer>`;
  let ya = !!buscado.trim();
  buscador(() => {
    const si = !!buscado.trim(), r = si ? busca(buscado) : [];
    $('.ini').classList.toggle('buscando', si);
    $('#res').innerHTML = si ? `<p class="cuenta" role="status">${cuantos(r.length, 'himno')}</p>` + hallados(r) : '';
    if (si && !ya) $('.busca').scrollIntoView({ block: 'start' }); // que los resultados queden a la vista
    ya = si;
  });
}
function todos() {
  document.title = 'Todos los himnos';
  V.innerHTML = cab(vino(/^#\/favoritos/, '#/')) + `<div class="caja pag ancha"><h1>Todos los himnos</h1>${caja(buscado, 'Nombre, número o letra')}<div id="res"></div></div>`;
  buscador(() => { const r = busca(buscado); $('#res').innerHTML = (buscado.trim() ? `<p class="cuenta" role="status">${cuantos(r.length, 'himno')}</p>` : '') + hallados(r) });
}
function temas() {
  document.title = 'Himnos por temas';
  V.innerHTML = cab() + `<div class="caja pag ancha"><h1>Himnos por temas</h1><div class="temas">${TEMAS.lista.map(k => `<a href="#/tema/${k}" style="background:${TEMAS.color(k)}">${TEMAS.dibujo(k, 1)}<span>${esc(TEMAS.nombre(k))}<small>${cuantos(TEMAS.himnos[k].length, 'himno')}</small></span></a>`).join('')}</div></div>`;
}
function favoritos() {
  document.title = 'Favoritos';
  const r = favs.filter(valido).sort((a, b) => a - b).map(n => ({ h: H[n - 1] }));
  V.innerHTML = cab() + `<div class="caja pag ancha"><h1>Favoritos</h1>${r.length ? `<p class="guia">Para quitar uno, toca su corazón.</p><ol class="lis">${r.map(fila).join('')}</ol>` : vacio('Aún no tienes favoritos', 'Toca el corazón de un himno y aparecerá aquí.', `<a class="btn" href="#/todos">${ico('libro')}Ver los himnos</a>`)}</div>`;
}
function misListas() {
  document.title = 'Mis listas';
  V.innerHTML = cab() + `<div class="caja pag"><h1>Mis listas</h1><p class="guia">Prepara los himnos del culto y cántalos en orden.</p><button class="btn gran" data-ac="nueva">${ico('mas')}Crear una lista</button>${listas.length ? `<ul class="fichas">${listas.map(l => `<li><a href="#/lista/${l.id}"><span class="ti">${esc(l.t)}<small>${l.n.length ? cuantos(l.n.length, 'himno') : 'Sin himnos todavía'}</small></span>${ico('sig')}</a></li>`).join('')}</ul>` : ''}</div>`;
}
function nuevaLista(n, l) { // crear (con un himno dentro si se da n) o cambiar el nombre de l
  dialogo(l ? 'Cambiar el nombre' : 'Lista nueva', `<form id="nl"><label class="et" for="nt">Nombre de la lista</label><input class="campo" id="nt" maxlength="60" autocomplete="off" required value="${l ? esc(l.t) : ''}">${l ? '' : `<p class="et">O toca uno de estos</p><div class="chips">${['Domingo', 'Entre semana', 'Santa Cena', 'Ensayo'].map(t => `<button type="button" class="btn cl">${t}</button>`).join('')}</div>`}<button class="btn gran">${l ? 'Guardar nombre' : 'Crear lista'}</button></form>`);
  const i = $('#nt');
  $$('.chips button', D).forEach(b => b.onclick = () => { i.value = b.textContent; $$('.chips button', D).forEach(x => x.classList.toggle('on', x === b)) });
  $('#nl').onsubmit = e => {
    e.preventDefault(); const t = i.value.trim(); if (!t) return i.focus();
    D.close();
    if (l) { l.t = t; guarda('listas', listas); verLista(l); return avisa('Nombre cambiado') }
    const x = creaLista(t, n ? [n] : []);
    if (n) avisa(`Agregado a «${t}»`); else location.hash = '#/lista/' + x.id;
  };
  i.focus();
}

function verTema(k) {
  document.title = TEMAS.nombre(k);
  V.innerHTML = cab(vino(/^#\/himno\//, '#/temas')) + escena(k) + `<div class="caja pag ancha"><h1>${esc(TEMAS.nombre(k))}</h1><ol class="lis">${TEMAS.himnos[k].map(n => fila({ h: H[n - 1] })).join('')}</ol></div>`;
}
function creaLista(t, n = []) {
  const l = { id: Date.now().toString(36), t: t.slice(0, 60), n };
  listas = [...listas, l]; guarda('listas', listas); return l;
}

function bloque(v, num) {
  const p = `<p>${v[1].map(x => `<i>${esc(x)}</i>`).join('')}</p>`;
  return v[0] === 'e' ? `<div class="est"><span>${num || ''}</span>${p}</div>` : `<div class="est co"><b>${v[0] === 'u' ? 'Último coro' : 'Coro'}</b>${p}</div>`;
}

function vecinos(n, lista) {
  if (lista) { const i = lista.n.indexOf(n); return [lista.n[i - 1], lista.n[i + 1]] }
  return [n - 1, n + 1].map(x => valido(x) ? x : undefined);
}
const suf = l => l ? '?lista=' + l.id : '';

function himno(n, lista) {
  const h = H[n - 1], k0 = TEMAS.de(n); let k = 0;
  const solo = h.v.filter(v => v[0] === 'e').length === 1;
  document.title = `${n}. ${h.t}`;
  const [a, s] = vecinos(n, lista);
  const nav = (x, t, c) => x ? `<a class="v-${c}" href="#/himno/${x}${suf(lista)}"><small>${ico(c)}${t}</small>${x}. ${esc(H[x - 1].t)}</a>` : '';
  V.innerHTML = cab(lista ? '#/lista/' + lista.id : origen, n) +
    escena(k0) + `<article class="hoja"><header><div class="n">${n}</div><h1>${esc(h.t)}</h1><a class="dtema" href="#/tema/${k0}">${esc(TEMAS.nombre(k0))}</a>${lista ? `<p class="enl">${esc(lista.t)}: himno ${lista.n.indexOf(n) + 1} de ${lista.n.length}</p>` : ''}</header>${CONFIG.audios ? (h.a ? `<div class="audio"><button class="btn oye" id="play">${ico('play')}<span>Escuchar</span></button><div id="linea" hidden><input id="pos" type="range" min="0" max="1000" value="0" aria-label="Posición del audio"><output id="tpo">0:00</output></div></div>` : '<p class="av">Este himno todavía no tiene audio.</p>') : ''}
<div class="letra">${h.v.map(v => bloque(v, v[0] === 'e' && !solo ? ++k : 0)).join('')}</div>
<nav class="sig" aria-label="Otros himnos">${nav(a, 'Anterior', 'atras')}${nav(s, 'Siguiente', 'sig')}</nav></article>
<div class="barra"><div><button data-fav="${n}" class="${esFav(n) ? 'on' : ''}" aria-pressed="${esFav(n)}">${ico('cor', 'rell')}Favorito</button><button data-ac="alista" data-n="${n}">${ico('lista')}Lista</button><button data-ac="letra" data-n="${n}">${ico('letra')}Letra</button><a class="anc" href="#/proyectar/${n}${suf(lista)}">${ico('pantalla')}Proyectar</a><button data-ac="masop" data-n="${n}">${ico('puntos')}Más</button></div></div>`;
  if (CONFIG.audios && h.a) audio(h);
}

/* ---------- audio ---------- */
let son = null, sonUrl = null;
function callaAudio() { if (son) { son.pause(); son.removeAttribute('src'); son.load(); son = null } if (sonUrl) { URL.revokeObjectURL(sonUrl); sonUrl = null } }
const almacen = () => caches.open('audio-himnos');
// Solo se puede guardar un audio alojado en esta misma web: el servidor actual de audios no lo permite.
const propio = h => CONFIG.audios && h.a && 'caches' in window && new URL(h.a, location.href).origin === location.origin;
const audioGuardado = async h => { try { return propio(h) && await (await almacen()).match(h.a) } catch { return false } };
function audio(h) {
  const a = son = new Audio(), P = $('#play'), R = $('#pos'), T = $('#tpo'), hoja = $('.hoja');
  a.preload = 'none';
  const mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const cara = () => { P.innerHTML = ico(a.paused ? 'play' : 'pausa') + `<span>${a.paused ? 'Escuchar' : 'Pausar'}</span>`; hoja.classList.toggle('suena', !a.paused) };
  a.onplay = a.onpause = cara;
  a.onended = () => { a.currentTime = 0; cara() };
  a.ontimeupdate = () => { if (a.duration) { R.value = a.currentTime / a.duration * 1000; T.textContent = mm(a.currentTime) + ' / ' + mm(a.duration) } };
  R.oninput = () => { if (a.duration) a.currentTime = R.value / 1000 * a.duration };
  P.onclick = async () => {
    if (!a.paused) return a.pause();
    try {
      if (!a.src) { const g = await audioGuardado(h); if (son !== a) return; a.src = g ? sonUrl = URL.createObjectURL(await g.blob()) : h.a }
      $('#linea').hidden = false; await a.play();
    } catch (e) { if (e.name !== 'AbortError') { a.removeAttribute('src'); a.load(); cara(); $('#linea').hidden = true; avisa(navigator.onLine ? 'No se pudo abrir el audio' : 'Sin internet no se puede oír este himno') } }
  };
}
async function guardaAudio(h) {
  try {
    const c = await almacen();
    if (await c.match(h.a)) { await c.delete(h.a); return avisa('Audio quitado del teléfono') }
    avisa('Guardando audio…');
    const r = await fetch(h.a); if (!r.ok) throw 0;
    await c.put(h.a, r); avisa('Listo: ya suena sin internet');
  } catch { avisa('No se pudo guardar el audio') }
}
async function masop(n) {
  const h = H[n - 1], g = await audioGuardado(h);
  const l = (location.hash.split('?')[1] || '');
  dialogo('Más opciones', `<div class="elig gr"><a href="#/proyectar/${n}${l ? '?' + l : ''}">${ico('pantalla')}<span>Proyectar en pantalla grande</span></a><button data-ac="compartir" data-n="${n}">${ico('compartir')}<span>Compartir este himno</span></button>${propio(h) ? `<button data-ac="guardaudio" data-n="${n}">${ico(g ? 'hecho' : 'bajar')}<span>${g ? 'Quitar el audio guardado' : 'Guardar audio para oírlo sin internet'}</span></button>` : ''}</div>`);
}

/* ---------- una lista ---------- */
let ordenando = false;
function verLista(l) {
  document.title = l.t;
  const hay = l.n.length, ti = n => `<span class="n">${n}</span><span class="ti">${esc(H[n - 1].t)}</span>`, op = (id, i, t) => `<button id="${id}">${ico(i)}<span>${t}</span></button>`;
  if (hay < 1) ordenando = false;
  V.innerHTML = cab('#/listas', '', !ordenando) + `<div class="caja pag"><h1>${esc(l.t)}</h1>` + (ordenando ? `<p class="guia">Mueve los himnos o quita los que no quieras.</p><ol class="fichas ord">${l.n.map((n, i) => `<li><div class="cual">${ti(n)}</div><div class="mueve"><button class="btn cl" data-mv="${i},-1" ${i ? '' : 'disabled'}>${ico('sube')}Subir</button><button class="btn cl" data-mv="${i},1" ${i < hay - 1 ? '' : 'disabled'}>${ico('baja')}Bajar</button><button class="btn cl pel" data-qt="${i}">Quitar</button></div></li>`).join('')}</ol><div class="fijo"><button class="btn gran" id="fin">${ico('hecho')}Listo</button></div>`
    : hay ? `<p class="guia">${cuantos(hay, 'himno')}</p><a class="btn gran" href="#/himno/${l.n[0]}?lista=${l.id}">${ico('nota')}Empezar a cantar</a><ol class="fichas">${l.n.map(n => `<li><a href="#/himno/${n}?lista=${l.id}">${ti(n)}${ico('sig')}</a></li>`).join('')}</ol><a class="btn cl gran" href="#/agregar/${l.id}">${ico('mas')}Agregar himnos</a>`
      : vacio('Esta lista está vacía', 'Busca los himnos y agrégalos con un toque.', `<a class="btn gran" href="#/agregar/${l.id}">${ico('mas')}Agregar himnos</a>`)) +
    (ordenando ? '' : `<h2>Opciones de la lista</h2><div class="elig gr">${hay ? op('ord', 'orden', 'Ordenar o quitar himnos') + `<a href="#/proyectar/${l.n[0]}?lista=${l.id}">${ico('pantalla')}<span>Proyectar en pantalla grande</span></a>` + op('cmp', 'compartir', 'Compartir la lista') : ''}${op('ren', 'lapiz', 'Cambiar el nombre')}${op('bor', 'basura', 'Borrar la lista')}</div>`) + '</div>';
  const pon = () => { guarda('listas', listas); verLista(l) }, al = (id, f) => { const b = $('#' + id); if (b) b.onclick = f };
  $$('[data-mv]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.mv.split(',').map(Number);[l.n[i], l.n[i + d]] = [l.n[i + d], l.n[i]]; pon(); const x = $(`[data-mv="${i + d},${d}"]:not([disabled])`) || $(`[data-mv="${i + d},${-d}"]`); if (x) { x.focus({ preventScroll: true }); x.closest('li').classList.add('movido'); x.scrollIntoView({ block: 'nearest' }) } });
  $$('[data-qt]').forEach(b => b.onclick = () => { const i = +b.dataset.qt, [n] = l.n.splice(i, 1); pon(); avisa(`Quitado: ${H[n - 1].t}`, () => { l.n.splice(i, 0, n); guarda('listas', listas); if (location.hash === '#/lista/' + l.id) verLista(l) }) });
  al('ord', () => { ordenando = true; verLista(l); scrollTo(0, 0) });
  al('fin', () => { ordenando = false; verLista(l); scrollTo(0, 0) });
  al('ren', () => nuevaLista(0, l));
  al('cmp', () => comparte(l.t, l.n.map(n => `${n}. ${H[n - 1].t}`).join('\n'), `#/compartida?t=${encodeURIComponent(l.t)}&n=${l.n.join(',')}`));
  al('bor', () => { dialogo('¿Borrar esta lista?', `<p>Se borrará «${esc(l.t)}» de este teléfono. Los himnos no se borran.</p><div class="dos"><button class="btn cl" data-ac="cerrar">No, dejarla</button><button class="btn pel" id="si">Sí, borrar</button></div>`); $('#si').onclick = () => { listas = listas.filter(x => x !== l); guarda('listas', listas); D.close(); regresa('#/listas'); avisa('Lista borrada') } });
}
function agregar(l) { // elegir himnos con un toque
  document.title = 'Agregar himnos';
  V.innerHTML = cab('#/lista/' + l.id, '', false) + `<div class="caja pag"><h1>Agregar himnos</h1><p class="guia">Lista: ${esc(l.t)}</p>${caja('', 'Nombre, número o letra')}<div id="res"></div><div class="fijo"><button class="btn gran" id="fin"></button></div></div>`;
  const q = $('#q'), x = $('#qx'), fin = () => { $('#fin').innerHTML = `${ico('hecho')}Listo${l.n.length ? ', ' + cuantos(l.n.length, 'himno') : ''}` };
  const bot = n => l.n.includes(n) ? `${ico('hecho')}En la lista` : `${ico('mas')}Agregar`;
  const pinta = () => { const r = busca(q.value); $('#res').innerHTML = r.length ? `<ol class="lis elige">${r.map(({ h, q, l: li }) => `<li><div class="cual"><span class="n">${h.n}</span><span class="ti">${resalta(h.t, q || '')}${li ? `<small>${resalta(li, q)}</small>` : ''}</span></div><button class="btn cl ${l.n.includes(h.n) ? 'on' : ''}" data-mete="${h.n}" aria-pressed="${l.n.includes(h.n)}">${bot(h.n)}</button></li>`).join('')}</ol>` : hallados(r) };
  q.oninput = () => { x.hidden = !q.value; pinta() }; x.onclick = () => { q.value = ''; q.oninput(); q.focus() };
  q.onkeydown = e => { if (e.key === 'Enter') q.blur() };
  $('#res').onclick = e => { const b = e.target.closest('[data-mete]'); if (!b) return; const n = +b.dataset.mete, si = l.n.includes(n); l.n = si ? l.n.filter(y => y !== n) : [...l.n, n]; guarda('listas', listas); b.classList.toggle('on', !si); b.setAttribute('aria-pressed', !si); b.innerHTML = bot(n); fin() };
  $('#fin').onclick = () => regresa('#/lista/' + l.id);
  pinta(); fin();
}
function compartida(p) {
  const t = (p.get('t') || 'Lista compartida').slice(0, 60), n = [...new Set((p.get('n') || '').split(',').map(Number).filter(valido))];
  document.title = t;
  V.innerHTML = cab() + `<div class="caja pag"><h1>${esc(t)}</h1><p class="guia">Te compartieron esta lista.</p>${n.length ? `<button class="btn gran" id="gl">${ico('mas')}Guardar en mis listas</button>` : ''}<ol class="fichas">${n.map(x => `<li><a href="#/himno/${x}"><span class="n">${x}</span><span class="ti">${esc(H[x - 1].t)}</span>${ico('sig')}</a></li>`).join('')}</ol>${n.length ? '' : vacio('El enlace no trae himnos', 'Pide que te lo manden otra vez.')}</div>`;
  if (n.length) $('#gl').onclick = () => { const l = creaLista(t, n); avisa('Lista guardada'); cambia('#/lista/' + l.id) };
}

/* ---------- acerca de ---------- */
let instalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; const b = $('#inst'); if (b) b.hidden = false });
function acerca() {
  document.title = 'Ayuda';
  V.innerHTML = cab() + `<div class="caja pag"><h1>Ayuda</h1><p class="dedica">${leyenda()}</p>
<p>Esperamos que sea para el provecho y edificación del cuerpo de Cristo: un instrumento más para alabar y glorificar el nombre de Dios.</p>
<h2>Buscar un himno</h2><p>Escribe el nombre o una parte de la letra. Si sabes el número, toca «Marcar número».</p>
<h2>Guardar tus favoritos</h2><p>Toca el corazón de un himno. Después lo encuentras en «Favoritos».</p>
<h2>Preparar una lista</h2><p>Entra en «Mis listas», toca «Crear una lista» y agrega los himnos. Al cantar, «Siguiente» te lleva al que sigue.</p>
<h2>Oír sin internet</h2><p>Abre el himno, toca «Más» y luego «Guardar audio».</p>
<h2>Tenerlo en el teléfono</h2><p>Se instala desde el navegador y las letras funcionan sin internet después de la primera visita.</p><button class="btn" id="inst" ${instalar ? '' : 'hidden'}>${ico('bajar')}Instalar himnario</button>
<p><b>Android:</b> abre el menú de Chrome y toca «Instalar aplicación» o «Añadir a pantalla de inicio».<br><b>iPhone:</b> en Safari toca Compartir y luego «Añadir a pantalla de inicio».</p>
<h2>Proyectar en el culto</h2><p>Abre un himno, toca «Más» y luego «Proyectar». Avanza con las flechas del teclado, la barra espaciadora o tocando la pantalla. Con Esc sales.</p>
<h2>Créditos</h2><p>Basado en la aplicación Cantos Espirituales de Digital Wolf: Derblak, desarrollo; Kuski, arte y base de datos. Todos los himnos pertenecen a sus autores.</p></div>`;
  $('#inst').onclick = async () => { if (!instalar) return; instalar.prompt(); await instalar.userChoice; instalar = null; $('#inst').hidden = true };
}

/* ---------- proyector ---------- */
const PR = $('#proyector'); let lams = [], iL = 0, pr = null, tQ;
function trocea(ls) { if (ls.length <= 6) return [ls]; const k = Math.ceil(ls.length / 6), t = Math.ceil(ls.length / k), o = []; for (let i = 0; i < ls.length; i += t) o.push(ls.slice(i, i + t)); return o }
function laminas(h) {
  const o = [{ tit: 1, l: [h.t], e: 'Título' }], coro = h.v.find(v => v[0] === 'c'), nc = h.v.filter(v => v[0] === 'c').length;
  let k = 0; const mete = v => trocea(v[1]).forEach(l => o.push({ co: v[0] !== 'e', l, e: v[0] === 'e' ? 'Estrofa ' + k : v[0] === 'u' ? 'Último coro' : 'Coro' }));
  h.v.forEach((v, i) => {
    if (v[0] === 'e') k++;
    mete(v);
    // El coro se repite tras cada estrofa, salvo que el himno ya traiga otro detrás.
    if (aj.repetir && nc === 1 && v[0] === 'e' && h.v.indexOf(coro) < i && (!h.v[i + 1] || h.v[i + 1][0] === 'e')) mete(coro);
  });
  return o;
}
function proyecta(n, lista) {
  const h = H[n - 1]; colores(TEMAS.de(n)); pr = { n, lista }; lams = laminas(h); iL = 0;
  document.title = 'Proyectando: ' + h.t; PR.hidden = false; V.inert = true;
  PR.innerHTML = `<div class="arr"><span>${n}. ${esc(h.t)}</span><button class="volver" id="psal">${ico('cerrar')}<span>Salir</span></button></div><div class="fondo" aria-hidden="true">${TEMAS.dibujo(TEMAS.de(n))}${ambiente(TEMAS.de(n))}</div><div id="lam"></div><div class="aba"><button class="volver" id="pant">${ico('atras')}<span>Anterior</span></button><output id="pnum"></output><button class="volver" id="psig"><span>Siguiente</span>${ico('sig')}</button></div>`;
  $('#psal').onclick = sal; $('#pant').onclick = () => pasa(-1); $('#psig').onclick = () => pasa(1);
  $('#lam').onclick = e => pasa(e.clientX < innerWidth * .3 ? -1 : 1);
  if (PR.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { });
  lamina(); despierta();
}
function lamina() {
  const s = lams[iL], c = $('#lam');
  c.innerHTML = s.tit ? `<div class="tit"><small>${pr.n}</small>${esc(s.l[0])}</div>` : `<div class="${s.co ? 'co' : ''}">${s.l.map(esc).join('<br>')}</div>`;
  $('#pnum').textContent = `${s.e} · ${iL + 1} de ${lams.length}`;
  ajusta();
  if (!calma()) c.firstElementChild.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
}
function ajusta() { // la letra más grande que quepa
  const c = $('#lam'), d = c && c.firstElementChild; if (!d) return;
  let a = 16, b = Math.min(innerWidth, innerHeight * 1.6) / (lams[iL].tit ? 9 : 11); b = Math.max(b, 24);
  const w = c.clientWidth - innerWidth * .08, h = c.clientHeight;
  for (let i = 0; i < 9; i++) { const m = (a + b) / 2; d.style.fontSize = m + 'px'; d.scrollWidth <= w + 1 && d.offsetHeight <= h ? a = m : b = m }
  d.style.fontSize = a + 'px';
}
function pasa(d) {
  const j = iL + d;
  if (lams[j]) { iL = j; return lamina() }
  if (!pr.lista) return;
  const x = vecinos(pr.n, pr.lista)[d > 0 ? 1 : 0];
  if (x) cambia(`#/proyectar/${x}${suf(pr.lista)}`);
}
function sal() { regresa(`#/himno/${pr.n}${suf(pr.lista)}`, true) }
function cierraPr() { if (PR.hidden) return; PR.hidden = true; PR.innerHTML = ''; V.inert = false; pr = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }) }
function despierta() { PR.classList.remove('quieto'); clearTimeout(tQ); tQ = setTimeout(() => PR.classList.add('quieto'), 3500) }
['pointermove', 'pointerdown', 'focusin'].forEach(e => PR.addEventListener(e, despierta));
addEventListener('resize', () => pr && ajusta());
let eraFS = false;
document.addEventListener('fullscreenchange', () => { if (eraFS && !document.fullscreenElement && pr) sal(); eraFS = !!document.fullscreenElement });
addEventListener('keydown', e => {
  if (!pr) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { if (e.target.closest?.('button') && [' ', 'Enter'].includes(e.key)) return; e.preventDefault(); pasa(1) }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); pasa(-1) }
  else if (e.key === 'Escape') sal();
});

/* ---------- pantalla siempre encendida al cantar ---------- */
let vela = null, quiereVela = false;
async function enciende(si) {
  quiereVela = si;
  try { if (si && !vela && 'wakeLock' in navigator && document.visibilityState === 'visible') { const v = await navigator.wakeLock.request('screen'); if (!quiereVela) return v.release(); vela = v; v.onrelease = () => { vela = null } } else if (!si && vela) await vela.release() } catch { }
}
document.addEventListener('visibilitychange', () => { if (quiereVela) enciende(true) });

/* ---------- diálogos ---------- */
const D = $('#dialogo');
function dialogo(t, html) { document.body.append($('#aviso')); D.innerHTML = `<div class="dc"><h2 id="dlg-t">${t}</h2><button class="ico" data-ac="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></div>${html}`; if (!D.open) D.showModal() }
D.addEventListener('close', () => document.body.append($('#aviso')));
D.onclick = e => { if (e.target === D) { const r = D.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) D.close() } };

function teclado() {
  let t = '';
  dialogo('Número del himno', `<output class="vis" id="vis"></output><span class="vt" id="vt" role="status"></span><div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-d="${n}">${n}</button>`).join('')}<button data-d="x" aria-label="Borrar último número">${ico('borrar')}</button><button data-d="0">0</button><button class="ir" id="ir">Abrir</button></div>`);
  const pinta = () => { const n = +t; $('#vis').textContent = t || '–'; $('#vt').textContent = !t ? `Del 1 al ${H.length}` : valido(n) ? H[n - 1].t : `Solo hay himnos del 1 al ${H.length}`; $('#ir').disabled = !valido(n) };
  const pon = d => { t = d === 'x' ? t.slice(0, -1) : (t + d).replace(/^0+/, '').slice(0, 3); pinta() };
  const abre = () => { if (valido(+t)) { D.close(); location.hash = '#/himno/' + +t } };
  $$('[data-d]', D).forEach(b => b.onclick = () => pon(b.dataset.d)); $('#ir').onclick = abre;
  const k = e => { if (/^\d$/.test(e.key)) pon(e.key); else if (e.key === 'Backspace') pon('x'); else if (e.key === 'Enter' && !e.target.closest('.dc')) { e.preventDefault(); abre() } };
  D.addEventListener('keydown', k); D.addEventListener('close', () => D.removeEventListener('keydown', k), { once: true });
  pinta(); $('[data-d="1"]', D).focus();
}
function letra(n) {
  const seg = (k, o) => `<div class="seg">${o.map(([v, t, f]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(aj[k]) === String(v)}" ${f ? `style="font-family:${esc(f)}"` : ''}>${t}</button>`).join('')}</div>`;
  const v = n ? H[n - 1].v[0][1][0] : 'Santo, santo, santo';
  dialogo('Letra', `<p class="prueba" aria-hidden="true">${esc(v)}</p><div class="tam"><button class="btn cl" data-t="-3"><b style="font-size:19px">A</b>Más chica</button><button class="btn cl" data-t="3"><b style="font-size:30px">A</b>Más grande</button></div>
<fieldset class="opc"><legend>Tipo de letra</legend>${seg('fuente', Object.entries(FUENTES).map(([k, [t, f]]) => [k, t, f]))}</fieldset>
<fieldset class="opc"><legend>Fondo</legend>${seg('tema', [['claro', 'Claro'], ['noche', 'Noche'], ['auto', 'Automático']])}</fieldset>
<details class="opc"><summary>Otros ajustes</summary><fieldset class="opc"><legend>Animaciones</legend>${seg('animar', [[true, 'Sí'], [false, 'No']])}</fieldset>
<fieldset class="opc"><legend>Al proyectar, repetir el coro tras cada estrofa</legend>${seg('repetir', [[true, 'Sí'], [false, 'No']])}</fieldset></details>
<button class="btn gran" data-ac="cerrar">${ico('hecho')}Listo</button>`);
  const lim = () => $$('[data-t]', D).forEach(b => b.disabled = b.dataset.t < 0 ? aj.tam <= 18 : aj.tam >= 56);
  $$('[data-t]', D).forEach(b => b.onclick = () => { aj.tam = Math.min(56, Math.max(18, aj.tam + +b.dataset.t)); aplica(); guarda('ajustes', aj); lim() }); lim();
  $$('[data-k]', D).forEach(b => b.onclick = () => { const v = b.dataset.v; aj[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; $$(`[data-k="${b.dataset.k}"]`, D).forEach(x => x.setAttribute('aria-pressed', x === b)); aplica(); guarda('ajustes', aj) });
}
function alista(n) {
  if (!listas.length) return nuevaLista(n);
  const en = l => l.n.includes(n);
  dialogo('Agregar a una lista', `<div class="elig">${listas.map((l, i) => `<button data-l="${i}" class="${en(l) ? 'on' : ''}" aria-pressed="${en(l)}"><span>${esc(l.t)}<small>${en(l) ? 'Ya está en esta lista' : cuantos(l.n.length, 'himno')}</small></span>${ico(en(l) ? 'hecho' : 'mas')}</button>`).join('')}</div><button class="btn cl gran" id="otra">${ico('mas')}Crear otra lista</button><button class="btn gran" data-ac="cerrar">${ico('hecho')}Listo</button>`);
  $$('[data-l]', D).forEach(b => b.onclick = () => { const l = listas[b.dataset.l], si = en(l); l.n = si ? l.n.filter(x => x !== n) : [...l.n, n]; guarda('listas', listas); const i = b.dataset.l; alista(n); $(`[data-l="${i}"]`, D).focus(); avisa(si ? `Quitado de «${l.t}»` : `Agregado a «${l.t}»`) });
  $('#otra').onclick = () => nuevaLista(n);
}
async function comparte(titulo, texto, hash) {
  const url = location.href.split('#')[0] + hash;
  if (navigator.share) { try { await navigator.share({ title: titulo, text: texto, url }) } catch (e) { if (e.name !== 'AbortError') avisa('No se pudo compartir') } return }
  try { await navigator.clipboard.writeText(`${texto}\n${url}`); avisa('Enlace copiado') } catch { avisa('No se pudo copiar el enlace') }
}

document.addEventListener('click', e => {
  const v = e.target.closest('[data-volver]'); if (v && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); return regresa(v.getAttribute('href')) }
  const f = e.target.closest('[data-fav]'); if (f) { const n = +f.dataset.fav, c = f.querySelector('svg').getBoundingClientRect(); if (!esFav(n)) [90, 150].forEach((r, i) => setTimeout(brillo, i * 140, c.x + c.width / 2, c.y + c.height / 2, r, 900)); return ponFav(n) }
  const b = e.target.closest('[data-ac]'); if (!b) return;
  const n = +b.dataset.n;
  ({ teclado, letra: () => letra(n), nueva: () => nuevaLista(), masop: () => masop(n), guardaudio: () => { D.close(); guardaAudio(H[n - 1]) }, cerrar: () => D.close(), alista: () => alista(n), compartir: () => D.close() || comparte(H[n - 1].t, `${n}. ${H[n - 1].t}`, '#/himno/' + n) })[b.dataset.ac]?.();
});

/* ---------- rutas ---------- */
const alto = {}; let antes = null, origen = '#/', ult = null, hereda = null, yendo = false, destino = null;
/* Cada paso recuerda de dónde vino: «Regresar» y el botón atrás del teléfono hacen lo mismo. */
function anota() {
  let s = history.state;
  if (!s || !s.i) { s = hereda || { i: ult ? ult.i + 1 : 1, previa: ult ? ult.h : null, origen }; history.replaceState(s, '') }
  const paso = ult && s.i < ult.i ? 'ant' : 'sig';
  hereda = null; ult = { i: s.i, h: location.hash || '#/' };
  return paso;
}
const vino = (re, si_no) => re.test(history.state?.previa || '') ? history.state.previa : si_no;
function cambia(h) { hereda = history.state; location.replace(h) }
function regresa(h, enSitio) {
  if (yendo) return; yendo = true; setTimeout(() => yendo = false, 500);
  if (history.state?.previa === h) { destino = h; history.back() } else if (enSitio) cambia(h); else location.hash = h;
}
function ruta() {
  const d = destino; destino = null;
  if (d && (location.hash || '#/') !== d) return cambia(d); // el historial no coincidía: se va directo
  const n = +(location.hash.match(/#\/himno\/(\d+)/) || [])[1], m = +((antes || '').match(/^\/himno\/(\d+)/) || [])[1], paso = anota();
  if (antes === null || pr || calma() || !document.startViewTransition || location.hash.startsWith('#/proyectar')) return muestra();
  document.documentElement.dataset.paso = n && m ? (n > m ? 'sig' : 'ant') : yendo ? 'ant' : paso;
  document.startViewTransition(muestra).ready.catch(() => { });
}
function muestra() {
  const [c, qs = ''] = (location.hash.slice(1) || '/').split('?'), [, a = '', b = ''] = c.split('/'), p = new URLSearchParams(qs);
  const l = listas.find(x => x.id === p.get('lista')), n = +b, lis = l && l.n.includes(n) ? l : null;
  if (antes !== null) alto[antes] = scrollY;
  if (D.open) D.close();
  if (a === 'proyectar' && valido(n)) { callaAudio(); antes = null; enciende(true); if (!V.querySelector('.hoja')) himno(n, lis); callaAudio(); return proyecta(n, lis) }
  cierraPr(); callaAudio(); enciende(a === 'himno'); yendo = ordenando = false;
  origen = ['himno', 'agregar', 'acerca'].includes(a) ? history.state?.origen || '#/' : location.hash || '#/';
  const tema = a === 'tema' && TEMAS.lista.includes(b) ? b : null;
  colores(a === 'himno' && valido(n) ? TEMAS.de(n) : tema);
  const u = listas.find(x => x.id === b);
  if (a === 'himno' && valido(n)) himno(n, lis);
  else if (tema) verTema(tema);
  else if (a === 'lista' && u) verLista(u);
  else if (a === 'agregar' && u) agregar(u);
  else if (a === 'todos') todos();
  else if (a === 'favoritos') favoritos();
  else if (['listas', 'lista', 'agregar'].includes(a)) misListas();
  else if (['temas', 'tema'].includes(a)) temas();
  else if (a === 'compartida') compartida(p);
  else if (a === 'acerca') acerca();
  else inicio();
  const inicial = antes === null; antes = c;
  scrollTo(0, ['', 'todos', 'favoritos', 'listas', 'temas', 'tema', 'lista'].includes(a) ? alto[c] || 0 : 0);
  if (!inicial) V.focus({ preventScroll: true });
}

aplica();
fetch('himnos.json').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => {
  H = d; prepara();
  listas = listas.filter(l => l && l.id && Array.isArray(l.n)).map(l => ({ ...l, t: String(l.t), n: l.n.filter(valido) }));
  ruta(); addEventListener('hashchange', ruta);
}).catch(() => { V.innerHTML = '<p class="cargando">No se pudo abrir el himnario. Revisa tu conexión y vuelve a cargar la página.</p>' });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
