# Feichtlbauer Feinmechanik – Karriereseite

Recruiting-Landingpage der **Feichtlbauer Feinmechanik GmbH & Co. KG**,
Grassau / OT Rottau (Chiemgau). Aufbau 1:1 nach der ALWA-Karriereseite
(Topbar · Hero · Trust-Band · Offene Stellen · Benefits · Ablauf · Mid-CTA ·
Bewerbung · FAQ · Footer), im CI von feichtlbauer.de.

Ausgeschriebene Stellen – **ausschließlich** diese zwei:

- **CNC-Dreher (m/w/d)**
- **Kaufmännischer Mitarbeiter Logistik & Versand (m/w/d)**

Keine weiteren Positionen, keine Initiativbewerbung, kein Bereich „weitere
offene Stellen“, keine Verlinkung auf die Karriere-Unterseite von
feichtlbauer.de (dort stehen andere Vakanzen). Der Footer verlinkt nur
Startseite, Impressum und Datenschutz.

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt)
- `bilder/feichtlbauer-logo.png` – Original-Logo von feichtlbauer.de, unverändert
- `bilder/favicon.png` – Bildmarke der Website (Favicon)
- `bilder/hero*.jpg` – web-optimierte Zuschnitte für den Hero
- `bilder/website/` – Originalfotos von feichtlbauer.de (Quelle für die Zuschnitte)
- `.nojekyll` – GitHub Pages liefert die Dateien 1:1 aus

## Live schalten (GitHub Pages)

1. Repo-Settings → **Pages** → Source: **Deploy from a branch**, Branch: `main` / `/root`
2. Nach ein paar Minuten unter
   `https://saviold.github.io/Feichtlbauer-Feinmechanik-GmbH-Co.-KG/` erreichbar

## CI

Farben und Schriften stehen **ausschließlich** im `:root`-Block oben in
`index.html`.

| Variable | Wert | Herkunft |
|----------|------|----------|
| `--brand` | `#153d8a` | Blau aus dem Logo (Bildmarke „FS“, Linien) |
| `--grey` | `#b3b3b3` | Grau aus dem Logo (schräge Balken) |
| `--brand-900` | `#003056` | Navy aus dem Theme von feichtlbauer.de (Navigation) |
| `--ink` | `#212934` | Anthrazit aus dem Theme |
| `--ink-soft` | `#4a4e57` | Grau aus dem Theme |
| `--bg-soft` | `#f2f4f7` | helles Blaugrau (Theme: `#f2f3f5`) |
| `--f-display` / `--f-body` | Inter | Schrift von feichtlbauer.de |

Bewusst **blau-grau**: Das Gelb der Website-Buttons (`#fab703`) ist nicht
übernommen.

Das Logo steht im Original auf weißem Grund (keine transparente oder weiße
Variante verfügbar). Es wird deshalb nie eingefärbt, sondern auf weißen
Flächen gezeigt: helle Topbar, weiße Plakette im Hero (Desktop) und im
Footer. Mobil ist das Hero-Logo ausgeblendet – es steht schon in der
Topbar, der CTA rückt so höher.

## Stellen pflegen

Beide Stellen stehen in **einer** Config (`var JOBS` im `<script>` am
Seitenende). Sie speist gleichzeitig:

- die Stellenkarten (Aufgaben, Voraussetzungen, „Von Vorteil“)
- die Stellenauswahl und die **fünf Screening-Fragen je Stelle**
- Hero-Text und Hero-Foto bei `?stelle=…`
- den Webhook (eigene Lead-Table-Kachel je Stelle)
- die JobPosting-Structured-Data

## Stellen-Deeplinks für die Anzeige

Mit Deeplink textet und bebildert die Seite den Hero auf die Stelle, wählt
sie im Formular vor und **überspringt die Stellenauswahl** – 6 statt 7
Schritte.

- `…/?stelle=cnc-dreher` (Aliase: `dreher`, `cnc`, `cncdreher`, `drehen`)
- `…/?stelle=logistik-versand` (Aliase: `logistik`, `versand`, `kaufmann`, `kaufmaennisch`, `lager`)

Ohne Parameter beginnt das Formular mit der Stellenauswahl.

## Vorfilterung (Screening)

Ablauf: [Stellenauswahl] → **5 Fragen, eine pro Schritt** → Kontaktdaten
(Vorname, Nachname, Telefon, E-Mail). Die Fragen hängen an der gewählten
Stelle. Kein Lebenslauf-Upload, keine Dateianhänge. Nur berufsbezogene
Kriterien – keine Fragen zu Alter, Herkunft, Gesundheit, Religion oder
Familienstand (AGG).

### CNC-Dreher (m/w/d)

| # | Feld | Frage | Kategorie | Erfüllt bei |
|---|------|-------|-----------|-------------|
| 1 | `ausbildung` | Ausbildung | **Pflicht** | Feinwerk-, Zerspanungs-, Werkzeugmechaniker oder vergleichbare Metall-Ausbildung |
| 2 | `cnc_erfahrung` | Erfahrung an CNC-Maschinen | **Pflicht** | mind. 2 Jahre |
| 3 | `cnc_programmierung` | Programmierst du selbst? | **Pflicht** | ja – Siemens oder andere Steuerung |
| 4 | `deutschkenntnisse` | Deutschkenntnisse | **Pflicht** | Muttersprache oder verhandlungssicher (C1–C2) |
| 5 | `meister` | Meister | optional | Meisterabschluss vorhanden |

### Kaufmännischer Mitarbeiter Logistik & Versand (m/w/d)

| # | Feld | Frage | Kategorie | Erfüllt bei |
|---|------|-------|-----------|-------------|
| 1 | `ausbildung` | Ausbildung | **Pflicht** | kaufmännisch, logistisch oder vergleichbar abgeschlossen |
| 2 | `ms_office` | MS Office | **Pflicht** | sicherer Umgang |
| 3 | `englischkenntnisse` | Englischkenntnisse | **Pflicht** | mind. Grundkenntnisse |
| 4 | `fuehrerschein` | Führerschein Klasse B | **Pflicht** | ja |
| 5 | `berufserfahrung` | Erfahrung Logistik / Versand / AV | optional | ja (bis 2 Jahre oder mehr) |

Die übrigen Anforderungen aus der Stellenbeschreibung (Arbeitsweise,
Teamfähigkeit, Zuverlässigkeit …) stehen in der Stellenkarte unter „Das
setzen wir voraus“, werden aber nicht abgefragt – sie lassen sich per
Klick nicht seriös prüfen.

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort, freundlicher
  Abschlusshinweis, **nichts wird gesendet**. Es werden bewusst keine
  anderen Stellen angeboten.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter; die
  Antwort wird übertragen und im Feld `nicht_erfuellt` markiert
  (z. B. `Meister (optional, nicht erfüllt)`).

Welche Antwort als „erfüllt“ gilt, steht in der Config je Option als
`ok:true`. Eine Frage auf optional stellen: `pflicht:false`.

## Mobile Laufruhe

Beim Schrittwechsel passiert ausschließlich ein Klassenwechsel. Es gibt
**kein** `window.scrollTo`, **kein** `scrollIntoView`, **kein** `focus()`,
keinen Reload und keinen Hash-Sprung. Der Formularcontainer hat eine feste
Mindesthöhe (`--form-min` 518 px / `--form-min-mobile` 488 px), die auch in
der Mobile-Query gesetzt bleibt – Fortschrittsbalken und Weiter-Button
stehen in jedem Schritt an exakt derselben Stelle.

Nachgemessen in Chromium mit Touch-Emulation, echte Finger-Taps auf
Koordinaten, je Viewport beide Stellen, mit und ohne Deeplink, von der
ersten Frage bis zur Bestätigung:

| Viewport | Scroll-Events / Änderung `scrollY` | Höhe Formular | Weiter-Button | Unterkante Karte |
|----------|-----------------------------------|---------------|---------------|------------------|
| 360 × 640 | 0 / keine | 488 px | fix | 611 px ≤ 640 |
| 375 × 667 | 0 / keine | 488 px | fix | 611 px ≤ 667 |
| 390 × 844 | 0 / keine | 488 px | fix | 611 px ≤ 844 |
| 414 × 896 | 0 / keine | 488 px | fix | 611 px ≤ 896 |

Jeder Schritt passt damit auch auf einem kleinen Handy komplett ins Bild.
Zusätzlich geprüft: alle 8 K.-o.-Abbrüche (je Pflichtfrage) – Abbruch ohne
Sprung, **kein** Webhook-Aufruf.

## Lead Table

**Jede Stelle hat ihre eigene Kachel** (Ländle Kompass → Lead Table). Die
URL steht beim jeweiligen `JOBS`-Eintrag unter `webhook`.

| Stelle | Webhook |
|--------|---------|
| CNC-Dreher (m/w/d) | `https://recruiting.laendle-digital.com/api/eingang/ek_SoAat95RHdT68Bh-xcKd64uamTuY1E_V` |
| Kaufmännischer Mitarbeiter Logistik & Versand (m/w/d) | `https://recruiting.laendle-digital.com/api/eingang/ek_Xn7NTK2bLnCmGEX-zQAM_ulacSRxorjO` |

Der Endpunkt nimmt nur `POST` an (CORS: `Access-Control-Allow-Origin: *`)
und antwortet mit `{"ok":true}`. Gesendet wird **nur** bei vollständiger,
qualifizierter Bewerbung; K.-o.-Abbrüche verlassen die Seite nie.

Payload – **jedes Feld genau einmal**, Vor- und Nachname getrennt, **kein**
kombiniertes `name` / `fullname` / `vollstaendiger_name`. Übertragen werden
nur die fünf Antworten der gewählten Stelle. Beispiel CNC-Dreher:

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max.mustermann@beispiel.de",
  "stelle": "CNC-Dreher (m/w/d)",
  "ausbildung": "Abgeschlossene Ausbildung als Feinwerkmechaniker, Zerspanungsmechaniker oder Werkzeugmechaniker",
  "cnc_erfahrung": "2 bis 5 Jahre CNC-Erfahrung",
  "cnc_programmierung": "Ja, mit Siemens-Steuerung (z. B. Sinumerik / ShopTurn)",
  "deutschkenntnisse": "Verhandlungssicher (C1–C2)",
  "meister": "Nein, kein Meisterabschluss",
  "nicht_erfuellt": "Meister (optional, nicht erfüllt)",
  "datum": "18.12.2026",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriere-Landingpage Feichtlbauer",
  "seite": "https://saviold.github.io/Feichtlbauer-Feinmechanik-GmbH-Co.-KG/?stelle=cnc-dreher"
}
```

Logistik & Versand: statt der CNC-Felder `ausbildung`, `ms_office`,
`englischkenntnisse`, `fuehrerschein`, `berufserfahrung`.

Die Feldnamen folgen der Konvention der bestehenden Kompass-/Lead-Table-
Anbindung derselben Agentur (`vorname`, `nachname`, `telefon`, `email` als
Standardfelder, alles Weitere als Zusatzfelder). Der Endpunkt selbst liefert
kein Feld-Schema aus.

## Bildmaterial

| Datei | Quelle | verwendet für |
|-------|--------|---------------|
| `feichtlbauer-logo.png` (484 × 91) | feichtlbauer.de, größte verfügbare Version | Topbar, Hero, Footer |
| `hero.jpg` | `website/PXL_20231209_125445213.jpg` (helle Fertigung mit großem Fenster zur Landschaft) | Hero allgemein |
| `hero-cnc-dreher.jpg` | `website/drehen.jpg` (Messing-Drehteil in der Maschine) | Hero bei `?stelle=cnc-dreher` |
| `hero-logistik.jpg` | `website/Baugruppe.jpg` (Bauteile / Kleinteile) | Hero bei `?stelle=logistik-versand` |

In `bilder/website/` liegen weitere eigene Fotos der Website (Maschinen,
Drehteile, Messraum, Gebäude, Materiallager). Stockfotos (Fotolia) und
Mitarbeiter-Porträts sind bewusst nicht übernommen.

## Creatives (Meta Ads) + Facebook-Seite

Alles in `creatives/`, gerendert mit **einem** Befehl:

```bash
node creatives/build.mjs           # alle Creatives + Facebook-Bilder
node creatives/build.mjs --check   # zusätzlich Safe-Zone-Vorschau in creatives/.check/
```

**Stil:** Design von **Fachkräfte Kompass** (Nachtblau `#0F1B2D`, Blau
`#2B59C3`, Hellblau `#7FA2F0`, Plus Jakarta Sans, Bahn-Kreise im Hintergrund,
Eyebrow-Pill, Haken-Liste, CTA-Button), Fotos ausschließlich von
feichtlbauer.de (`bilder/website/`). **Keine Logos** – weder Feichtlbauer
noch Kompass – und keine Fotos mit sichtbaren Fremdlogos (beim Hallenfoto
wird ein Ausschnitt ohne Maschinen-Markenlogo verwendet:
`PXL_20231209_125445213-ausschnitt.jpg`). Bewusst reduziert: großes Foto,
Stelle, Benefit-Headline, drei Benefits, CTA – keine schwebenden Karten,
kein Fließtext. Die Schrift liegt als woff2 in `creatives/fonts/` (SIL OFL).

**Benefits im Vordergrund** – je Stelle drei Motive × vier Formate (24 Creatives):

| Motiv | Ansatz | CNC-Dreher | Logistik & Versand |
|-------|--------|------------|--------------------|
| `benefits` | Benefit voran | „30 Tage Urlaub. Gleitzeit statt Wechselschicht.“ | „Feierabend am Chiemsee. Mit Gleitzeit & nur einer Schicht.“ |
| `stelle` | Berufsbild direkt | „Selbst programmieren. Und das ohne Wechselschicht.“ | „Logistik, die abhebt. Versand für Luft- & Raumfahrt.“ |
| `check` | Problem → Lösung | „Wechselschicht satt? Hier gibt's nur eine Schicht.“ | „Raus aus dem Logistikzentrum. Rein in den Familienbetrieb.“ |

**Die Stelle steht in jedem Motiv groß im Stellen-Kasten** direkt unter dem
Foto: vollflächig in Hellblau (auf blauen Motiven in Weiß), Label „Wir suchen
in Grassau“ und darunter fett „CNC-Dreher (m/w/d)“ bzw. „Kaufmännischer
Mitarbeiter Logistik & Versand (m/w/d)“ (der kurze CNC-Titel 30 % größer).
Darunter die Benefit-Headline und jeweils drei Benefits als Haken-Liste (30 Tage Urlaub, Gleitzeit,
Urlaubs- & Weihnachtsgeld, Familienbetrieb seit 1972, helle Arbeitsplätze,
Einschichtbetrieb – je nach Motiv) und der CTA „In 60 Sek. bewerben“.

| Format | Größe | Einsatz | Layout |
|--------|-------|---------|--------|
| `9x16` | 1080 × 1920 | Story / Reels | übereinander; oben 250 px und unten 330 px frei (Story-Einblendungen) |
| `4x5` | 1080 × 1350 | Post (Feed, hochkant) | übereinander |
| `1x1` | 1080 × 1080 | Post (quadratisch) | Text links, Foto als Hochkant-Streifen rechts |
| `quer` | 1920 × 1005 (1,91 : 1) | Querformat (Feed, Link-Anzeigen) | Text links, Foto rechts |

Dateinamen: `<stelle>-<motiv>-<format>.png`, z. B. `cnc-dreher-benefits-quer.png`.

| Motiv | Foto CNC-Dreher | Foto Logistik & Versand |
|-------|-----------------|-------------------------|
| `benefits` | helle Fertigung mit Fenster (Ausschnitt ohne Markenlogo) | Chiemsee-Steg – Header der Karriereseite von feichtlbauer.de, weißer Rand abgeschnitten (`Header-Karriere-neu-4-1-ausschnitt.jpg`) |
| `stelle` | Messing-Drehteil (`drehen.jpg`) | Bauteile für die Luftfahrt (`Flugzeug-Technik…jpg`) |
| `check` | gefrästes/gedrehtes Bauteil (`Teil.jpg`) | helle Fertigung mit Bergblick (Ausschnitt ohne Markenlogo) |

Das Skript prüft jede Datei automatisch und bricht sonst ab: kein
Text-Überlauf, nichts breiter als die Textspalte, kein Logo/Bild-Element,
jeder Benefit einzeilig, CTA einzeilig, kein Wort allein in einer
Headline-Zeile (sonst wird die Headline automatisch um bis zu 20 %
verkleinert), Mindesthöhe des Fotos.

**Facebook-Seite** (gleiche Farben und Schrift; hier mit Original-Logo, wie für Profil- und Titelbild der Firmenseite vorgesehen):

| Datei | Format | Hinweis |
|-------|--------|---------|
| `facebook-profilbild.png` | 1080 × 1080 | Logo mittig im weißen Kreis (Ø 820) – nichts Wichtiges im Eckbereich |
| `facebook-titelbild.png` | 1640 × 856 | Logo + Claim in der Sicherheitszone 1092 × 616, unten rechts frei |

**Werbetexte:** `creatives/werbetexte.md` – je Stelle genau drei Varianten
(Benefit voran / Berufsbild direkt / Problem → Lösung), jeweils Primärtext,
Überschrift (≤ 40 Zeichen), Beschreibung (≤ 30 Zeichen); mit jedem Creative
der Stelle kombinierbar.

## Noch zu prüfen

- **Logo-Auflösung:** Die Website hat das Logo nur bis 484 px Breite. In den
  Creatives wird es verkleinert (scharf), im Facebook-Profilbild auf 640 px
  hochskaliert und dadurch leicht weich. Mit einer hochaufgelösten Datei
  (SVG, PDF oder PNG ab ca. 2000 px) unter `bilder/feichtlbauer-logo.png`
  und `node creatives/build.mjs` ist das in einer Minute behoben
  (`LOGO_RATIO` in `build.mjs` ggf. anpassen).
- **„Vollzeit“** ist angenommen (Tags, Hero, Structured Data) – bitte bestätigen.
- Kontakt-Adresse für Bewerbungsfragen: `hfeichtlbauer@feichtlbauer.de`
  (so auf feichtlbauer.de/karriere angegeben), im Footer `info@feichtlbauer.de`.
- Das Analytics-Snippet am Seitenende (`analytics.laendle-digital.com`,
  `data-website-id="feichtlbauer_feinmechanik"`) folgt dem Muster der
  bisherigen Karriereseiten – ID ggf. anlegen oder anpassen.
