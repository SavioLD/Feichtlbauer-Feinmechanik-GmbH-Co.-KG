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

/* ---------- Benefits (aus dem Briefing, 1:1 wie auf der Karriereseite) ---------- */
const KACHELN = [
  { icon: 'geschenk', titel: 'Urlaubs- &amp; Weihnachtsgeld' },
  { icon: 'haus',     titel: 'Familienbetrieb seit 1972' },
  { icon: 'fenster',  titel: 'Helle, moderne Arbeitsplätze' },
  { icon: 'team',     titel: 'Familiäres Team &amp; Teamevents' }
];
const BENEFIT_LISTE = [
  '30 Tage Urlaub plus Urlaubs- &amp; Weihnachtsgeld',
  'Familienbetrieb seit 1972 – mit langfristiger Perspektive',
  'Kurze Wege, familiäres Team, regelmäßige Teamevents'
];

/* ---------- Motive: je Stelle drei Ansätze ----------
   benefits – Benefit voran (Headline + Benefit-Raster)
   stelle   – Berufsbild direkt, Benefits in Karte und Fakten
   check    – Problem → Lösung, Benefit-Liste, Zielgruppe als Filter      */
const STELLEN = {
  'cnc-dreher': {
    titel: 'CNC-Dreher', kurz: 'CNC-Dreher',
    motive: [
      { key: 'benefits', theme: 'nacht',
        foto: 'bilder/website/PXL_20231209_125445213.jpg', pos: '40% 55%',
        match: ['Wir stellen ein', 'CNC-Dreher (m/w/d) · Grassau'],
        eyebrow: 'CNC-Dreher (m/w/d) · Chiemgau',
        head: '30 Tage Urlaub.<br><span class="hl">Gleitzeit statt Wechselschicht.</span>',
        kacheln: KACHELN,
        cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf' },
      { key: 'stelle', theme: 'blau',
        foto: 'bilder/website/drehen.jpg', pos: '50% 45%',
        match: ['Wir stellen ein', 'CNC-Dreher · Grassau'],
        karte: { icon: 'geschenk', titel: 'Urlaubs- &amp; Weihnachtsgeld', text: 'plus 30 Tage Urlaub' },
        eyebrow: 'Familienbetrieb seit 1972 · Chiemgau',
        head: 'CNC-Dreher <span class="mwd">(m/w/d)</span><br><span class="hl">ohne Wechselschicht.</span>',
        sub: 'Programmieren, rüsten, fertigen – an Dreh- und Dreh-Fräszentren mit Siemens-Steuerung.',
        fakten: ['30 Tage Urlaub', 'Gleitzeit'],
        cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf' },
      { key: 'check', theme: 'nacht',
        foto: 'bilder/website/DSC02206-minimized-1024x683-1.jpg', pos: '50% 40%',
        match: ['Wir stellen ein', 'CNC-Dreher (m/w/d)'],
        karte: { icon: 'uhr', titel: 'Gleitzeit', text: 'im Einschichtbetrieb' },
        eyebrow: 'Für CNC-Dreher, die selbst programmieren',
        head: 'Wechselschicht satt?<br><span class="hl">Hier gibt’s nur eine Schicht.</span>',
        liste: BENEFIT_LISTE,
        cta: 'Jetzt bewerben', notiz: 'Ohne Lebenslauf' }
    ]
  },
  'logistik-versand': {
    titel: 'Kaufmännischer Mitarbeiter Logistik &amp; Versand', kurz: 'Logistik &amp; Versand',
    motive: [
      { key: 'benefits', theme: 'nacht',
        foto: 'bilder/website/DJI_0525-scaled-e1703613335193.jpg', pos: '50% 50%',
        match: ['Wir stellen ein', 'Logistik &amp; Versand (m/w/d) · Grassau'],
        eyebrow: 'Logistik &amp; Versand (m/w/d) · Chiemgau',
        head: '30 Tage Urlaub.<br><span class="hl">Und Gleitzeit obendrauf.</span>',
        kacheln: KACHELN,
        cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf' },
      { key: 'stelle', theme: 'blau',
        foto: 'bilder/website/Baugruppe.jpg', pos: '58% 55%',
        match: ['Wir stellen ein', 'Logistik &amp; Versand · Grassau'],
        karte: { icon: 'geschenk', titel: 'Urlaubs- &amp; Weihnachtsgeld', text: 'zweimal im Jahr extra' },
        eyebrow: 'Familienbetrieb seit 1972 · Chiemgau',
        head: 'Logistik &amp; Versand <span class="mwd">(m/w/d)</span><br><span class="hl">mit Gleitzeit &amp; 30&nbsp;Tagen Urlaub.</span>',
        /* 1:1 (schmale Textspalte): (m/w/d) wandert in die Eyebrow, sonst steht es allein in einer Zeile */
        headSchmal: 'Logistik &amp; Versand<br><span class="hl">mit Gleitzeit &amp; 30&nbsp;Tagen Urlaub.</span>',
        eyebrowSchmal: 'Logistik &amp; Versand (m/w/d) · Chiemgau',
        sub: 'Wareneingang, Versand – national und international – und Lager: Organisation trifft Praxis.',
        fakten: ['Einschichtbetrieb', 'Helle, moderne Arbeitsplätze'],
        cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf' },
      { key: 'check', theme: 'nacht',
        foto: 'bilder/website/Drehen-2.jpg', pos: '50% 50%',
        match: ['Wir stellen ein', 'Logistik &amp; Versand (m/w/d)'],
        karte: { icon: 'uhr', titel: 'Gleitzeit', text: 'im Einschichtbetrieb' },
        eyebrow: 'Für Kaufleute &amp; Lagerlogistiker',
        head: 'Nur Büro? Nur Lager?<br><span class="hl">Bei uns beides – mit Gleitzeit.</span>',
        liste: BENEFIT_LISTE,
        cta: 'Jetzt bewerben', notiz: 'Ohne Lebenslauf' }
    ]
  }
};

/* ---------- Formate ----------
   9:16: oben 250 px / unten 330 px überdecken Stories/Reels – dort nur
   Fläche und Bahn-Kreise, kein Text. */
const FORMATE = {
  '4x5':  { w:1080, h:1350, padTop:58,  padBottom:62,  padX:64, logoH:58, headPx:76, subPx:29, faktPx:25, ctaPx:30, listePx:27, gap:30, karteTitel:24, kachelPx:24 },
  '9x16': { w:1080, h:1920, padTop:250, padBottom:330, padX:64, logoH:62, headPx:78, subPx:31, faktPx:26, ctaPx:32, listePx:29, gap:36, karteTitel:25, kachelPx:25 },
  /* Querformat 1,91 : 1 (Meta-Feed, Link-Anzeigen): Text links, Foto rechts */
  'quer': { w:1920, h:1005, quer:true, textBreite:830, spaltenGap:64, padTop:64, padBottom:64, padX:72, logoH:56, headPx:70, subPx:28, faktPx:24, ctaPx:29, listePx:26, gap:28, karteTitel:23, kachelPx:22 },
  /* Post quadratisch 1 : 1: gleiches Zweispalten-Prinzip, Foto als Hochkant-Streifen */
  '1x1':  { w:1080, h:1080, quer:true, textBreite:610, spaltenGap:38, padTop:54, padBottom:54, padX:54, logoH:46, headPx:60, subPx:24, faktPx:22, ctaPx:26, listePx:22, gap:26, karteTitel:19, kachelPx:19, schmal:true }
};

/* ---------- gemeinsame Bausteine ---------- */
const BAHNEN = `<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="591" cy="209" r="10"/><circle cx="139" cy="470" r="6" fill="currentColor"/></svg>
<svg class="bahnen2" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g></svg>`;
const LOGO = h => `<div class="logo-plate"><img src="${bild(LOGO_REL)}" style="height:${h}px;width:${Math.round(h*LOGO_RATIO)}px" alt="Feichtlbauer Feinmechanik"></div>`;

/* ---------- Template Creative ---------- */
function creativeHtml(m, f){
  const blau = m.theme === 'blau';
  const T = blau
    ? { bg: FK.blau, hl: FK.nacht, sub: '#E4EBFB', eyebrowTxt: FK.weiss, eyebrowBg: 'rgba(15,27,45,.22)', eyebrowRand: 'rgba(255,255,255,.35)', punkt: FK.weiss,
        bahnen: 'rgba(255,255,255,.18)', bahnPunkt: FK.weiss, ctaBg: FK.weiss, ctaTxt: FK.blau, kontur: FK.weiss, faktIcon: FK.weiss }
    : { bg: FK.nacht, hl: FK.hellblau, sub: '#D3DBE8', eyebrowTxt: FK.hellblauTxt, eyebrowBg: 'rgba(127,162,240,.12)', eyebrowRand: 'rgba(127,162,240,.3)', punkt: FK.hellblau,
        bahnen: 'rgba(127,162,240,.22)', bahnPunkt: FK.hellblau, ctaBg: FK.hellblau, ctaTxt: FK.nacht, kontur: FK.hellblau, faktIcon: FK.hellblau };

  const karte   = m.karte ? `<div class="karte"><span class="k-icon">${svg(m.karte.icon)}</span><span class="k-text"><strong>${m.karte.titel}</strong><span>${m.karte.text}</span></span></div>` : '';
  const fakten  = m.fakten ? `<div class="fakten">${m.fakten.map(x => `<span>${HAKEN_KREIS}${x}</span>`).join('')}</div>` : '';
  const liste   = m.liste ? `<ol class="liste">${m.liste.map(x => `<li><span class="nr">${svg('haken')}</span><span>${x}</span></li>`).join('')}</ol>` : '';
  const kacheln = m.kacheln ? `<div class="kacheln">${m.kacheln.map(k => `<div class="kachel"><span class="k-icon">${svg(k.icon)}</span><strong>${k.titel}</strong></div>`).join('')}</div>` : '';
  const sub     = m.sub ? `<p class="sub">${m.sub}</p>` : '';

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:'Plus Jakarta Sans',sans-serif;color:${FK.weiss};background:${T.bg};position:relative;overflow:hidden}
.bahnen{position:absolute;width:${Math.round(f.w*1.3)}px;height:${Math.round(f.w*1.3)}px;right:-${Math.round(f.w*.55)}px;top:${f.padTop - Math.round(f.w*.38)}px;color:${T.bahnen};opacity:.7;z-index:0}
.bahnen .p{fill:${T.bahnPunkt}}
.bahnen2{position:absolute;width:${Math.round(f.w*1.1)}px;height:${Math.round(f.w*1.1)}px;left:-${Math.round(f.w*.72)}px;bottom:-${Math.round(f.w*.62)}px;color:${T.bahnen};z-index:0;opacity:.5}
.frame{position:absolute;inset:${f.padTop}px ${f.padX}px ${f.padBottom}px;display:flex;flex-direction:column;z-index:2}
.logo-plate{align-self:flex-start;flex:0 0 auto;background:#fff;border-radius:16px;padding:12px 18px;box-shadow:0 18px 40px -18px rgba(0,0,0,.55)}
.logo-plate img{display:block}

.foto-wrap{position:relative;margin-top:${f.gap}px;margin-right:22px;height:420px;flex:0 0 auto}
.foto-wrap::before{content:"";position:absolute;inset:22px -22px -22px 22px;border-radius:28px;border:3px solid ${T.kontur};opacity:.5}
.foto{position:absolute;inset:0;border-radius:28px;border:1px solid rgba(127,162,240,.35);overflow:hidden;
  background:url('${bild(m.foto)}') ${(f.quer && m.posQuer) || m.pos}/cover no-repeat;box-shadow:0 40px 80px -40px rgba(0,0,0,.8)}
.match{position:absolute;z-index:3;right:-34px;top:28px;display:flex;gap:14px;align-items:center;background:${FK.nacht};color:${FK.weiss};
  border:1.5px solid rgba(127,162,240,.5);padding:15px 22px 15px 18px;border-radius:18px;font-weight:700;font-size:${Math.round(f.karteTitel*.92)}px;
  box-shadow:0 24px 50px -20px rgba(0,0,0,.7);line-height:1.25}
.match small{display:block;font-size:${Math.round(f.karteTitel*.62)}px;letter-spacing:.1em;text-transform:uppercase;color:${FK.hellblauTxt};font-weight:800}
.punkt{width:14px;height:14px;border-radius:50%;background:${FK.gruen};box-shadow:0 0 0 7px rgba(91,214,154,.2);flex:none}
.karte{position:absolute;z-index:3;left:-30px;bottom:30px;display:flex;gap:16px;align-items:center;background:#fff;color:${FK.nacht};
  padding:16px 24px 16px 16px;border-radius:18px;box-shadow:0 24px 50px -20px rgba(0,0,0,.6)}
.k-icon{flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:14px;background:${FK.blau};color:#fff}
.k-icon svg{width:29px;height:29px}
.k-text{display:flex;flex-direction:column;line-height:1.25}
.k-text strong{font-size:${f.karteTitel}px;font-weight:800}
.k-text span{font-size:${Math.round(f.karteTitel*.76)}px;color:${FK.text2};font-weight:500}

.text{margin-top:${f.gap + 22}px;display:flex;flex-direction:column;align-items:flex-start}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-weight:800;font-size:${Math.round(f.subPx*.66)}px;letter-spacing:.1em;text-transform:uppercase;
  color:${T.eyebrowTxt};background:${T.eyebrowBg};border:1.5px solid ${T.eyebrowRand};padding:10px 20px 10px 16px;border-radius:999px;margin-bottom:${Math.round(f.gap*.7)}px}
.eyebrow::before{content:"";width:10px;height:10px;border-radius:50%;background:${T.punkt}}
h1{font-weight:800;font-size:${f.headPx}px;line-height:1.03;letter-spacing:-.035em;color:${FK.weiss}}
h1 .hl{color:${T.hl}}
h1 .mwd{font-size:.52em;letter-spacing:-.01em;font-weight:700;vertical-align:.3em;white-space:nowrap;color:${blau ? FK.blauHell : FK.hellblauTxt}}
.sub{margin-top:${Math.round(f.gap*.62)}px;font-weight:500;font-size:${f.subPx}px;line-height:1.42;color:${T.sub};max-width:96%}
.fakten{display:flex;flex-wrap:wrap;gap:12px 30px;margin-top:${Math.round(f.gap*.75)}px;font-weight:600;font-size:${f.faktPx}px;color:${blau ? FK.weiss : '#C9D3E3'}}
.fakten span{display:inline-flex;align-items:center;gap:10px}
.hk{width:${f.faktPx+6}px;height:${f.faktPx+6}px;color:${T.faktIcon};flex:none}
.liste{list-style:none;margin-top:${Math.round(f.gap*.8)}px;display:grid;gap:4px;padding:10px 0;border-radius:20px;
  background:${blau ? 'rgba(15,27,45,.22)' : 'rgba(127,162,240,.08)'};border:1.5px solid ${blau ? 'rgba(255,255,255,.28)' : 'rgba(127,162,240,.22)'};width:100%}
.liste li{display:grid;grid-template-columns:${f.listePx+16}px minmax(0,1fr);gap:16px;align-items:center;padding:10px 22px;font-weight:600;font-size:${f.listePx}px;line-height:1.3}
.nr{display:grid;place-items:center;width:${f.listePx+16}px;height:${f.listePx+16}px;border-radius:50%;background:#fff;color:${FK.blau}}
.nr svg{width:${Math.round(f.listePx*.8)}px;height:${Math.round(f.listePx*.8)}px;stroke-width:3}
/* Benefit-Raster: weiße Karten wie die Info-Karte der Kompass-Website */
.kacheln{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:${Math.round(f.gap*.85)}px;width:100%}
.kachel{display:flex;align-items:center;gap:16px;background:#fff;color:${FK.nacht};border-radius:18px;padding:16px 18px;box-shadow:0 24px 50px -24px rgba(0,0,0,.6)}
.kachel .k-icon{width:54px;height:54px}
.kachel .k-icon svg{width:27px;height:27px}
.kachel strong{font-size:${f.kachelPx}px;font-weight:800;line-height:1.2;letter-spacing:-.01em}

.fuss{margin-top:auto;display:flex;align-items:center;gap:26px}
.cta{display:inline-flex;align-items:center;gap:16px;background:${T.ctaBg};color:${T.ctaTxt};font-weight:800;font-size:${f.ctaPx}px;letter-spacing:-.01em;
  padding:26px 38px;border-radius:18px;box-shadow:0 18px 40px -16px ${blau ? 'rgba(0,0,0,.45)' : 'rgba(127,162,240,.55)'}}
.cta svg{width:${f.ctaPx+2}px;height:${f.ctaPx+2}px;stroke-width:2.6}
.notiz{display:inline-flex;align-items:center;gap:10px;font-weight:600;font-size:${f.faktPx}px;color:${blau ? FK.weiss : '#C9D3E3'}}
/* Quer & 1:1: zwei Spalten */
.frame.quer{flex-direction:row;gap:${f.spaltenGap || 64}px;align-items:stretch}
.spalte{flex:0 0 ${f.textBreite || 0}px;display:flex;flex-direction:column;min-width:0}
.gruppe{margin:auto 0;display:flex;flex-direction:column}
.quer .text{margin-top:${f.gap}px}
.quer .fuss{margin-top:${f.gap + 18}px}
.quer .foto-wrap{flex:1 1 auto;height:auto;margin:0 22px 22px 0;min-width:0}
${f.quer ? `.bahnen{width:${Math.round(f.h*1.9)}px;height:${Math.round(f.h*1.9)}px;right:-${Math.round(f.h*.75)}px;top:-${Math.round(f.h*.62)}px}
.bahnen2{width:${Math.round(f.h*1.2)}px;height:${Math.round(f.h*1.2)}px;left:-${Math.round(f.h*.7)}px;bottom:-${Math.round(f.h*.8)}px}` : ''}
${f.schmal ? `.match{right:-22px;top:22px;max-width:calc(100% + 10px);padding:12px 16px 12px 14px;gap:11px}
.karte{left:auto;right:-22px;bottom:26px;max-width:calc(100% + 10px);padding:12px 16px 12px 12px;gap:12px}
.k-icon{width:46px;height:46px;border-radius:12px}.k-icon svg{width:23px;height:23px}
.kacheln{gap:12px}.kachel{padding:12px 12px;gap:11px;border-radius:14px}.kachel .k-icon{width:42px;height:42px}.kachel .k-icon svg{width:21px;height:21px}
.cta{padding:20px 28px;border-radius:16px}.fuss{gap:18px}.liste li{padding:8px 16px;gap:12px}` : ''}
</style></head><body>
${BAHNEN}
${(() => {
  const FOTO = `<div class="foto-wrap"><div class="foto"></div><div class="match"><span class="punkt"></span><span><small>${m.match[0]}</small>${m.match[1]}</span></div>${karte}</div>`;
  const TEXT = `<div class="text"><div class="eyebrow">${(f.schmal && m.eyebrowSchmal) || m.eyebrow}</div><h1>${(f.schmal && m.headSchmal) || m.head}</h1>${sub}${kacheln}${liste}${fakten}</div>`;
  const FUSS = `<div class="fuss"><div class="cta">${m.cta}${svg('pfeil')}</div><div class="notiz">${HAKEN_KREIS}${m.notiz}</div></div>`;
  return f.quer
    ? `<div class="frame quer"><div class="spalte">${LOGO(f.logoH)}<div class="gruppe">${TEXT}${FUSS}</div></div>${FOTO}</div>`
    : `<div class="frame">${LOGO(f.logoH)}${FOTO}${TEXT}${FUSS}</div>`;
})()}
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
.foto{position:absolute;inset:0;background:url('${bild('bilder/website/PXL_20231209_125445213.jpg')}') 60% 55%/cover no-repeat}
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
for (const [sk, s] of Object.entries(STELLEN))
  for (const m of s.motive) for (const [fk, f] of Object.entries(FORMATE))
    JOBS.push({ name: `${sk}-${m.key}-${fk}.png`, w: f.w, h: f.h, html: creativeHtml(m, f), fk, creative: true });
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

  if (j.creative && FORMATE[j.fk].quer) {
    const r = await page.evaluate(() => {
      const sp = document.querySelector('.spalte').getBoundingClientRect(), fr = document.querySelector('.frame').getBoundingClientRect();
      const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
      const logo = document.querySelector('.logo-plate').getBoundingClientRect(), img = document.querySelector('.logo-plate img');
      const breit = [...document.querySelectorAll('.text *, .fuss *')].filter(e => !e.closest('svg')).some(e => e.getBoundingClientRect().right > sp.right + 1);
      const ueber = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      const karten = [...document.querySelectorAll('.match, .karte')].some(e => { const b = e.getBoundingClientRect();
        return b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight || ueber(b, t) || ueber(b, fu) || ueber(b, logo); });
      const fw = document.querySelector('.foto-wrap').getBoundingClientRect();
      return { ueberlauf: Math.round(Math.max(fu.bottom - fr.bottom, t.top < logo.bottom ? 1 : 0)), luecke: Math.round(t.top - logo.bottom), breit, karten,
               font: document.fonts.check('800 20px "Plus Jakarta Sans"'), logoOk: img.complete && img.naturalWidth === 484, foto: Math.round(fw.width) + '×' + Math.round(fw.height) };
    });
    if (r.ueberlauf > 0 || r.luecke < 20 || r.breit || r.karten || !r.font || !r.logoOk) {
      console.error(`✗ ${j.name}: Überlauf ${r.ueberlauf}px · Abstand Logo→Text ${r.luecke}px · zu breit ${r.breit} · Karte stört ${r.karten} · Schrift ${r.font} · Logo ${r.logoOk}`); fehler++;
    }
    console.log(`✓ ${j.name}  (${j.w}×${j.h})  Foto ${r.foto} px · Abstand Logo→Text ${r.luecke} px`);
  } else if (j.creative) {
    /* Foto füllt den freien Platz: wenig Text = großes Foto. */
    await page.evaluate(({ ziel, min, max }) => {
      const wrap = document.querySelector('.foto-wrap'), fb = document.querySelector('.frame').getBoundingClientRect();
      const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
      const frei = (fu.top - t.bottom) + Math.min(0, fb.bottom - fu.bottom);
      wrap.style.height = Math.max(min, Math.min(max, wrap.getBoundingClientRect().height + frei - ziel)) + 'px';
    }, j.fk === '9x16' ? { ziel: 56, min: 380, max: 780 } : { ziel: 44, min: 280, max: 620 });

    const r = await page.evaluate(() => {
      const fb = document.querySelector('.frame').getBoundingClientRect();
      const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
      const breit = [...document.querySelectorAll('.text *, .fuss *')].filter(e => !e.closest('svg')).some(e => e.getBoundingClientRect().right > fb.right + 1);
      const karten = [...document.querySelectorAll('.match, .karte')].some(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; });
      const logo = document.querySelector('.logo-plate img');
      return { ueberlauf: Math.round(fu.bottom - fb.bottom), luecke: Math.round(fu.top - t.bottom), breit, karten,
               font: document.fonts.check('800 20px "Plus Jakarta Sans"'), logoOk: logo.complete && logo.naturalWidth === 484,
               foto: Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().height) };
    });
    if (r.ueberlauf > 0 || r.luecke < 28 || r.breit || r.karten || !r.font || !r.logoOk) {
      console.error(`✗ ${j.name}: Überlauf ${r.ueberlauf}px · Abstand Text→CTA ${r.luecke}px · zu breit ${r.breit} · Karte ragt raus ${r.karten} · Schrift ${r.font} · Logo ${r.logoOk}`); fehler++;
    }
    console.log(`✓ ${j.name}  (${j.w}×${j.h})  Foto ${r.foto} px · Abstand Text→CTA ${r.luecke} px`);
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
