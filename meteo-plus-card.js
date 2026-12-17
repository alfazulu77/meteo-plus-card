/*! Meteo+ card per Home Assistant / for Home Assistant — https://github.com/alfazulu77/meteo-plus-card
 *  Dati / Data: Open-Meteo.com (CC BY 4.0), nessuna chiave / no API key. */
(() => {
'use strict';
const WMO = {
  0: ['Sereno', '☀️', '🌙'], 1: ['Poco nuvoloso', '🌤️', '🌙'], 2: ['Parzialmente nuvoloso', '⛅', '☁️'], 3: ['Coperto', '☁️', '☁️'],
  45: ['Nebbia', '🌫️', '🌫️'], 48: ['Nebbia con brina', '🌫️', '🌫️'],
  51: ['Pioviggine leggera', '🌦️', '🌧️'], 53: ['Pioviggine', '🌦️', '🌧️'], 55: ['Pioviggine intensa', '🌧️', '🌧️'],
  56: ['Pioviggine gelata', '🌧️', '🌧️'], 57: ['Pioviggine gelata intensa', '🌧️', '🌧️'],
  61: ['Pioggia debole', '🌦️', '🌧️'], 63: ['Pioggia', '🌧️', '🌧️'], 65: ['Pioggia forte', '🌧️', '🌧️'],
  66: ['Pioggia gelata', '🌧️', '🌧️'], 67: ['Pioggia gelata forte', '🌧️', '🌧️'],
  71: ['Neve debole', '🌨️', '🌨️'], 73: ['Neve', '🌨️', '🌨️'], 75: ['Neve forte', '❄️', '❄️'], 77: ['Granelli di neve', '🌨️', '🌨️'],
  80: ['Rovesci deboli', '🌦️', '🌧️'], 81: ['Rovesci', '🌧️', '🌧️'], 82: ['Rovesci violenti', '⛈️', '⛈️'],
  85: ['Rovesci di neve', '🌨️', '🌨️'], 86: ['Forti rovesci di neve', '❄️', '❄️'],
  95: ['Temporale', '⛈️', '⛈️'], 96: ['Temporale con grandine', '⛈️', '⛈️'], 99: ['Temporale con forte grandine', '⛈️', '⛈️']
};
const wDesc = c => (WMO[c] || ['—'])[0];
const wIcon = (c, day = true) => (WMO[c] || ['', '❔', '❔'])[day ? 1 : 2];
function wGroup(c) {
  if (c <= 1) return 'clear';
  if (c <= 3) return 'cloud';
  if (c <= 48) return 'fog';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c >= 95) return 'storm';
  return 'rain';
}
const BG = {
  clear: [['#2b7de9', '#5aa9f5', '#9fd0ff'], ['#0a1430', '#1a2a58', '#2d3e72']],
  cloud: [['#56718c', '#8199b0', '#a9bccd'], ['#1a222e', '#2b3646', '#3b4757']],
  fog:   [['#738089', '#949fa7', '#b4bcc2'], ['#22282e', '#353d45', '#48525b']],
  rain:  [['#34495f', '#4f6680', '#6f86a0'], ['#10171f', '#1e2a3a', '#2d3b50']],
  snow:  [['#5e7fa6', '#86a5c8', '#aac3de'], ['#1b2638', '#2c3b55', '#40506b']],
  storm: [['#2a2140', '#3e365e', '#575276'], ['#130f1f', '#231d36', '#352e4d']]
};

function makeFX(cv, host) {
  const ctx = cv.getContext('2d');
  let visible = true;
  let W = 0, H = 0, run = false, raf = 0, last = 0, key = '', c = null;
  let drops = [], flakes = [], hail = [], clouds = [], stars = [], fogs = [];
  let flash = 0, nextFlash = 0, bolt = null, shoot = null, nextShoot = 0;
  const R = (a, b) => a + Math.random() * (b - a);

  function sprite(rgb, a) {
    const k = document.createElement('canvas'); k.width = 360; k.height = 180;
    const x = k.getContext('2d');
    [[90, 112, 72], [160, 82, 86], [240, 100, 76], [200, 128, 70], [130, 132, 62], [284, 128, 56]].forEach(([cx, cy, r]) => {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    });
    return k;
  }
  const SPR = { light: sprite('255,255,255', .5), dark: sprite('70,80,95', .6), fog: sprite('235,240,245', .35) };

  function conf(code, day) {
    const o = { rain: 0, drizzle: false, snow: 0, hail: 0, clouds: 0, spr: 'light', fog: false, sun: false, stars: false, storm: false };
    const g = wGroup(code);
    if (code <= 2) { o.sun = day; o.stars = !day; o.clouds = code === 0 ? 0 : code === 1 ? 2 : 4; }
    else if (code === 3) { o.clouds = 7; o.spr = day ? 'light' : 'dark'; }
    else if (g === 'fog') { o.fog = true; o.clouds = 2; }
    else if (g === 'rain') {
      o.clouds = 6; o.spr = 'dark'; o.drizzle = code < 60;
      o.rain = { 51: .3, 53: .4, 55: .55, 56: .4, 57: .55, 61: .45, 63: .7, 65: 1, 66: .5, 67: .9, 80: .5, 81: .75, 82: 1.15 }[code] || .6;
    }
    else if (g === 'snow') { o.clouds = 5; o.snow = { 71: .45, 73: .7, 75: 1, 77: .4, 85: .6, 86: 1 }[code] || .6; }
    else if (g === 'storm') { o.clouds = 7; o.spr = 'dark'; o.rain = 1; o.storm = true; o.hail = code > 95 ? .5 : 0; }
    return o;
  }

  const newDrop = (top) => {
    const v = c.drizzle ? R(380, 520) : R(750, 1150);
    return { x: R(-40, W + 80), y: top ? R(-H, 0) : R(-60, 0), v, len: c.drizzle ? R(6, 11) : R(14, 26), a: R(.25, .6) };
  };
  const newFlake = (top) => ({ x: R(0, W), y: top ? R(-H, H) : R(-30, 0), r: R(1.2, 3.8), v: R(35, 95), ph: R(0, 6.3), amp: R(10, 35) });
  const newHail = (top) => ({ x: R(0, W), y: top ? R(-H, 0) : R(-40, 0), r: R(1.5, 3), v: R(650, 900) });

  function build() {
    const k = Math.max(.6, (W * H) / (420 * 900));
    drops = Array.from({ length: Math.round(c.rain * 220 * k) }, () => newDrop(true));
    flakes = Array.from({ length: Math.round(c.snow * 170 * k) }, () => newFlake(true));
    hail = Array.from({ length: Math.round(c.hail * 60 * k) }, () => newHail(true));
    clouds = Array.from({ length: c.clouds }, (_, i) => {
      const sc = R(.8, 1.7);
      return { x: R(-360 * sc, W), y: R(-40, H * .42), s: sc, v: R(6, 18) * (i % 2 ? 1 : .7) };
    });
    stars = c.stars ? Array.from({ length: Math.round(70 * k) }, () => ({ x: R(0, W), y: R(0, H * .6), r: R(.5, 1.6), ph: R(0, 6.3), sp: R(.8, 2.5) })) : [];
    fogs = c.fog ? Array.from({ length: 5 }, (_, i) => ({ x: R(-W, 0), y: H * (.15 + i * .17), v: R(8, 20) * (i % 2 ? 1 : -1) })) : [];
    nextFlash = performance.now() + R(1500, 4000);
    nextShoot = performance.now() + R(4000, 9000);
  }

  function makeBolt() {
    const pts = []; let x = R(W * .15, W * .85), y = 0;
    while (y < H * R(.45, .65)) { pts.push([x, y]); x += R(-35, 35); y += R(20, 45); }
    pts.push([x, y]);
    const br = [], b = pts[Math.floor(pts.length / 2)];
    let bx = b[0], by = b[1];
    for (let i = 0; i < 4; i++) { br.push([bx, by]); bx += R(10, 40) * (Math.random() < .5 ? -1 : 1); by += R(18, 35); }
    return [pts, br];
  }

  function frame(now) {
    if (!run) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(now - last, 50) / 1000; last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    if (c.sun) {
      const sx = W * .82, sy = H * .07, pr = 1 + Math.sin(t * .8) * .06;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 230 * pr);
      g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(.35, 'rgba(255,220,140,.18)'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .6);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * .05);
      ctx.fillStyle = 'rgba(255,245,210,.07)';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(-18, 420); ctx.lineTo(18, 420); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    if (stars.length) {
      for (const s of stars) {
        ctx.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * s.sp + s.ph));
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!shoot && now > nextShoot) shoot = { x: R(W * .2, W), y: R(0, H * .3), l: 0 };
      if (shoot) {
        shoot.l += dt * 2.2;
        const p = Math.min(shoot.l, 1), x = shoot.x - p * 260, y = shoot.y + p * 130;
        const gr = ctx.createLinearGradient(x, y, x + 90, y - 45);
        gr.addColorStop(0, `rgba(255,255,255,${1 - p})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = gr; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y - 45); ctx.stroke();
        if (shoot.l >= 1) { shoot = null; nextShoot = now + R(6000, 14000); }
      }
    }

    for (const cl of clouds) {
      cl.x += cl.v * dt;
      if (cl.x > W) cl.x = -360 * cl.s;
      ctx.drawImage(SPR[c.spr], cl.x, cl.y, 360 * cl.s, 180 * cl.s);
    }

    for (const f of fogs) {
      f.x += f.v * dt;
      if (f.x > W * .2) f.v = -Math.abs(f.v); if (f.x < -W * 1.1) f.v = Math.abs(f.v);
      ctx.drawImage(SPR.fog, f.x, f.y - 90, W * 2, 260);
    }

    if (drops.length) {
      ctx.strokeStyle = 'rgba(205,225,255,.55)'; ctx.lineWidth = c.drizzle ? 1 : 1.3; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.v * dt; d.x -= d.v * .14 * dt;
        if (d.y > H + 20) drops[i] = newDrop(false);
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * .14, d.y - d.len);
      }
      ctx.stroke();
    }

    if (flakes.length) {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.v * dt; f.x += Math.sin(t * .9 + f.ph) * f.amp * dt;
        if (f.y > H + 10) flakes[i] = newFlake(false);
        ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 7);
      }
      ctx.fill();
    }

    if (hail.length) {
      ctx.fillStyle = 'rgba(235,245,255,.9)'; ctx.beginPath();
      for (let i = 0; i < hail.length; i++) {
        const h = hail[i]; h.y += h.v * dt; h.x -= h.v * .1 * dt;
        if (h.y > H + 10) hail[i] = newHail(false);
        ctx.moveTo(h.x + h.r, h.y); ctx.arc(h.x, h.y, h.r, 0, 7);
      }
      ctx.fill();
    }

    if (c.storm) {
      if (now > nextFlash) {
        flash = 1; bolt = Math.random() < .7 ? makeBolt() : null;
        nextFlash = now + (Math.random() < .3 ? R(150, 300) : R(3500, 9000));
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(230,235,255,${flash * .32})`; ctx.fillRect(0, 0, W, H);
        if (bolt) {
          ctx.strokeStyle = `rgba(255,255,255,${flash})`; ctx.lineWidth = 2.5; ctx.shadowColor = '#bcd0ff'; ctx.shadowBlur = 18;
          for (const path of bolt) { ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.lineWidth = 1.4; }
          ctx.shadowBlur = 0;
        }
        flash -= dt * 2.6;
      }
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(host.clientWidth, 1); H = Math.max(host.clientHeight, 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (c) build();
  }
  function start() { if (run || !c || document.hidden || !visible) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { run = false; cancelAnimationFrame(raf); }

  const onVis = () => document.hidden ? stop() : start();
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize()); ro.observe(host);
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; visible ? start() : stop(); }); io.observe(host);
  resize();

  return {
    set(code, day) {
      const k = code + '_' + day;
      if (k !== key) { key = k; c = conf(code, day); build(); }
      cv.style.display = ''; start();
    },
    off() { stop(); key = ''; c = null; ctx.clearRect(0, 0, W, H); cv.style.display = 'none'; },
    pause() { stop(); },
    resume() { start(); },
    destroy() { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); }
  };
}
/* ================================================================
 *  Meteo+ card — riquadro meteo per le plance di Home Assistant
 * ================================================================ */
const CARD_VERSION = '1.1.0';

/* ---------- Lingua / Language ---------- */
let LANG = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
function setLang(l) { LANG = String(l || '').toLowerCase().startsWith('it') ? 'it' : 'en'; }
function curLang() {
  try { const h = document.querySelector('home-assistant'); if (h && h.hass && h.hass.language) setLang(h.hass.language); } catch (e) {}
  return LANG;
}
const STR = {
  it: {
    auto: 'Automatico', rec: ' (consigliato)', loading: 'Caricamento del meteo…', fail: 'Impossibile scaricare il meteo',
    next24: 'Prossime 24 ore', now: 'Ora', nextDays: n => `Prossimi ${n} giorni`, today: 'Oggi',
    rain: 'Pioggia', wind: 'Vento', uvmax: 'UV max', sunrise: 'Alba', sunset: 'Tramonto',
    feels: 'Percepita', hum: 'Umidità', from: 'Da', gusts: 'raffiche', uv: 'UV', rainToday: 'Pioggia oggi', chance: 'Probabilità',
    press: 'Pressione', vis: 'Visibilità', sun: 'Sole', air: 'Aria', updated: 'Aggiornato alle', offline: 'Offline', kn: 'nodi',
    dirs: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
    uvT: ['Basso', 'Moderato', 'Alto', 'Molto alto', 'Estremo'],
    aqiT: ['Buona', 'Discreta', 'Moderata', 'Scadente', 'Molto scadente', 'Pessima'],
    locale: 'it-IT', italy: 'Italia', swiss: 'MeteoSvizzera', japan: 'JMA Giappone',
    desc: 'Meteo attuale, prossime ore e giorni, con sfondo e animazioni che seguono il tempo (Open-Meteo, senza chiave).',
    labels: {
      name: 'Nome della località (facoltativo)', model: 'Fornitore meteo',
      latitude: 'Latitudine (vuoto = casa)', longitude: 'Longitudine (vuoto = casa)',
      temperature_unit: 'Temperatura', wind_unit: 'Vento',
      animations: 'Animazioni meteo', dynamic_background: 'Sfondo dinamico',
      show_hourly: 'Prossime 24 ore', show_daily: 'Prossimi giorni', show_details: 'Dettagli',
      show_air_quality: 'Qualità dell’aria', days: 'Numero di giorni', refresh_minutes: 'Aggiorna ogni'
    }
  },
  en: {
    auto: 'Auto', rec: ' (recommended)', loading: 'Loading weather…', fail: 'Could not download the weather',
    next24: 'Next 24 hours', now: 'Now', nextDays: n => `Next ${n} days`, today: 'Today',
    rain: 'Rain', wind: 'Wind', uvmax: 'UV max', sunrise: 'Sunrise', sunset: 'Sunset',
    feels: 'Feels like', hum: 'Humidity', from: 'From', gusts: 'gusts', uv: 'UV', rainToday: 'Rain today', chance: 'Chance',
    press: 'Pressure', vis: 'Visibility', sun: 'Sun', air: 'Air', updated: 'Updated at', offline: 'Offline', kn: 'kn',
    dirs: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    uvT: ['Low', 'Moderate', 'High', 'Very high', 'Extreme'],
    aqiT: ['Good', 'Fair', 'Moderate', 'Poor', 'Very poor', 'Extremely poor'],
    locale: 'en-GB', italy: 'Italy', swiss: 'MeteoSwiss', japan: 'JMA Japan',
    desc: 'Current weather, next hours and days, with a background and animations that follow the weather (Open-Meteo, no key).',
    labels: {
      name: 'Location name (optional)', model: 'Weather provider',
      latitude: 'Latitude (empty = home)', longitude: 'Longitude (empty = home)',
      temperature_unit: 'Temperature', wind_unit: 'Wind',
      animations: 'Weather animations', dynamic_background: 'Dynamic background',
      show_hourly: 'Next 24 hours', show_daily: 'Coming days', show_details: 'Details',
      show_air_quality: 'Air quality', days: 'Number of days', refresh_minutes: 'Refresh every'
    }
  }
};
const L = () => STR[LANG];
const WMO_EN = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Rime fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle', 56: 'Freezing drizzle', 57: 'Dense freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Heavy freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Violent showers', 85: 'Snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail'
};
const tDesc = c => LANG === 'it' ? wDesc(c) : (WMO_EN[c] || '—');

const MODELS_F = () => [
  ['best_match', L().auto + L().rec],
  ['italia_meteo_arpae_icon_2i', `ItaliaMeteo ARPAE (${L().italy}, 2 km)`],
  ['ecmwf_ifs025', 'ECMWF'],
  ['icon_seamless', 'DWD ICON'],
  ['meteoswiss_icon_seamless', L().swiss],
  ['meteofrance_seamless', 'Météo-France'],
  ['ukmo_seamless', 'UK Met Office'],
  ['metno_seamless', 'MET Norway'],
  ['gfs_seamless', 'NOAA GFS'],
  ['gem_seamless', 'GEM Canada'],
  ['jma_seamless', L().japan]
];
const modelName = id => { const M = MODELS_F(); return ((M.find(m => m[0] === id) || M[0])[1]).replace(L().rec, ''); };
const ok = x => x !== null && x !== undefined && !Number.isNaN(x);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dirTxt = d => L().dirs[Math.round(d / 45) % 8];
const uvTxt = u => L().uvT[u < 3 ? 0 : u < 6 ? 1 : u < 8 ? 2 : u < 11 ? 3 : 4];
const aqiTxt = a => L().aqiT[a <= 20 ? 0 : a <= 40 ? 1 : a <= 60 ? 2 : a <= 80 ? 3 : a <= 100 ? 4 : 5];
const hm = s => s ? s.slice(11, 16) : '--:--';
const pDate = s => { const [d, t = '00:00'] = s.split('T'); const [y, m, g] = d.split('-').map(Number); const [hh, mm] = t.split(':').map(Number); return new Date(y, m - 1, g, hh, mm); };
const dec = (n, d = 1) => LANG === 'it' ? n.toFixed(d).replace('.', ',') : n.toFixed(d);

function normalize(w, model) {
  if (!w || !model || model === 'best_match') return w;
  const suf = '_' + model;
  for (const sec of ['current', 'hourly', 'daily']) {
    const o = w[sec]; if (!o) continue;
    for (const k of Object.keys(o)) if (k.endsWith(suf)) { const b = k.slice(0, -suf.length); if (!(b in o)) o[b] = o[k]; }
  }
  return w;
}

async function fetchJ(url, ms = 12000) {
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); }
  finally { clearTimeout(tm); }
}

const CSS = `
:host{display:block}
ha-card{display:block;position:relative;overflow:hidden;color:#fff;border:none;border-radius:var(--ha-card-border-radius,16px);background:#2b7de9;transition:background .8s;isolation:isolate;height:100%;box-sizing:border-box}
#bg{position:absolute;inset:0;z-index:-2;transition:background .8s}
canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.wrap{padding:16px 14px 10px}
.hero{display:flex;align-items:center;gap:12px;padding:2px 4px 14px;text-shadow:0 1px 6px rgba(0,0,0,.18)}
.hero .l{flex:1;min-width:0}
.place{font-size:20px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cond{font-size:15px;font-weight:500;margin-top:2px}
.hl{font-size:13px;opacity:.78;margin-top:2px}
.temp{font-size:58px;font-weight:200;line-height:1}
.ico{font-size:44px;line-height:1}
.box{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:11px 13px;margin-bottom:10px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.ct{font-size:11px;text-transform:uppercase;letter-spacing:.07em;opacity:.75;margin-bottom:8px;font-weight:600}
.hs{display:flex;overflow-x:auto;gap:2px;scrollbar-width:none;margin:0 -4px}
.hs::-webkit-scrollbar{display:none}
.h{min-width:50px;text-align:center;display:flex;flex-direction:column;gap:4px;font-size:13px}
.h .e{font-size:21px;line-height:1.2}
.h .p{font-size:10px;color:#9fd6ff;min-height:12px;font-weight:600}
.h b{font-weight:600}
.row{display:grid;grid-template-columns:58px 34px 34px 1fr 34px;align-items:center;gap:7px;padding:6px 0;border-top:1px solid rgba(255,255,255,.12);font-size:14px;cursor:pointer}
.row:first-of-type{border-top:0}
.row .dn{font-weight:600;text-transform:capitalize}
.row .de{font-size:19px;text-align:center;line-height:1}
.row .de i{display:block;font-style:normal;font-size:9px;color:#9fd6ff;font-weight:600}
.row .mn{opacity:.75;text-align:right}
.row .mx{font-weight:600}
.bar{height:5px;border-radius:3px;background:rgba(0,0,0,.2);position:relative}
.bar span{position:absolute;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#7fd1ff,#ffd56b,#ff8b5a)}
.dd{display:none;grid-template-columns:1fr 1fr;gap:6px 12px;padding:2px 0 9px;font-size:12px;opacity:.85}
.dd b{font-weight:600}
.row.open+.dd{display:grid}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:10px}
.tile{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:10px 12px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.tile .ct{margin-bottom:4px}
.tile .v{font-size:22px}
.tile .v small{font-size:12px;opacity:.75;margin-left:2px}
.tile .s{font-size:11px;opacity:.75;margin-top:3px}
.foot{text-align:center;font-size:10.5px;opacity:.7;padding:2px 0 4px}
.msg{padding:30px 16px;text-align:center;font-size:14px;opacity:.9}
`;

class MeteoPlusCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._data = null;
    this._timer = null;
    this._fx = null;
  }

  static getStubConfig() { return {}; }

  static getConfigForm() {
    curLang();
    const MODELS = MODELS_F();
    return {
      schema: [
        { name: 'name', selector: { text: {} } },
        { name: 'model', selector: { select: { mode: 'dropdown', options: MODELS.map(([value, label]) => ({ value, label })) } } },
        { type: 'grid', name: '', schema: [
          { name: 'latitude', selector: { number: { min: -90, max: 90, step: 0.0001, mode: 'box' } } },
          { name: 'longitude', selector: { number: { min: -180, max: 180, step: 0.0001, mode: 'box' } } }
        ] },
        { type: 'grid', name: '', schema: [
          { name: 'temperature_unit', selector: { select: { options: [{ value: 'c', label: '°C' }, { value: 'f', label: '°F' }] } } },
          { name: 'wind_unit', selector: { select: { options: [{ value: 'kmh', label: 'km/h' }, { value: 'ms', label: 'm/s' }, { value: 'kn', label: L().kn }] } } }
        ] },
        { type: 'grid', name: '', schema: [
          { name: 'animations', selector: { boolean: {} } },
          { name: 'dynamic_background', selector: { boolean: {} } },
          { name: 'show_hourly', selector: { boolean: {} } },
          { name: 'show_daily', selector: { boolean: {} } },
          { name: 'show_details', selector: { boolean: {} } },
          { name: 'show_air_quality', selector: { boolean: {} } }
        ] },
        { name: 'days', selector: { number: { min: 1, max: 7, mode: 'slider' } } },
        { name: 'refresh_minutes', selector: { number: { min: 5, max: 120, step: 5, mode: 'box', unit_of_measurement: 'min' } } }
      ],
      computeLabel: s => L().labels[s.name]
    };
  }

  setConfig(config) {
    this._config = Object.assign({
      model: 'best_match', wind_unit: 'kmh', animations: true, dynamic_background: true,
      show_hourly: true, show_daily: true, show_details: true, show_air_quality: true,
      days: 7, refresh_minutes: 15
    }, config || {});
    this._key = null;
    if (this._hass) this._load(true);
  }

  set hass(h) {
    const first = !this._hass;
    const lang = h && (h.locale && h.locale.language || h.language);
    const changed = lang && lang !== this._lang;
    this._hass = h;
    if (changed) { this._lang = lang; setLang(lang); if (!first && this._data) this._render(); }
    if (first) this._load(false);
  }

  connectedCallback() {
    if (this._hass && !this._timer) this._schedule();
    if (this._fx) this._fx.resume();
  }

  disconnectedCallback() {
    clearInterval(this._timer); this._timer = null;
    if (this._fx) this._fx.pause();
  }

  getCardSize() {
    const c = this._config || {};
    return 3 + (c.show_hourly ? 2 : 0) + (c.show_daily ? Math.ceil((c.days || 7) / 2) + 1 : 0) + (c.show_details ? 3 : 0);
  }

  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }

  /* ---------- dati ---------- */
  _loc() {
    const c = this._config, h = this._hass;
    const lat = ok(c.latitude) && c.latitude !== '' ? +c.latitude : h.config.latitude;
    const lon = ok(c.longitude) && c.longitude !== '' ? +c.longitude : h.config.longitude;
    const name = c.name || (ok(c.latitude) ? '' : h.config.location_name) || 'Meteo';
    return { lat: +(+lat).toFixed(4), lon: +(+lon).toFixed(4), name };
  }
  _unitT() {
    if (this._config.temperature_unit) return this._config.temperature_unit;
    const u = this._hass && this._hass.config.unit_system && this._hass.config.unit_system.temperature;
    return u === '°F' ? 'f' : 'c';
  }
  _schedule() {
    clearInterval(this._timer);
    this._timer = setInterval(() => this._load(true), Math.max(5, +this._config.refresh_minutes || 15) * 60000);
  }

  async _load(force) {
    if (!this._hass || !this._config) return;
    const loc = this._loc(), model = this._config.model || 'best_match';
    const key = `meteoplus_card_${loc.lat}_${loc.lon}_${model}`;
    if (!this._timer && this.isConnected) this._schedule();
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
    if (cached && (!this._data || this._key !== key)) { this._key = key; this._data = cached; this._render(); }
    const maxAge = Math.max(5, +this._config.refresh_minutes || 15) * 60000 - 30000;
    if (cached && !force && Date.now() - cached.t < maxAge) return;
    if (!force && cached && this._key === key && Date.now() - cached.t < maxAge) return;

    const base = 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility,dew_point_2m' +
      '&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,precipitation_sum,uv_index_max,wind_speed_10m_max,wind_direction_10m_dominant' +
      '&timezone=auto&forecast_days=8';
    const aqP = this._config.show_air_quality
      ? fetchJ('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + loc.lat + '&longitude=' + loc.lon + '&current=european_aqi&timezone=auto').catch(() => null)
      : Promise.resolve(null);
    try {
      let w, fb = false;
      try {
        w = normalize(await fetchJ(base + (model !== 'best_match' ? '&models=' + model : '')), model);
        if (!w.current || !ok(w.current.temperature_2m)) throw new Error('incompleto');
      } catch (e) {
        if (model === 'best_match') throw e;
        w = await fetchJ(base); fb = true;
      }
      const o = { t: Date.now(), w, a: await aqP, fb };
      try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {}
      this._key = key; this._data = o; this._err = null;
    } catch (e) {
      this._err = this._data ? 'offline' : 'fail';
    }
    this._render();
  }

  /* ---------- unità ---------- */
  _T(c) { return ok(c) ? Math.round(this._unitT() === 'f' ? c * 9 / 5 + 32 : c) + '°' : '--°'; }
  _W(k) {
    if (!ok(k)) return ['—', ''];
    const u = this._config.wind_unit;
    if (u === 'ms') return [dec(k / 3.6), 'm/s'];
    if (u === 'kn') return [Math.round(k / 1.852), L().kn];
    return [Math.round(k), 'km/h'];
  }

  /* ---------- disegno ---------- */
  _shell() {
    if (this._root) return;
    this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div id="bg"></div><canvas></canvas><div class="wrap" id="wrap"></div></ha-card>`;
    this._root = this.shadowRoot.querySelector('ha-card');
    this._wrap = this.shadowRoot.getElementById('wrap');
    this._bg = this.shadowRoot.getElementById('bg');
    this._fx = makeFX(this.shadowRoot.querySelector('canvas'), this._root);
    this._wrap.addEventListener('click', e => {
      const r = e.target.closest('.row'); if (r) r.classList.toggle('open');
    });
  }

  _render() {
    this._shell();
    const cfg = this._config, S = L();
    if (!this._data) {
      this._bg.style.background = 'linear-gradient(180deg,#2b7de9,#8cc6ff)';
      this._wrap.innerHTML = `<div class="msg">${this._err ? '⚠️ ' + S.fail : S.loading}</div>`;
      return;
    }
    const o = this._data, w = o.w, c = w.current, d = w.daily, h = w.hourly;
    const day = c.is_day === 1, code = c.weather_code;
    const g = cfg.dynamic_background ? BG[wGroup(code)][day ? 0 : 1] : ['#12161c', '#1a2029', '#222a35'];
    this._bg.style.background = `linear-gradient(180deg,${g[0]} 0%,${g[1]} 55%,${g[2]} 100%)`;
    if (cfg.animations) this._fx.set(code, day); else this._fx.off();

    const T = x => this._T(x);
    let html = `<div class="hero"><div class="l"><div class="place">${esc(this._loc().name)}</div>
      <div class="cond">${tDesc(code)}</div>
      <div class="hl">Max ${T(d.temperature_2m_max[0])} · Min ${T(d.temperature_2m_min[0])}</div></div>
      <div class="ico">${wIcon(code, day)}</div><div class="temp">${T(c.temperature_2m)}</div></div>`;

    if (cfg.show_hourly) {
      let idx = h.time.indexOf(c.time.slice(0, 13) + ':00'); if (idx < 0) idx = 0;
      const hp = h.precipitation_probability || [];
      let hh = '';
      for (let i = idx; i < Math.min(idx + 25, h.time.length); i++) {
        if (i !== idx && !ok(h.temperature_2m[i])) continue;
        const p = hp[i];
        hh += `<div class="h"><span>${i === idx ? S.now : h.time[i].slice(11, 13)}</span><span class="e">${wIcon(h.weather_code[i], h.is_day[i] === 1)}</span>
          <span class="p">${p >= 20 ? p + '%' : ''}</span><b>${T(i === idx ? c.temperature_2m : h.temperature_2m[i])}</b></div>`;
      }
      html += `<div class="box"><div class="ct">🕒 ${S.next24}</div><div class="hs">${hh}</div></div>`;
    }

    const dP = d.precipitation_probability_max || [], dS = d.precipitation_sum || [], dW = d.wind_speed_10m_max || [], dWd = d.wind_direction_10m_dominant || [], dU = d.uv_index_max || [];
    if (cfg.show_daily) {
      const days = [];
      for (let i = 0; i < d.time.length && days.length < (+cfg.days || 7); i++) if (ok(d.temperature_2m_max[i]) && ok(d.temperature_2m_min[i])) days.push(i);
      const lo = Math.min(...days.map(i => d.temperature_2m_min[i])), hi = Math.max(...days.map(i => d.temperature_2m_max[i]));
      const span = Math.max(hi - lo, 1);
      let dd = '';
      for (const i of days) {
        const mn = d.temperature_2m_min[i], mx = d.temperature_2m_max[i], p = dP[i];
        const name = i === 0 ? S.today : pDate(d.time[i]).toLocaleDateString(S.locale, { weekday: 'short' }).replace('.', '');
        const [ws, wu] = this._W(dW[i]);
        dd += `<div class="row"><span class="dn">${name}</span><span class="de">${wIcon(d.weather_code[i])}${p >= 20 ? `<i>${p}%</i>` : ''}</span>
          <span class="mn">${T(mn)}</span><span class="bar"><span style="left:${(mn - lo) / span * 100}%;width:${Math.max((mx - mn) / span * 100, 4)}%"></span></span>
          <span class="mx">${T(mx)}</span></div>
          <div class="dd"><div>${tDesc(d.weather_code[i])}</div><div>${S.rain} <b>${dec(dS[i] || 0)} mm</b>${ok(p) ? ` (${p}%)` : ''}</div>
          <div>${S.wind} <b>${ws} ${wu}</b> ${ok(dWd[i]) ? dirTxt(dWd[i]) : ''}</div><div>${S.uvmax} <b>${ok(dU[i]) ? Math.round(dU[i]) : '—'}</b></div>
          <div>${S.sunrise} <b>${hm(d.sunrise[i])}</b></div><div>${S.sunset} <b>${hm(d.sunset[i])}</b></div></div>`;
      }
      html += `<div class="box"><div class="ct">📅 ${S.nextDays(days.length)}</div>${dd}</div>`;
    }

    if (cfg.show_details) {
      const tile = (t, v, s) => `<div class="tile"><div class="ct">${t}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
      const [wv, wu] = this._W(c.wind_speed_10m), [gv] = this._W(c.wind_gusts_10m);
      const uv = ok(c.uv_index) ? c.uv_index : ok(dU[0]) ? dU[0] : null;
      const vis = ok(c.visibility) ? c.visibility : null;
      const aqi = o.a && o.a.current ? o.a.current.european_aqi : null;
      let t = '';
      t += tile('🌡️ ' + S.feels, T(ok(c.apparent_temperature) ? c.apparent_temperature : c.temperature_2m), S.hum + ' ' + (ok(c.relative_humidity_2m) ? Math.round(c.relative_humidity_2m) + '%' : '—'));
      t += tile('💨 ' + S.wind, ok(c.wind_speed_10m) ? `${wv}<small>${wu}</small>` : '—', ok(c.wind_speed_10m) ? `${S.from} ${dirTxt(c.wind_direction_10m || 0)}${ok(c.wind_gusts_10m) ? ` · ${S.gusts} ${gv}` : ''}` : '');
      t += tile('☀️ ' + S.uv, uv === null ? '—' : Math.round(uv), uv === null ? '' : uvTxt(uv));
      t += tile('🌧️ ' + S.rainToday, dec(dS[0] || 0) + '<small>mm</small>', ok(dP[0]) ? `${S.chance} ${dP[0]}%` : '');
      t += tile('🧭 ' + S.press, ok(c.pressure_msl) ? Math.round(c.pressure_msl) + '<small>hPa</small>' : '—', ok(c.visibility) ? `${S.vis} ${vis >= 10000 ? Math.round(vis / 1000) : dec(vis / 1000)} km` : '');
      t += tile('🌅 ' + S.sun, hm(d.sunrise[0]), S.sunset + ' ' + hm(d.sunset[0]));
      if (cfg.show_air_quality && aqi != null) t += tile('🍃 ' + S.air, Math.round(aqi), aqiTxt(aqi));
      html += `<div class="grid">${t}</div>`;
    }

    const upd = new Date(o.t).toLocaleTimeString(S.locale, { hour: '2-digit', minute: '2-digit' });
    html += `<div class="foot">${this._err === 'offline' ? '⚠️ ' + S.offline + ' · ' : ''}${S.updated} ${upd} · ${o.fb ? S.auto : modelName(cfg.model)} · Open-Meteo</div>`;
    this._wrap.innerHTML = html;
  }
}

if (!customElements.get('meteo-plus-card')) customElements.define('meteo-plus-card', MeteoPlusCard);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === 'meteo-plus-card')) {
  window.customCards.push({
    type: 'meteo-plus-card',
    name: 'Meteo+',
    description: (curLang(), L().desc),
    preview: true,
    documentationURL: 'https://github.com/alfazulu77/meteo-plus-card'
  });
}
console.info(`%c METEO+ CARD %c ${CARD_VERSION} `, 'background:#2b7de9;color:#fff;font-weight:700', 'background:#eee;color:#2b7de9');

})();
