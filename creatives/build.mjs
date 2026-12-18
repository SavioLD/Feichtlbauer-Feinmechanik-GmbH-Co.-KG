/* =====================================================================
   CREATIVE-GENERATOR · Feichtlbauer Feinmechanik im FACHKRÄFTE-KOMPASS-Stil
   ---------------------------------------------------------------------
   Design = Fachkräfte Kompass (wie in den Kompass-Creatives der übrigen
   Projekte, Werte von der-fachkraefte-kompass.com):
     - Nachtblau #0F1B2D, Blau #2B59C3, Hellblau #7FA2F0
     - Plus Jakarta Sans, Headline 800
     - Bahn-Kreise mit Punkt, Foto mit versetzter Hellblau-Kontur,
       schwebende Karten, Eyebrow-Pill, Haken-Fakten
   Inhalt = Feichtlbauer:
     - Original-Logo von feichtlbauer.de (bilder/feichtlbauer-logo.png),
       unverändert auf weißer Plakette (das Original steht auf Weiß)
     - ausschließlich Fotos von feichtlbauer.de (bilder/website/)
     - Benefits im Vordergrund: 30 Tage Urlaub, Gleitzeit statt
       Wechselschicht, Urlaubs- & Weihnachtsgeld, Familienbetrieb …

     node creatives/build.mjs           alles rendern
     node creatives/build.mjs --check   + Safe-Zone-Vorschau in creatives/.check/
   ===================================================================== */

import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { readFileSync, existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE  = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(HERE, '..');
const TMP   = join(HERE, '.render.html');
const CHECK = process.argv.includes('--check');
const CHECK_DIR = join(HERE, '.check');

/* ---------- Fachkräfte-Kompass-Farben ---------- */
const FK = {
  nacht:       '#0F1B2D',
  blau:        '#2B59C3',
  hellblau:    '#7FA2F0',
  hellblauTxt: '#A9C0F6',
  blauHell:    '#C9D8FA',
  text2:       '#4A5568',
  gruen:       '#5BD69A',
  weiss:       '#FFFFFF'
};

const FONT = `@font-face{font-family:'Plus Jakarta Sans';font-weight:400 800;font-display:block;src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', 'plus-jakarta-sans-var.woff2')).toString('base64')}) format('woff2')}`;

/* Original-Logo: 484 × 91 px, steht auf Weiß -> immer auf weißer Plakette,
   nie eingefärbt, Seitenverhältnis bleibt (nur height wird gesetzt). */
const LOGO_REL = 'bilder/feichtlbauer-logo.png';
const LOGO_RATIO = 484 / 91;

function bild(rel){
  if (!existsSync(join(ROOT, rel))) throw new Error(`Bild fehlt: ${rel}`);
  return '../' + rel.split('/').map(encodeURIComponent).join('/');
}

/* ---------- Icons (Linien-Icons wie auf der Kompass-Website) ---------- */
const ICON = {
  geschenk: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  sonne:    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  uhr:      '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  haus:     '<path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M10 21v-6h4v6"/>',
  berg:     '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  team:     '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  fenster:  '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  haken:    '<path d="M20 6 9 17l-5-5"/>',
  pfeil:    '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
};
const svg = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;
const HAKEN_KREIS = `<svg class="hk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>`;

/* ---------- Motive: je Stelle drei Ansätze ----------
   Bewusst reduziert: kein Logo, keine schwebenden Karten, kein Fließtext.
   Großes Foto · Eyebrow mit Stelle · Benefit-Headline · drei Benefits · CTA.
   benefits – Benefit voran
   stelle   – Berufsbild direkt
   check    – Problem → Lösung                                               */
const STELLEN = {
  'cnc-dreher': [
    { key: 'benefits', theme: 'nacht',
      foto: 'bilder/website/PXL_20231209_125445213-ausschnitt.jpg', pos: '55% 60%',
      head: '30 Tage Urlaub.<br><span class="hl">Gleitzeit statt Wechselschicht.</span>',
      punkte: ['Urlaubs- &amp; Weihnachtsgeld', 'Familienbetrieb seit 1972', 'Helle, moderne Arbeitsplätze'] },
    { key: 'stelle', theme: 'blau',
      foto: 'bilder/website/drehen.jpg', pos: '50% 45%',
      head: 'Selbst programmieren.<br><span class="hl">Und das ohne Wechselschicht.</span>',
      punkte: ['30 Tage Urlaub', 'Gleitzeit', 'Urlaubs- &amp; Weihnachtsgeld'] },
    { key: 'check', theme: 'nacht',
      foto: 'bilder/website/Teil.jpg', pos: '50% 50%',
      head: 'Wechselschicht satt?<br><span class="hl">Hier gibt’s nur eine Schicht.</span>',
      punkte: ['30 Tage Urlaub + Gleitzeit', 'Urlaubs- &amp; Weihnachtsgeld', 'Familienbetrieb seit 1972'] }
  ],
  'logistik-versand': [
    { key: 'benefits', theme: 'nacht',
      foto: 'bilder/website/Header-Karriere-neu-4-1-ausschnitt.jpg', pos: '40% 50%',
      head: 'Feierabend am Chiemsee.<br><span class="hl">Mit Gleitzeit &amp; nur&nbsp;einer&nbsp;Schicht.</span>',
      punkte: ['30 Tage Urlaub', 'Urlaubs- &amp; Weihnachtsgeld', 'Familienbetrieb seit 1972'] },
    { key: 'stelle', theme: 'blau',
      foto: 'bilder/website/Flugzeug-Technik-e1703579354715.jpg', pos: '60% 50%',
      head: 'Logistik, die abhebt.<br><span class="hl">Versand für Luft- &amp; Raumfahrt.</span>',
      punkte: ['Gleitzeit statt Schichtplan', '30 Tage Urlaub', 'Urlaubs- &amp; Weihnachtsgeld'] },
    { key: 'check', theme: 'nacht',
      foto: 'bilder/website/PXL_20231209_125445213-ausschnitt.jpg', pos: '70% 55%',
      head: 'Raus aus dem Logistikzentrum.<br><span class="hl">Rein in den Familienbetrieb.</span>',
      punkte: ['Gleitzeit im Einschichtbetrieb', '30 Tage Urlaub', 'Kurze Wege, familiäres Team'] }
  ]
};
const CTA = 'In 60 Sek. bewerben', NOTIZ = 'Ohne Lebenslauf';

/* Stellen-Kasten: die Stelle steht groß und vollflächig direkt über der
   Headline – das Erste, was man nach dem Foto liest. */
const TITEL = {
  'cnc-dreher':       'CNC-Dreher <span class="mwd2">(m/w/d)</span>',
  'logistik-versand': 'Kaufmännischer Mitarbeiter Logistik &amp; Versand <span class="mwd2">(m/w/d)</span>'
};
const TITEL_LABEL = 'Wir suchen in Grassau';
/* Kurzer Titel = größer gesetzt, damit er genauso viel Gewicht hat wie der lange */
const TITEL_SKALA = { 'cnc-dreher': 1.3, 'logistik-versand': 1 };

/* ---------- Formate ----------
   9:16: oben 250 px / unten 330 px überdecken Stories/Reels – dort nur
   Fläche und Bahn-Kreise, kein Text.
   quer / 1x1: zwei Spalten, Text links, Foto rechts. */
const FORMATE = {
  '9x16': { w:1080, h:1920, padTop:250, padBottom:330, padX:64, headPx:76, eyebrowPx:20, titelPx:46, punktPx:31, ctaPx:32, gap:34, fotoMin:440 },
  '4x5':  { w:1080, h:1350, padTop:64,  padBottom:64,  padX:64, headPx:76, eyebrowPx:20, titelPx:46, punktPx:31, ctaPx:31, gap:32, fotoMin:340 },
  '1x1':  { w:1080, h:1080, quer:true, textBreite:610, spaltenGap:40, padTop:60, padBottom:60, padX:56, headPx:56, eyebrowPx:16, titelPx:33, punktPx:26, ctaPx:26, gap:28 },
  'quer': { w:1920, h:1005, quer:true, textBreite:820, spaltenGap:72, padTop:72, padBottom:72, padX:84, headPx:78, eyebrowPx:20, titelPx:44, punktPx:31, ctaPx:31, gap:34 }
};

/* ---------- gemeinsame Bausteine ---------- */
const BAHNEN = `<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="591" cy="209" r="10"/><circle cx="139" cy="470" r="6" fill="currentColor"/></svg>
<svg class="bahnen2" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g></svg>`;

/* ---------- Template Creative ---------- */
function creativeHtml(m, f, stelle){
  const blau = m.theme === 'blau';
  const T = blau
    ? { bg: FK.blau, hl: FK.nacht, eyebrowTxt: FK.weiss, eyebrowBg: 'rgba(15,27,45,.22)', eyebrowRand: 'rgba(255,255,255,.35)', punkt: FK.weiss,
        bahnen: 'rgba(255,255,255,.18)', bahnPunkt: FK.weiss, ctaBg: FK.weiss, ctaTxt: FK.blau, icon: FK.weiss, txt: FK.weiss, notiz: FK.weiss }
    : { bg: FK.nacht, hl: FK.hellblau, eyebrowTxt: FK.hellblauTxt, eyebrowBg: 'rgba(127,162,240,.12)', eyebrowRand: 'rgba(127,162,240,.3)', punkt: FK.hellblau,
        bahnen: 'rgba(127,162,240,.22)', bahnPunkt: FK.hellblau, ctaBg: FK.hellblau, ctaTxt: FK.nacht, icon: FK.hellblau, txt: FK.weiss, notiz: '#C9D3E3' };
  const FOTO = `<div class="foto"></div>`;
  const TEXT = `<div class="text"><div class="job"><small>${TITEL_LABEL}</small><strong>${TITEL[stelle]}</strong></div><h1>${m.head}</h1>`
    + `<ul class="punkte">${m.punkte.map(x => `<li>${HAKEN_KREIS}<span>${x}</span></li>`).join('')}</ul></div>`;
  const FUSS = `<div class="fuss"><div class="cta">${CTA}${svg('pfeil')}</div><div class="notiz">${HAKEN_KREIS}${NOTIZ}</div></div>`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:'Plus Jakarta Sans',sans-serif;color:${T.txt};background:${T.bg};position:relative;overflow:hidden}
.bahnen{position:absolute;width:${Math.round(f.w*1.3)}px;height:${Math.round(f.w*1.3)}px;right:-${Math.round(f.w*.55)}px;top:${f.padTop - Math.round(f.w*.38)}px;color:${T.bahnen};opacity:.7;z-index:0}
.bahnen .p{fill:${T.bahnPunkt}}
.bahnen2{position:absolute;width:${Math.round(f.w*1.1)}px;height:${Math.round(f.w*1.1)}px;left:-${Math.round(f.w*.72)}px;bottom:-${Math.round(f.w*.62)}px;color:${T.bahnen};z-index:0;opacity:.5}
${f.quer ? `.bahnen{width:${Math.round(f.h*1.9)}px;height:${Math.round(f.h*1.9)}px;right:-${Math.round(f.h*.75)}px;top:-${Math.round(f.h*.62)}px}
.bahnen2{width:${Math.round(f.h*1.2)}px;height:${Math.round(f.h*1.2)}px;left:-${Math.round(f.h*.7)}px;bottom:-${Math.round(f.h*.8)}px}` : ''}
.frame{position:absolute;inset:${f.padTop}px ${f.padX}px ${f.padBottom}px;display:flex;flex-direction:column;z-index:2}
.foto{flex:1 1 auto;min-height:0;border-radius:28px;border:1.5px solid ${blau ? 'rgba(255,255,255,.35)' : 'rgba(127,162,240,.35)'};
  background:url('${bild(m.foto)}') ${m.pos}/cover no-repeat;box-shadow:0 40px 80px -40px rgba(0,0,0,.8)}
.text{margin-top:${f.gap + 6}px;display:flex;flex-direction:column;align-items:flex-start}
/* Stellen-Kasten: vollflächig, höchster Kontrast im Motiv */
.job{display:flex;flex-direction:column;align-items:flex-start;gap:${Math.round(f.titelPx*.16)}px;background:${blau ? FK.weiss : FK.hellblau};color:${FK.nacht};
  padding:${Math.round(f.titelPx*.42)}px ${Math.round(f.titelPx*.6)}px ${Math.round(f.titelPx*.48)}px;border-radius:18px;margin-bottom:${Math.round(f.gap*.85)}px;
  box-shadow:0 22px 46px -22px rgba(0,0,0,.65);max-width:100%}
.job small{display:inline-flex;align-items:center;gap:10px;font-weight:800;font-size:${f.eyebrowPx}px;letter-spacing:.12em;text-transform:uppercase;color:${blau ? FK.blau : FK.nacht};opacity:${blau ? 1 : .78}}
.job small::before{content:"";width:${Math.round(f.eyebrowPx*.5)}px;height:${Math.round(f.eyebrowPx*.5)}px;border-radius:50%;background:${FK.gruen};box-shadow:0 0 0 5px rgba(91,214,154,.28)}
.job strong{font-weight:800;font-size:${Math.round(f.titelPx * (TITEL_SKALA[stelle] || 1))}px;line-height:1.08;letter-spacing:-.025em}
.job .mwd2{font-weight:700;font-size:.72em;letter-spacing:-.01em;white-space:nowrap;opacity:.85}
h1{font-weight:800;font-size:${f.headPx}px;line-height:1.02;letter-spacing:-.035em;color:${FK.weiss}}
h1 .hl{color:${T.hl}}
h1 .mwd{font-size:.5em;letter-spacing:-.01em;font-weight:700;vertical-align:.32em;white-space:nowrap;color:${blau ? FK.blauHell : FK.hellblauTxt}}
.punkte{list-style:none;margin-top:${Math.round(f.gap*.85)}px;display:grid;gap:${Math.round(f.punktPx*.42)}px}
.punkte li{display:flex;align-items:center;gap:${Math.round(f.punktPx*.45)}px;font-weight:700;font-size:${f.punktPx}px;line-height:1.2;letter-spacing:-.01em}
.punkte .hk{width:${f.punktPx+8}px;height:${f.punktPx+8}px;color:${T.icon};flex:none;stroke-width:2.2}
.fuss{margin-top:${f.gap + 8}px;display:flex;flex-wrap:wrap;align-items:center;gap:18px 26px}
.cta{display:inline-flex;align-items:center;gap:16px;background:${T.ctaBg};color:${T.ctaTxt};font-weight:800;font-size:${f.ctaPx}px;letter-spacing:-.01em;
  white-space:nowrap;padding:${Math.round(f.ctaPx*.82)}px ${Math.round(f.ctaPx*1.2)}px;border-radius:18px;box-shadow:0 18px 40px -16px ${blau ? 'rgba(0,0,0,.45)' : 'rgba(127,162,240,.55)'}}
.cta svg{width:${f.ctaPx+2}px;height:${f.ctaPx+2}px;stroke-width:2.6}
.notiz{display:inline-flex;align-items:center;gap:10px;white-space:nowrap;font-weight:600;font-size:${Math.round(f.punktPx*.8)}px;color:${T.notiz}}
.notiz .hk{width:${Math.round(f.punktPx*.8)+6}px;height:${Math.round(f.punktPx*.8)+6}px;color:${T.icon}}
/* Quer & 1:1: zwei Spalten */
.frame.quer{flex-direction:row;gap:${f.spaltenGap || 64}px;align-items:stretch}
.spalte{flex:0 0 ${f.textBreite || 0}px;display:flex;flex-direction:column;justify-content:center;min-width:0}
.quer .text{margin-top:0}
.quer .foto{flex:1 1 auto}
</style></head><body>
${BAHNEN}
${f.quer
  ? `<div class="frame quer"><div class="spalte">${TEXT}${FUSS}</div>${FOTO}</div>`
  : `<div class="frame">${FOTO}${TEXT}${FUSS}</div>`}
</body></html>`;
}

/* ---------- Facebook-Seite: Profilbild + Titelbild (gleicher Auftritt) ---------- */
function profilHtml(){
  const W = 1080;
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${W}px}
body{background:${FK.nacht};position:relative;overflow:hidden;font-family:'Plus Jakarta Sans',sans-serif}
.bahnen{position:absolute;inset:-160px;color:rgba(127,162,240,.24)}
.bahnen .p{fill:${FK.hellblau}}
/* Facebook schneidet rund zu: Kreis-Ø 1080 – alles Wichtige liegt im inneren Kreis (Ø 820). */
.kreis{position:absolute;left:50%;top:50%;width:820px;height:820px;margin:-410px 0 0 -410px;border-radius:50%;background:#fff;
  box-shadow:0 0 0 14px rgba(127,162,240,.35),0 40px 90px -30px rgba(0,0,0,.7);display:grid;place-items:center}
.kreis img{width:640px;height:${Math.round(640/LOGO_RATIO)}px;display:block}
</style></head><body>
<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="400" cy="400" r="300"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="665" cy="226" r="9"/></svg>
<div class="kreis"><img src="${bild(LOGO_REL)}" alt="Feichtlbauer Feinmechanik"></div>
</body></html>`;
}

function titelHtml(){
  const W = 1640, H = 856, SW = 1092, SH = 616;
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px}
body{background:${FK.nacht};position:relative;overflow:hidden;font-family:'Plus Jakarta Sans',sans-serif;color:#fff}
.foto{position:absolute;inset:0;background:url('${bild('bilder/website/PXL_20231209_125445213-ausschnitt.jpg')}') 60% 55%/cover no-repeat}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(15,27,45,.96) 0%,rgba(15,27,45,.9) 45%,rgba(15,27,45,.62) 75%,rgba(15,27,45,.5) 100%)}
.bahnen{position:absolute;width:1300px;height:1300px;right:-520px;top:-420px;color:rgba(127,162,240,.26)}
.bahnen .p{fill:${FK.hellblau}}
/* Sicherheitszone 1092 × 616, mittig – nur hier stehen Logo und Claim */
.safe{position:absolute;left:${(W-SW)/2}px;top:${(H-SH)/2}px;width:${SW}px;height:${SH}px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 20px}
.logo-plate{background:#fff;border-radius:18px;padding:16px 24px;box-shadow:0 24px 50px -20px rgba(0,0,0,.6)}
.logo-plate img{height:66px;width:${Math.round(66*LOGO_RATIO)}px;display:block}
.eyebrow{margin-top:40px;display:inline-flex;align-items:center;gap:12px;font-weight:800;font-size:20px;letter-spacing:.1em;text-transform:uppercase;color:${FK.hellblauTxt};
  background:rgba(127,162,240,.12);border:1.5px solid rgba(127,162,240,.3);padding:9px 20px 9px 16px;border-radius:999px}
.eyebrow::before{content:"";width:10px;height:10px;border-radius:50%;background:${FK.gruen};box-shadow:0 0 0 5px rgba(91,214,154,.2)}
h1{margin-top:22px;font-weight:800;font-size:70px;line-height:1.04;letter-spacing:-.035em}
h1 .hl{color:${FK.hellblau}}
p{margin-top:20px;font-weight:600;font-size:25px;color:#D3DBE8}
</style></head><body>
<div class="foto"></div>
<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="591" cy="209" r="10"/></svg>
<div class="safe">
  <div class="logo-plate"><img src="${bild(LOGO_REL)}" alt="Feichtlbauer Feinmechanik"></div>
  <div class="eyebrow">Grassau · Chiemgau · seit 1972</div>
  <h1>Präzision aus dem Chiemgau.<br><span class="hl">Von einem starken Team.</span></h1>
  <p>Dreh- und Frästeile, Baugruppen &amp; Prototypen – familiengeführt.</p>
</div>
</body></html>`;
}

/* ---------- Rendern ---------- */
const JOBS = [];
for (const [sk, motive] of Object.entries(STELLEN))
  for (const m of motive) for (const [fk, f] of Object.entries(FORMATE))
    JOBS.push({ name: `${sk}-${m.key}-${fk}.png`, w: f.w, h: f.h, html: creativeHtml(m, f, sk), fk, creative: true });
JOBS.push({ name: 'facebook-profilbild.png', w: 1080, h: 1080, html: profilHtml(), fb: 'profil' });
JOBS.push({ name: 'facebook-titelbild.png',  w: 1640, h: 856,  html: titelHtml(),  fb: 'titel' });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
if (CHECK) mkdirSync(CHECK_DIR, { recursive: true });
let fehler = 0;

for (const j of JOBS) {
  if (j.html.includes('undefined')) throw new Error(`"undefined" im Text von ${j.name}`);
  writeFileSync(TMP, j.html);
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.goto('file://' + TMP);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  await page.waitForTimeout(150);

  if (j.creative) {
    const f = FORMATE[j.fk];
    /* Headline-Feinsatz: steht ein Wort allein in einer Zeile, wird die
       Headline in 2-px-Schritten verkleinert (höchstens um 20 %). */
    const headPx = await page.evaluate(({ start, min }) => {
      const h1 = document.querySelector('h1');
      const kurz = () => { const rng = document.createRange(); rng.selectNodeContents(h1); const z = {};
        for (const rc of rng.getClientRects()) { const k = Math.round(rc.top); z[k] = Math.max(z[k] || 0, rc.right); }
        return Object.values(z).some(right => right - h1.getBoundingClientRect().left < 220); };
      let px = start;
      while (kurz() && px - 2 >= min) { px -= 2; h1.style.fontSize = px + 'px'; }
      return px;
    }, { start: f.headPx, min: Math.round(f.headPx * 0.8) });
    const r = await page.evaluate(() => {
      const fr = document.querySelector('.frame').getBoundingClientRect();
      const box = (document.querySelector('.spalte') || document.querySelector('.frame')).getBoundingClientRect();
      const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
      const foto = document.querySelector('.foto').getBoundingClientRect();
      const breit = [...document.querySelectorAll('.text *, .fuss *')].filter(e => !e.closest('svg')).some(e => e.getBoundingClientRect().right > box.right + 1);
      const zeilen = [...document.querySelectorAll('.punkte li')].map(li => Math.round(li.getBoundingClientRect().height));
      /* Headline: kein Wort allein in einer Zeile (letzte Zeile jeder Hälfte mind. 2 Wörter breit) */
      const h1 = document.querySelector('h1'), rng = document.createRange(); rng.selectNodeContents(h1);
      const hZeilen = [...rng.getClientRects()].reduce((a, rc) => { const k = Math.round(rc.top); a[k] = Math.max(a[k] || 0, rc.right) - 0; return a; }, {});
      const kurz = Object.values(hZeilen).some(right => right - h1.getBoundingClientRect().left < 220);
      return { ueberlauf: Math.round(Math.max(fu.bottom - fr.bottom, fr.top - t.top)), breit, zeilen, kurz,
               ctaH: document.querySelector('.cta').getBoundingClientRect().height,
               logos: document.querySelectorAll('img').length,
               font: document.fonts.check('800 20px "Plus Jakarta Sans"'), foto: Math.round(foto.width) + '×' + Math.round(foto.height), fotoH: foto.height };
    });
    const zweizeilig = r.zeilen.some(z => z > f.punktPx * 1.2 + 12);
    const ctaZweizeilig = r.ctaH > f.ctaPx * 1.3 + f.ctaPx * 1.64 + 4;
    if (r.ueberlauf > 0 || r.breit || !r.font || r.logos || zweizeilig || ctaZweizeilig || r.kurz || (!f.quer && r.fotoH < f.fotoMin)) {
      console.error(`✗ ${j.name}: Überlauf ${r.ueberlauf}px · zu breit ${r.breit} · Schrift ${r.font} · Bilder/Logos ${r.logos} · Benefit zweizeilig ${zweizeilig} · CTA zweizeilig ${ctaZweizeilig} · Wort allein in Headline-Zeile ${r.kurz} · Foto ${r.foto}`); fehler++;
    }
    console.log(`✓ ${j.name}  (${j.w}×${j.h})  Foto ${r.foto} px${headPx !== f.headPx ? ` · Headline ${headPx} px` : ''}`);
  } else {
    const ok = await page.evaluate(() => { const i = document.querySelector('img'); return i.complete && i.naturalWidth === 484; });
    if (!ok) { console.error(`✗ ${j.name}: Logo nicht geladen`); fehler++; }
    console.log(`✓ ${j.name}  (${j.w}×${j.h})`);
  }
  await page.screenshot({ path: join(HERE, j.name) });

  if (CHECK) {
    await page.evaluate(fb => {
      const z = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;z-index:99;pointer-events:none;' + css; document.body.appendChild(d); };
      if (fb === 'profil') z('inset:0;border-radius:50%;box-shadow:0 0 0 2000px rgba(255,0,0,.35)');
      else if (fb === 'titel') { z('left:274px;top:120px;width:1092px;height:616px;outline:4px dashed red'); z('right:0;bottom:0;width:420px;height:150px;background:rgba(255,0,0,.3)'); }
      else if (innerHeight === 1920) { z('left:0;right:0;top:0;height:250px;background:rgba(255,0,0,.28)'); z('left:0;right:0;bottom:0;height:330px;background:rgba(255,0,0,.28)'); }
    }, j.fb);
    await page.screenshot({ path: join(CHECK_DIR, j.name) });
  }
}
await browser.close();
rmSync(TMP, { force: true });
if (fehler) { console.error(`\n${fehler} Datei(en) mit Layout-Fehler.`); process.exit(1); }
console.log(`\nFertig: ${JOBS.length} Dateien in creatives/`);
