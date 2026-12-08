# 1 etapas: vaizdai ir studijos prototipas (2026-12-08)

Vaizdai: `docs/etapas-1/`. Prototipas: `npm run build`, `npm run preview`, tada http://127.0.0.1:4322/palube/prototipas/

## Išvada
Fotorealistinė kokybė pasiekta, mano vertinimu. Išorinių vaizdų ar mokamų įrankių nereikia. Galutinis vertinimas – jūsų.

## Vaizdų būdų palyginimas
„Blender“ eilutė ir studijos eilutė – išbandyta čia. Kitos – vertinimas be bandymo; kainų netikrinau.

| Būdas | Kokybė | To paties produkto nuoseklumas | Našumas svetainėje | Laikas | Kaina |
|---|---|---|---|---|---|
| **„Blender Cycles“ iš matmenų (pasirinkta)** | nuotraukos lygis: netiesioginė šviesa, atspindžiai, medžio ir laido raštas | visiškas: tas pats aprašas visuose kadruose | 1500 px scena 25–29 KB AVIF | 4–20 min. kadrui, be priežiūros | 0 € |
| **Renderių sluoksniai + WebGL šviesa (studija)** | artima renderiui; šviesa skiriasi vidutiniškai 8–17 % | visiškas | apie 635 KB visam puslapiui | viena paruošta scena visiems modeliams | 0 € |
| Vien WebGL renderis | netinka visam interjerui: trūksta tikros netiesioginės šviesos | visiškas | mažas dydis, didelė vaizdo plokštės apkrova | daug rankinio darbo | 0 € |
| Licencijuotos interjero nuotraukos + įklijuotas šviestuvas | interjeras tikras, bet perspektyvą ir šviesą reikia derinti rankomis | produktas – taip; trys identiški paros metai – beveik neįmanomi | geras | daug paieškos ir retušavimo | licencijos |
| DI vaizdų generavimas | atskiras kadras gali būti labai geras | silpnas: forma, proporcijos ir matmenys keičiasi; mastelio garantuoti negalima | geras | daug atrankos | dažniausiai mokama |

DI arba nuotraukos vėliau tiktų tik ten, kur nėra produkto, pavyzdžiui, pagalbos puslapio nuotaikai.

## Patikra
| Kas | Rezultatas |
|---|---|
| Prototipo testai (8 scenarijai) | praeina visuose 5 profiliuose: „Android“ ir kompiuterio „Chromium“, „iPhone“ ir kompiuterio „WebKit“, „Firefox“ |
| Tinkamumo logika | 7 iš 7, sutampa su DESIGN.md pavyzdžiais |
| „Lighthouse“ mobilus, 3 matavimų mediana | Performance 98 (91–99), Accessibility 100, LCP 2,0 s, CLS 0,00, TBT 112 ms |
| SEO 63 | tikėtina: puslapis sąmoningai `noindex` |
| Judesys, šio nešiojamojo „Intel HD 610“ | mediana 16,7 ms kadrui (apie 60 kadrų/s) kompiuterio ir telefono dydžiuose, procesorius telefono bandyme sulėtintas 4 kartus |
| Be vaizdo plokštės, procesorius sulėtintas 4 kartus | per lėta judesiui (mediana 250 ms). Studija pati sumažina raišką ir rodo tik galutinę būseną; valdikliai veikia, vaizdas vėluoja |
| Be WebGL arba nutrūkus ryšiui su vaizdo plokšte | rodomi paruošti kadrai pagal modelį, spalvą ir paros metą; matmenys vaizdo nekeičia, bet skaičiavimas ir kaina veikia |
| Plotis 320–2560 px | horizontalios slinkties nėra (rasta ir ištaisyta 320 px klaida) |
| JS | 11 KB suspausto |

**Nepatikrinta:** tikras telefonas ir „Safari“, ekrano skaitytuvas, žmonių bandymas.

## Žinomos ribos
- Gyva scena pasiruošia per 3–4 s; iki tol rodomas toks pat statinis kadras, o valdikliai jau veikia. Vilkti šviestuvą ir matyti pokytį galima tik po to.
- Stalo plotis keičia rekomendaciją, bet ne vaizdą. Daiktai ant stalo nemeta lempos šešėlio.
- Scenos tekstūra 265 px/m: dideliame didelės raiškos ekrane ji bus švelnesnė. Galutiniame variante renderiuoti 1,5 karto didesnę.
- Krepšelis prototipe neveikia ir tai pasako.

## Ką perėmėme ir iš kur
| Šaltinis | Kaip tikrinta | Kas paimta |
|---|---|---|
| [Tesla](https://www.tesla.com/model3/design) | atverta naršyklėje | vaizdas lieka vietoje, kaina visada matoma, „įskaičiuota“ prie parinkties |
| [IKEA](https://www.ikea.com/us/en/p/sinnerlig-pendant-lamp-bamboo-handmade-70315030/) | perskaitytas puslapis | dydis ir kaina viename pasirinkime, lemputė atskirai, palyginimas sąraše |
| [Louis Poulsen](https://louispoulsen.com/en/catalog/professional/decorative-lighting/pendants/toldbod-120-pendant) | perskaitytas puslapis | pasirinktos konfigūracijos santrauka |
| [GUBI](https://www.gubi.com/en/lt/products/multi-lite-pendant) | perskaitytas puslapis | kiekviena parinktis pavadinta ir parodyta; kaina šalia pavadinimo |
| [Apple](https://www.apple.com/mac/compare/), [Philips Hue](https://www.philips-hue.com/en-us/products/smart-pendant-lights) | perskaityti puslapiai | palyginimas greta, pasiekiamas iš sąrašo |
| [Baymard: mastelis](https://baymard.com/blog/in-scale-product-images), [palyginimas](https://baymard.com/research-articles/provide-comparison-features) | perskaityti straipsniai | daiktas rodomas masteliu; mobilus palyginimas antraeilis |
| [Luminaire Authentik, Awwwards](https://www.awwwards.com/sites/luminaire-authentik) | tik „Awwwards“ aprašas | sąmoningai neimta: 3D sukimas, įkėlimo ekranas, pelės efektai |
| Flos, Tala | atsivėrė tik pradžios puslapiai, produktų nepavyko patikrinti | nieko |

## Pamokos
- Vienas renderis su atskirais šviesos sluoksniais pakeičia tris paros metus ir visas šviesos spalvas.
- Vertikaliam kadrui „Blender“ plotį skaičiuoja pagal aukštį; be `sensor_fit` stiklas buvo nukirstas.
- Telefono profilis slėpė 320 px perpildymą: plotį lyginti su nustatytu, ne su `innerWidth`.
