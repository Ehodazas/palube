# QA pataisos vėlesniam perkėlimui į bendrą starterį

Bendras starteris (`~/Documents/website-starter`) **nepakeistas**. Perkelti tik jums patvirtinus.

## Universalu – tinka visiems projektams
| Pataisa | Failai | Kodėl |
|---|---|---|
| Animacijų paieška mato View Transitions, Astro, Three.js, `requestAnimationFrame` | `scripts/lib/motion.mjs`, `gate.mjs` | Anksčiau jų nepastebėdavo, todėl sumažinto judesio testas netapdavo privalomas |
| Sumažinto judesio testas tikrina ir puslapių perėjimus, laukia `pagereveal` | `tests/motion.spec.mjs` | Be laukimo lėtame kompiuteryje rezultatas atsitiktinis |
| Profiliai: Android, iPhone, Safari (WebKit), Firefox; vienas procesas vienu metu | `playwright.config.mjs`, `gate.mjs` (`--all`) | Anksčiau buvo tik Chromium |
| Privaloma funkcija turi praeiti kiekviename naršyklės variklyje | `gate.mjs` | Praleistas testas negali likti nepastebėtas |
| Prieinamumas po veiksmų (`a11y.states`) | `tests/qa.spec.mjs` | Anksčiau tikrintas tik ką atidarytas puslapis |
| Lighthouse trijų matavimų mediana | `scripts/lh.mjs`, `lib/median.mjs` | Vienas matavimas svyruoja |
| GitHub Pages kelių, raidžių dydžio ir `.nojekyll` patikra | `scripts/paths.mjs`, `lib/dist-paths.mjs` | Windows neskiria raidžių dydžio, GitHub Pages skiria |
| `/aplankas` → `/aplankas/` peradresavimas peržiūros serveryje | `scripts/serve.mjs` | Kaip GitHub Pages |
| Užimto prievado patikra prieš galutinę patikrą | `gate.mjs` | Kitaip būtų testuojama svetima svetainė |
| `featureStatus`: `planned` / `ready` | `gate.mjs`, `lib/config.mjs` | Nesukurta funkcija negali atrodyti patikrinta |
| Demo SEO: privalomas `noindex` | `scripts/seo.mjs` | Išgalvotas turinys neturi patekti į Google |
| Firefox diegimas į projekto aplanką | `scripts/install-firefox.mjs` | „Claude“ programos `AppData` nukreipimas neleidžia jam pasileisti |
| Įrankių savitikra | `scripts/selftest.mjs`, `tests/tools/`, `qa-fixture/` | Įrodo, kad patikros tikrai sugauna klaidas |
| Node reikalavimas: `^22.23.4 \|\| ^24 \|\| ^26` | `package.json` | Starteris nurodo 20+, bet jo Lighthouse reikia 22.19+ |

## Tik el. prekybai – į būsimą ecommerce sistemą
- Product / ProductGroup / Offer taisyklės ir matomos kainos palyginimas: `scripts/lib/product-schema.mjs`, `seo.mjs`
- Scenarijų sąrašai: `tests/unit/`, `tests/shop/`

## Tik šiam projektui – neperkelti
- `basePath` `/sviestuvai/`, prievadai 4321 / 4322 (bandymų puslapis 4331 / 4332), `astro.config.mjs`
