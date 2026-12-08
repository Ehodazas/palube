# sviestuvai

Techninis pagrindas (Astro, TypeScript, Nano Stores). Dizainas, turinys ir prekybos funkcijos dar nesukurti.

| Komanda | Kam |
|---|---|
| `npm ci`, tada `npm run setup:firefox` | Paruošti projektą |
| `npm run dev` | http://127.0.0.1:4321/sviestuvai/ |
| `npm run gate` | Greita patikra (Chromium) |
| `npm run gate:all` | Visos naršyklės iš eilės |
| `npm run gate:final` | Galutinė patikra; nepraeis, kol yra `planned` funkcijų |
| `npm run qa:selftest` (`-- --fast`) | Pačių QA įrankių savitikra |

Nustatymai: `qa.config.json`. Sukūrus funkciją, `planned(...)` scenarijai keičiami tikrais testais, o `featureStatus` – į `ready`.
GitHub Pages: pakeitus saugyklos pavadinimą ar domeną, keisti `basePath` ir `seo.siteUrl`.
