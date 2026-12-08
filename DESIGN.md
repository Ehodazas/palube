# DESIGN.md – Palubė

> **Būsena: koncepcija, pavadinimas ir saugykla `palube` patvirtinti (2026-12-08). 1 etapas (vaizdai ir studijos prototipas) pateiktas peržiūrai; kiti etapai nepatvirtinti.** Vienintelis projekto tiesos šaltinis. Ilgesnis nei šablono 100 eilučių, nes apima parduotuvės logiką; keičiant skaityti tik reikiamą skyrių. Kitos kryptys: `docs/KRYPTYS.md`. Eskizas: `docs/koncepcija/trys-kryptys.png` (kompozicijai ir spalvai, ne galutinis vaizdas).

## 1. Verslas ir prekės ženklas
- **Kas tai:** demonstracinė šviestuvų el. parduotuvė Lietuvai. Prekės ženklas, modeliai, kainos ir likučiai išgalvoti ([DEMO]); užsakymai nevykdomi.
- **Pirkėjas:** įsirengia arba atnaujina namus, renkasi telefonu. Bijo suklysti: per didelis, per žemai, neužteks laido, sunku grąžinti.
- **Pavadinimas: Palubė** – vieta po lubomis. Konkretus lietuviškas žodis, tiesiogiai aprašo svetainės kompoziciją. Paieška panašaus šviestuvų ženklo nerado, `palube.lt` DNS įrašo neturi; tai **nėra** prekių ženklo ar domeno patikra (prieš komercinį naudojimą tikrinti VPB ir domreg.lt).
- **Būdas:** tikslus, ramus, šiltas. Kreipinys „jūs“.
  - Taip: „Šis jūsų stalui per platus: iki krašto liktų 10 cm.“ Ne: „Atraskite tobulą harmoniją savo namams!“
- **Logotipas:** žodis „Palubė“ plačiu „Georama“ šriftu, be ženklo. Mažas ženklas (favicon): horizontalė, nuo jos žemyn vyšninis laidas ir pusrutulis.
- **Pagrindinis veiksmas:** „Rodyti tinkamus“ (pradžia), „Į krepšelį, 298 €“ (produktas). Pagrindinis mygtukas ekrane vienas.

## 2. Koncepcija
**Puslapis yra kambarys: viršus – lubos, vidurys – siena, apačia – stalas. Šviestuvai kabo nuo pačios svetainės tikru masteliu virš jūsų stalo.**

Trys paviršiai turi pastovias pareigas:
| Paviršius | Kas jame | Taisyklė |
|---|---|---|
| **Lubos** (viršus, balta) | navigacija, puslapio antraštė, dienos metas | laidai prasideda tiksliai jų apatiniame krašte |
| **Siena** (mėlyna) | tik šviestuvai, jų šviesa ir matmenų linijos | tekstas tik ten, kur laidas jo nekerta |
| **Stalas** (apačia, balta) | matmenys, kaina, variantai, pirkimo mygtukas | valdikliai visada neperšviečiamame fone |

- **Parašas (vienas):** *jūsų stalas*. Matmenys įvedami kartą, o katalogas, produktas, krepšelis ir montavimo lapas rodo tą patį stalą. Atsako: „Ar jis tiks pas mane?“ Žymos: `@configurator`, `@cart`.
- **Atskiro „konfigūratoriaus“ puslapio nėra.** Studija yra produktų rodymo būdas.
- Be matmenų parduotuvė veikia visa: naudojamas pavyzdinis 180 cm stalas ir 260 cm lubos, aiškiai pavadinti „pavyzdinis stalas“.
- Krypties patikra: bet kuri kita šviestuvų parduotuvė šiai kompozicijai neprieitų be mastelio ir matmenų, todėl ji nėra tik dekoracija.

## 3. Informacijos architektūra
**Meniu (pagal vietą, ne pagal gaminio tipą):** Virš stalo · Prie sofos · Visi šviestuvai · Pagalba · Krepšelis (n). Telefone: Krepšelis ir Meniu. Paieška – meniu juostoje (telefone meniu viršuje).

| Kelias | Puslapis | Struktūra |
|---|---|---|
| `/` | Pradžia | hero → trys tinkami jūsų stalui → „Prie sofos“ scena → kaip pamatuoti (3 matmenys vienu brėžiniu) → pristatymas ir grąžinimas trimis sakiniais → poraštė |
| `/virs-stalo/` | Kabantys | **įprastas sąrašas** (nuotrauka, plotis, kaina, spalvos); jungiklis „Rodyti virš mano stalo“ perjungia į studijos vaizdą |
| `/prie-sofos/` | Toršerai, staliniai, sieniniai | ta pati siena, bet daiktai stovi ant grindų linijos šalia sofos |
| `/sviestuvai/` | Visi | vienodas mastelis, filtrai: tipas, spalva, kaina, „tik sandėlyje“; rikiavimas |
| `/sviestuvai/[modelis]/` | Produktas | studija → pirkimas → nuotraukos → matmenų brėžinys → savybės → kas dėžėje → „Jūsų stalui tinka ir“ |
| `/palyginimas/` | Palyginimas | iki 3 kabančių greta (telefone 2): vienodo mastelio vaizdas, kaina, matmenys, šviesos kryptis, ar tinka jūsų stalui |
| `/priedai/` | Lemputės, lubų kablys | paprastas sąrašas |
| `/krepselis/` | Krepšelis | eilutės su „tinka“ būsena, pristatymo kaina, suma |
| `/atsiskaitymas/` | Demo atsiskaitymas | vienas puslapis, 3 dalys |
| `/uzsakymas/` | Patvirtinimas | santrauka ir **orientacinis montavimo lapas** (spausdinamas) |
| `/pagalba/` | Pagalba | matavimas, kabinimas, pristatymas, grąžinimas, klausimai, kontaktai [DEMO] |
| `/atsisakyti-sutarties/` | Sutarties atsisakymas | dviejų žingsnių forma be paskyros |
| `/apie-demo/`, `/pirkimo-salygos/`, `/privatumas/`, `404` | Paslaugų puslapiai | trumpi; sąlygos pažymėtos kaip pavyzdys, ne teisinis tekstas |

### Pirkimas be studijos (koncepcijos patikra)
| Klausimas | Rizika „Palubės“ koncepcijoje | Sprendimas |
|---|---|---|
| Ar lengva atrasti prekes? | Vienas šviestuvas scenoje paslepia kitus; mastelio siena blogai peržvelgiama telefone | Katalogas pagal nutylėjimą – įprastas sąrašas. Studija yra rodinys, ne vartai |
| Ar lengva palyginti kainas? | Kaina po skirtinguose aukščiuose kabančiu daiktu nesusilygiuoja | Sąraše kaina visada toje pačioje vietoje, rikiavimas pagal kainą, palyginimas iki 3 |
| Ar galima pirkti be matmenų? | Pirkėjas gali manyti, kad matmenys privalomi | Matmenys niekada neprivalomi. Be jų 1 vnt., 150 cm laidas, rekomendacija tik pasiūloma |
| Ar valdiklių ne per daug? | Prototipe 4 slankikliai stumia kainą žemyn | Kaina ir mygtukas visada matomi; produkto puslapyje matmenys po pirkimo pasirinkimais |
| Ar aišku, kas pateks į krepšelį? | Scena rodo kelis daiktus | Prie kainos visada užrašyta sudėtis: „2 × Dubuo 45 cm, ilgas laidas“ |

**Paieška – taip, maža:** vienas laukas, veikia naršyklėje iš to paties duomenų failo. Ieško pavadinimo, vietos, spalvos, medžiagos ir pagalbos temų, be lietuviškų ženklų taip pat („vysnine“). Tuščias rezultatas siūlo kategorijas. **Palyginimas – taip, paprastas:** tik kabantiems, žymimasis langelis sąraše. Telefone jis antraeilis: „Baymard“ tyrimuose mobiliuoju jį naudojo nedaugelis.

Būsena URL: `?stalas=180&lubos=260&spalva=vysnine&dydis=45&laidas=150&kiekis=2` – nuorodą galima nusiųsti kitam šeimos nariui.

## 4. Hero ir pradžios kompozicija
- **Vienas šviestuvas, vienas stalas, viena antraštė, du laukai, vienas mygtukas.** Jokių ženkliukų, privalumų juostų, karuselių.
- H1: **„Šviestuvas pagal jūsų stalą“**. Po juo: „Parodysime, kuris tinka, kaip žemai jį kabinti ir kokio ilgio laido reikės.“
- **Kompiuteris (1440):** H1 ant sienos 1–5 stulpeliuose, stalas 7–12 tikru masteliu, laidas nuo navigacijos juostos. Apačioje matmenys, mygtukas, dešinėje rodomo modelio pavadinimas ir kaina (nuoroda į jį).
- **Telefonas (390×844):** H1 lubose, scena viduryje per visą plotį, matmenys ir mygtukas apačioje; viskas telpa pirmame ekrane. `primaryCta` = „Rodyti tinkamus“.
- Žvilgsnio kelias: H1 → laidas žemyn → šviesa → stalas → laukai → mygtukas.
- **Toliau ne kortelių tinklelis:** trys tinkami modeliai kabo vienoje sienoje skirtinguose aukščiuose pagal savo tikrą laidą; „Prie sofos“ scena ilga ir žema, su vakaro šviesa; matavimo paaiškinimas yra vienas brėžinys, ne trys žingsniai su ikonomis.

## 5. Tapatybė ir žetonai
| Žetonas | Reikšmė | Pastaba (apskaičiuotas kontrastas) |
|---|---|---|
| `--lubos` | #F1F3F6 | pagrindinis paviršius tekstui |
| `--siena` | #A6B4CF | mėlyna valanda; tekstas `--rasalas` 8,4:1 |
| `--siena-min` | #8796B6 | tamsiausia leidžiama siena po tekstu, 5,9:1 |
| `--siena-vakaras` | #252D49 | tik scenoje, teksto ant jos nėra |
| `--rasalas` / `--prislopintas` | #17182A / #4A5068 | ant lubų 15,7:1 / 7,2:1 |
| `--vysnine` | #7C1433 | mygtukai (balta ant jos 10,5:1), laidai. Ant sienos kaip tekstas nenaudojama |
| `--krastas` | #6E7A99 | laukų rėmeliai, 3,9:1 |
| `--tinka` | #1F5A45 | visada su tekstu, ne vien spalva, 7,3:1 |
| `--stalas` | #D8C3A0 | tik baldas scenoje, ne UI fonas |
| Šviesa | 2700 K / 3000 K | geltona atsiranda **tik** kaip šviesa, niekada kaip UI akcentas |

- **Taisyklė „šviesa tik prideda“:** tekstas tamsus, siena po juo ne tamsesnė už `--siena-min`, todėl įjungta lempa kontrastą tik didina.
- **Šriftas: „Georama“** (kintamas, viena šeima, lietuviškos raidės patikrintos eskize). Antraštės 125 % pločio / 500, tekstas 100 % / 400, kainos ir matmenys 600. Platus piešinys atkartoja lubų ir stalo horizontales. Savame serveryje, be „Google Fonts“ užklausų.
- Dydžiai: tekstas 17–18 px, H1 `clamp(2.1rem, 1.2rem + 3.6vw, 5rem)`, H2 `clamp(1.6rem, 1.2rem + 1.6vw, 2.75rem)`; mažiausias tekstas 15 px.
- Tarpai: 4, 8, 12, 20, 32, 52, 84, 136 px. Kampai 4 px (apvalūs tik šviestuvai ir spalvų pavyzdžiai). Šešėlių UI nėra: šešėlį meta tik daiktai scenoje.
- Nenaudojame: didžiųjų raidžių žymų, numeruotų skyrių, rodyklių mygtukuose, kortelių su šešėliais, atskirai nuspalvinto žodžio antraštėje.

## 6. Asortimentas [DEMO]
| Modelis | Vieta | Matmenys, cm | Spalvos | Kaina | Šviesa |
|---|---|---|---|---|---|
| **Dubuo** | virš stalo | Ø45×24 / Ø60×32 | vyšninė, sviestinė, grafito | 149 € / 219 € | žemyn, platus kūgis |
| **Burbulas** | virš stalo | Ø22×24 / Ø30×33 | opalinis stiklas; laikiklis vyšninis arba grafito | 99 € / 129 € | į visas puses |
| **Varpas** | virš stalo | Ø28×32 | sviestinė, balta | 119 € | žemyn, siauras kūgis |
| **Gaubtas** | virš stalo | Ø60×30 | lininė, mėlyna | 169 € | minkšta, per audinį |
| **Lėkštė** | virš stalo | Ø50×14 | grafito, balta | 179 € | žemyn, labai plati |
| **Liniuotė** | virš stalo | 120×6 / 150×6 | juoda, vyšninė | 289 € / 339 € | ilga juosta, LED viduje |
| **Gandras** | prie sofos | aukštis 165, siekis 60 | vyšninė, grafito | 249 € | žemyn, skaitymui |
| **Stulpelis** | prie sofos | Ø26×140 | opalinis | 219 € | į visas puses |
| **Grybas** | prie sofos | Ø32×42 | sviestinė, vyšninė | 129 € | žemyn, ant staliuko |
| **Pusmėnulis** | prie sofos | 28×14 | balta, grafito | 89 € | aukštyn ir žemyn |

- **Laidas** (kabantiems): 100, 150, 200 cm įskaičiuota, 300 cm +15 €. Laidas trumpinamas montuojant. Laidas yra užsakymo parinktis, spalva ir dydis – atskiras SKU su savo likučiu.
- **Lemputės** (E27, ne komplekte): šilta 2700 K, šiltai balta 3000 K, neutrali 4000 K, po 9 €. Siūloma prie produkto, **niekada iš anksto nepažymėta**. **Lubų kablys** 7 €.
- Privalomos demo būsenos: bent vienas „paskutiniai 2 vnt.“, vienas išparduotas variantas, vienas „pagaminsime per 3 savaites“, vienas su nuolaida ir mažiausia 30 dienų kaina.
- Energijos etiketės, sertifikatai, atsiliepimai ir įvertinimai **neišgalvojami**. Realiam klientui etiketės duomenis (EPREL) tikrinti atskirai.
- Vienas duomenų šaltinis: `src/data/products.ts`. Iš jo imami matmenys vaizdams, studijai, kainoms, schemai ir testams.

### Vaizdų strategija (patikrinta 1 etape)
- **Kiekvienas modelis aprašomas skaičiais** (`scripts/render/lib.py`: profilis, matmenys, medžiaga). Iš to paties aprašo renderiuojamos produkto nuotraukos, interjeras ir studijos ženklai, todėl visur tai tas pats daiktas.
- **Įrankis: „Blender 4.5.9 LTS“ su „Cycles“** (šviesos sklaidos skaičiavimas), be diegimo sistemoje, aplanke `.tools/`. Medžiagos ir dalis baldų – „Poly Haven“, CC0. Anksčiau numatytas vien WebGL renderis produktų nuotraukoms atmestas: netiesioginės šviesos ir medžiagų kokybė būtų nepakankama.
- **Paros metai – vienas renderis.** Dangus, saulė ir lempa skaičiuojami atskirais sluoksniais ir sumaišomi skirtingai. Diena, prieblanda ir vakaras sutampa pikselis į pikselį, o šviesos spalva keičiama be naujo renderio.
- **Kiekvienam modeliui:** priekis, 3/4, medžiagos detalė, interjeras trimis paros metais. **Kiekvienam variantui:** ženklas studijai (aplinkos šviesa, savos šviesos sluoksnis, kaukė).
- Formatai: produktas 4:5, scena 3:2, detalė 1:1. Siena, objektyvas ir tonų kreivė (AgX) visur ta pati.
- Užrašas: „Vizualizacija. Modelis sukurtas šiai demonstracijai.“
- Kaip perkurti: `scripts/render/README.md`. Alternatyvų palyginimas: `docs/ETAPAS-1.md`.

## 7. Apšvietimo studija
**Prototipas:** `/prototipas/` (`src/studio/`). Ribos: du modeliai, stalas 120–280 cm, lubos 240–320 cm, kabinimas 55–90 cm, krepšelis neveikia.

**Kur gyvena:** hero, katalogo siena, produkto viršus, krepšelio miniatiūra, orientacinis montavimo lapas. Viena būsena (`Nano Stores`, `localStorage`, URL viršesnis už išsaugotą).

**Valdikliai.** Matomi iš karto: stalo ilgis (80–300 cm), lubų aukštis (220–400 cm). Po „Tikslinti“: stalo plotis (60–120, numatyta 90), stalo aukštis (numatyta 75), kabinimo aukštis virš stalo (55–90, numatyta 70, žingsnis 5), kiek laido išvadas nutolęs nuo stalo vidurio, ar yra atskiras išvadas kiekvienam šviestuvui. Scenoje: šviestuvą galima paimti ir kelti arba leisti; kiekis 1–3; diena / prieblanda / vakaras; šviesos spalva.
Kiekvienas vilkimas turi lygiavertį lauką arba ± mygtukus.

**Logika** (cm; gryna funkcija `fit()`, testuojama be naršyklės):
- `L` stalo ilgis, `W` plotis, `D` šviestuvo plotis, `h` jo aukštis, `H` lubos, `T` stalo aukštis, `g` tarpas virš stalo, `n` kiekis, `p` išvado nuokrypis išilgai stalo.
- Šviestuvų centrai: `x_i = L·((i+0,5)/n − 0,5)`, i = 0…n−1.
- Apimtis `c = ((n−1)/n·L + D) / L`. **Tinka**, kai 0,30 ≤ c ≤ 0,80; apvaliems dar D ≤ W − 30, o kai n > 1, tarpas `L/n − D ≥ 20`. Siūlomas mažiausias tinkantis `n`; „Liniuotė“ visada viena.
- Reikalingas laidas: `H − T − g − h + a`. Vienam bendram išvadui `a = max|x_i − p|`; kai kiekvienas šviestuvas turi savo išvadą virš centro, `a = 0`. Imamas artimiausias ilgesnis iš 100/150/200/300. Jei reikia daugiau nei 300 arba `H − T − g − h < 0`, rodomas paaiškinimas, ne skaičius.
- Kontroliniai pavyzdžiai (W 90, T 75, g 70, p 0, vienas išvadas):

| Stalas / lubos | Modelis | Rezultatas |
|---|---|---|
| 180 / 260 | Dubuo 60 | 1 vnt., reikia 83 → laidas 100 |
| 180 / 260 | Dubuo 45 | 2 vnt., reikia 91 + 45 = 136 → 150 |
| 180 / 320 | Lėkštė 50 | 2 vnt., reikia 161 + 45 = 206 → 300 (+15 € už vnt.) |
| 140 / 260 | Dubuo 45 | 1 vnt., reikia 91 → 100 |
| 120 / 260, W 80 | Dubuo 60 | netinka: per platus, iki krašto liktų 10 cm |

- **Pagrindimas:** 55–90 cm intervalas apima gamintojų ir interjero šaltinių rekomendacijas (Louis Poulsen 55–70, VOX 70–90). Apimties ribos 0,30–0,80 yra **mūsų projektinė taisyklė**, ne standartas; svetainėje vadinama „rekomendacija“.
- **Prie sofos:** sofos plotis (140–300), daiktai tikru masteliu šalia. Tikrinama tik „Gandro“ atrama: ar 60 cm siekis pasiekia sėdimą vietą. Nesugalvojame taisyklių ten, kur užtenka pamatyti mastelį.
- **Netinkami neslepiami:** jie rikiuojami žemiau su priežastimi ir vis tiek parduodami.

**Vaizdas ir šviesa.** Kambarys, stalas, kėdės ir šviestuvai yra „Cycles“ renderiai. WebGL2 šeideris (be bibliotekų) juos sudeda ir kiekvienam taškui pagal jo tikrą vietą ir paviršiaus kryptį prideda šviestuvo šviesą, stalviršio šešėlį ir atspindį. Koeficientai suderinti su pilnu renderiu (`scripts/render/calibrate.py`). Stalo ilgis keičiamas suartinant renderio kairę ir dešinę puses, todėl medis netempiamas. Lubų perspektyva skaičiuojama pagal įvestą aukštį.
- Piešiama tik keičiantis būsenai; judesio metu lėtame įrenginyje mažinama raiška, sustojus grąžinama pilna.
- Puslapis atsidaro su statiniu kadru, drobė įjungiama po įkėlimo. Be WebGL2 arba jam nutrūkus lieka paruošti kadrai su užrašu, o skaičiavimai ir kaina veikia.
- Užrašas: „Šviesa parodyta orientaciškai.“ Liuksų nerodome. Šviesos spalva: 2700, 3000, 4000 K; tai lemputės savybė, todėl šalia siūloma lemputė.
- Žinomos ribos: stalo plotis keičia tik skaičiavimą, ne vaizdą; daiktai ant stalo nemeta lempos šešėlio.

**Tekstinis rezultatas** (ekrano skaitytuvams ir visiems): „Virš 180 cm stalo tinka du „Dubuo“ 45 cm šviestuvai. Kabinkite 70 cm virš stalo. Reikės 150 cm laido.“ Skelbiamas `aria-live="polite"` sustojus keisti reikšmę.

**Krepšelis.** Mygtukas prideda tiksliai tai, kas rodoma: variantą, kiekį ir laidą, kartu su matmenimis. Pakeitus stalą vėliau, krepšelis nieko tyliai nekeičia: „Pagal naujus matmenis reikėtų 200 cm laido. Pakeisti?“

## 8. Apsipirkimo kelias
1. **Atradimas:** pradžia arba „Virš stalo“. Įvedus matmenis, siena persirikiuoja; prie kiekvieno – plotis, kaina, „tinka vienas / du“ arba priežastis.
2. **Produktas:** pavadinimas, visa kaina, spalva, dydis, likutis, pristatymo kaina ir mygtukas telpa pirmame telefono ekrane. Variantas keičia vaizdą, kainą, likutį ir URL kartu.
3. **Įdėta:** apačioje juosta „2 × Dubuo įdėta“ su „Peržiūrėti krepšelį“ ir „Tęsti“. Iššokančio lango nėra.
4. **Krepšelis:** kiekiai, laidas, lemputės pasiūlymas, pristatymo kaina ir galutinė suma prieš bet kokius asmens duomenis.
5. **Atsiskaitymas be paskyros:** kontaktai (el. paštas, telefonas, vardas ir pavardė) → pristatymas → mokėjimas. Paštomatui 4 įvedami laukai, kurjeriui 6. Pristatymas [DEMO]: paštomatas 2,99 €, kurjeris 5,99 €, nemokamai nuo 200 €. **Paštomatas siūlomas tik tilpiems** (`locker` požymis: Burbulas, Varpas, Pusmėnulis, priedai); kitiems paaiškinama, kodėl tik kurjeris.
6. **Mokėjimas imituojamas:** „Demonstracija: pinigai nenuskaitomi“. Pasirenkama sėkmė, atmestas mokėjimas arba ryšio klaida. Kortelės laukų nėra. Asmens duomenys niekur nesiunčiami ir neišsaugomi.
7. **Patvirtinimas ir orientacinis montavimo lapas:** viršuje užrašas „Orientacinė informacija. Matmenis, tvirtinimą ir elektros jungtį prieš darbus turi patikrinti kvalifikuotas elektrikas.“ Lape nėra laidų jungimo schemos ir nurodymų dirbti pačiam. A4 brėžinys su lubų, stalo ir kabinimo aukščiu, išvadų vieta, laido ilgiu ir kiekiu; spausdinamas arba dalijamasi nuoroda.
8. **Po pirkimo:** „Atsisakyti sutarties“ poraštėje visuose puslapiuose; du žingsniai ir patvirtinimas su data ir laiku.

## 9. Judesys (daiktų fizika, ne puslapio efektai)
| Judesys | Paskirtis | Suveikia | Įrankis | Su sumažintu judesiu |
|---|---|---|---|---|
| **WOW 1: paimti šviestuvą.** Laidas ilgėja, šviesos ratas ant stalo plečiasi arba traukiasi gyvai | paaiškina kabinimo aukštį | vilkimas, ± | Pointer Events + WebGL | reikšmė pasikeičia iš karto |
| **WOW 2: stalas tampa jūsų.** Stalas prailgėja, vienas šviestuvas užleidžia vietą dviem | parodo, kodėl keičiasi kiekis | matmens pakeitimas, 450 ms | WAAPI | iš karto |
| **WOW 3: vakaras.** Langas gęsta, lieka tik jūsų šviestuvo šviesa | atsako „kaip bus vakare“ | pirkėjo mygtukas, 600 ms | WebGL | iš karto |
| Siūbtelėjimas: vienas gęstantis svyravimas ≤ 2° | rodo, kad daiktas kabo | pakeistas modelis | WAAPI, 700 ms | nėra |
| Katalogas → produktas: tas pats šviestuvas pereina į sceną | orientacija | paspaudimas | View Transitions | paprastas perėjimas |
| Spalvos keitimas | būsena | spalvos pasirinkimas, 180 ms | CSS | iš karto |
| Krepšelio skaičius ir juosta | patvirtinimas | įdėjimas, 200 ms | CSS | iš karto |

Nėra: įžangos, atsiradimo slenkant, paralakso, slinkties perėmimo, siūbavimo be priežasties. Puslapis atsidaro su jau įjungta šviesa.

**Pritaikytos technikos** (principas, ne kompozicija; šaltiniai – `docs/ETAPAS-1.md`):
| Iš kur | Principas | „Palubėje“ |
|---|---|---|
| Tesla | vaizdas lieka vietoje, parinktys slenka šalia, kaina visada matoma | lipni scena ir lipni kainos juosta |
| IKEA | dydis ir kaina keičiasi kartu; „lemputė parduodama atskirai“ prie pirkimo | kaina dydžio mygtuke; lemputė nepažymėta iš anksto |
| Louis Poulsen | pasirinktos specifikacijos santrauka | sudėtis prie kainos |
| GUBI | pasirinkimai pavadinti žodžiu ir parodyti | spalva visada su pavadinimu |
| Apple, Philips Hue | palyginimas pasiekiamas iš sąrašo | iki 3 šviestuvų |

Nenaudojame: 3D sukimo, medžiagų bibliotekos, įkėlimo ekrano ir pelės efektų, kuriais remiasi dalis „Awwwards“ šviestuvų svetainių. Jie rodo technologiją, o ne tai, ar šviestuvas tiks.

## 10. Trys patirtys
- **Telefonas (320–767):** scena, apačioje „stalas“ su valdikliais nykščio zonoje. Scena renkantis lieka prilipusi viršuje, kad pokytis būtų matomas. Katalogas 2 stulpeliai; 120–150 cm „Liniuotė“ užima visą eilutę. Vilkimas tik už pažymėtos rankenos, kad neblokuotų slinkties. Nuslinkus žemiau mygtuko, kaina ir „Į krepšelį“ lieka prilipę apačioje, bet neuždengia turinio ar fokuso.
- **Planšetė (768–1199):** ne išdidintas telefonas. Stačiai: scena per visą plotį, po ja dviejų stulpelių stalas (variantai | kaina). Gulsčiai: scena 8 stulpeliai ir lipnus pirkimo skydelis 4 stulpeliai. Katalogas 3 stulpeliai.
- **Kompiuteris (1100–2560):** produkto puslapyje scena kairėje per visą aukštį, parinktys dešinėje 400–480 px; taip šviestuvas rodomas stambiau nei valdikliams esant apačioje. Lubos (antraštė su paros metais) tęsiasi per visą plotį. Katalogo „virš mano stalo“ rodinyje siena per visą plotį, kataloge iki 5 šviestuvų vienoje palubėje. Rodyklės keičia kabinimo aukštį. Virš 1680 px siena tęsiasi, o tekstas ir valdikliai lieka iki 1600 px pločio; stalas nedidėja virš 4 px/cm.
- **Mastelis:** vienas px/cm visai scenai; parenkamas taip, kad tilptų lubos ir visas stalas. Aukštesnės lubos ar ilgesnis stalas vaizdą sklandžiai atitolina, proporcijos nekinta. Laidas nekerpamas.
- Visur: taikiniai ≥ 44 px, WCAG 2.2 AA, 200 % priartinimas, klaviatūra, jokios informacijos vien spalva ar užvedus pelę.

## 11. Klaidų prevencija ir registras
| Ankstesnis įprotis | Čia |
|---|---|
| Tamsi nuotrauka per visą ekraną su gradientu (6 svetainės) | šviesi siena, daiktas tikru masteliu, gradiento po tekstu nėra |
| Smėlinis fonas, rašalas ir žemės akcentas | mėlyna siena, balta, vyšninė |
| Manrope, Inter, serif antraštė | „Georama“, registre nenaudota |
| Hero → kortelės → žingsniai → DUK → forma | lubos / siena / stalas; DUK tik „Pagalboje“ |
| Atskiras konfigūratorius (VITRA, GRINDAS, Juvelyrika) | studija yra pats katalogas ir krepšelis |
| „Įsijungia šviesa“ įžanga (ATOKIAI, Elektros meistrai v2) | šviesa dega iš karto, ją valdo pirkėjas |
| Pavienės sekcijų animacijos | judesys tik atsakas į veiksmą |

**Sąmoningi sutapimai:** matmenų linijos (GRINDAS ruletė) – čia tai prekės informacija; View Transitions (VITRA, ATOKIAI) – technika, ne kompozicija. **Eskizo pamokos:** laidas negali kirsti teksto; jungikliai negali būti ant vakaro sienos; lubos turi atitikti mastelį; Ø45 cm netelpa į paštomatą, todėl eskizo užrašas „Paštomatu 2,99 €“ prie „Dubuo“ neteisingas.

## 12. Funkcijos ir testai
| Funkcija | Elgsena | Žyma |
|---|---|---|
| Navigacija, katalogo filtrai ir rikiavimas | meniu, URL būsena, tuščias rezultatas su išeitimi | `@navigation`, `@filters` (pridėti) |
| Kainos, variantai, likučiai | 6 skyrius, sumos sveikais centais | `@price` `@variants` `@stock` |
| Paieška, palyginimas | 3 skyrius | `@search` `@compare` (pridėti) |
| Studija | 7 skyrius, kontroliniai pavyzdžiai = testai | `@configurator` |
| Krepšelis, atsiskaitymas | 8 skyrius, klaidų ir dvigubo paspaudimo atvejai | `@cart` `@checkout` |
| Montavimo lapas | duomenys sutampa su užsakymu, telpa A4 | `@sheet` (pridėti) |
| Sutarties atsisakymas | 8 skyrius | `@withdrawal` |
| Meniu, klaidų, vakaro, pilno krepšelio būsenos | axe kiekvienai | `@a11y-states` |

**Nedarome:** paskyrų, norų sąrašo, pokalbių lango, atsiliepimų, naujienlaiškio lango, AR, kelių kalbų, kuponų.

## 13. Pritaikymas realiam klientui
| Dalis | Demo | Shopify | WooCommerce |
|---|---|---|---|
| Produktai | `products.ts` | variantai (spalva, dydis); matmenys – metafields | variacijos; matmenys – atributai arba laukai |
| Studija | TypeScript moduliai | tas pats modulis temos sekcijoje | tas pats modulis bloke |
| Laidas, stalo matmenys | eilutės parinktys | 300 cm priemoka – variantas arba atskira prekė; matmenys – line item properties | eilutės metaduomenys ir priemoka |
| Krepšelis, mokėjimas | imitacija | platformos, su vietiniu mokėjimų įskiepiu | platformos, Montonio arba Paysera |
| Vaizdai | generuojami iš matmenų | reikia tiesaus priekio nuotraukos permatomame fone ir tikslių matmenų | tas pats |

Todėl kode atskiriama: `fit()` ir `light` nežino nei apie Astro, nei apie krepšelį; duomenys gaunami per vieną `Product` tipą; krepšelis pasiekiamas per siaurą sąsają `add / update / remove / read`. Numatytas kelias – Shopify tema; WooCommerce, jei klientas ją jau turi. Platformų ribas ir įskiepius tikrinti prieš pasiūlymą.

## 14. Etapai, prioritetai, sąnaudos
Laikas ir tokenai – **apytikrės prognozės**, ne pažadas; labiausiai neaiškus 1 etapas.

| # | Etapas | Rezultatas | Laikas | Tokenai |
|---|---|---|---|---|
| 1 | **Vaizdai ir studijos prototipas – pateikta peržiūrai** | `docs/ETAPAS-1.md`, `/prototipas/` | apie 4 val. su renderiais | – |
| 2 | Duomenys ir logika | `products.ts`, `fit()`, kainos, likučiai, testai be naršyklės | 1 val. | 60–100 tūkst. |
| 3 | Studija ir produkto puslapis | veikia visas vieno modelio kelias iki krepšelio | 2–3 val. | 150–250 tūkst. |
| 4 | Katalogas ir pradžia | visi „Virš stalo“ modeliai; antra peržiūra | 1,5–2 val. | 100–180 tūkst. |
| 5 | Krepšelis, atsiskaitymas, lapas, atsisakymas | visas pirkimo kelias | 2 val. | 120–200 tūkst. |
| 6 | „Prie sofos“, pagalba, kiti puslapiai, tekstai | turinys baigtas | 1–1,5 val. | 80–130 tūkst. |
| 7 | Judesys, QA, taisymai, paskelbimas | `gate:final` praeina | 1,5–2 val. | 100–180 tūkst. |
| | **Iš viso** | | **10–13,5 val.** | **0,7–1,2 mln.** |

**Renderių laikas (kompiuteris dirba be priežiūros):** vienam modeliui apie 40–50 min., likusiems 8 modeliams apytiksliai 6 val.; į lentelę neįtraukta. „Prie sofos“ scenai reikės atskiro kambario kadro.

**Mažinimo tvarka, jei viršijama:** „Prie sofos“ scena (lieka paprastas katalogas) → View Transitions → siūbtelėjimas → antri dydžiai. **Nemažinama:** studija virš stalo, pirkimo kelias, prieinamumas, vaizdų nuoseklumas.
Taupymas: vienas pagrindinis agentas; `qa-reviewer` du kartus (po 5 ir 7 etapo); tarp etapų tik `npm run gate`; sunkūs testai paeiliui.

## 15. Priėmimo kriterijai
- [ ] `npm run gate:final` baigiasi 0; visos žymos `ready`, nė viena neapeita.
- [ ] Mobilus Lighthouse: Performance ≥ 90, Accessibility ≥ 95 pradžiai, katalogui, produktui ir krepšeliui (1 etape pakelti ribas `qa.config.json`: dabar 85 / 90). Laboratoriniai LCP ≤ 2,5 s, CLS ≤ 0,05.
- [ ] Pirmas pradžios vaizdas statinis (LCP); WebGL perima tik po įkėlimo. Pradžios JS ≤ 60 KB suspausto.
- [ ] Nėra horizontalios slinkties ir uždengto turinio: 320, 360, 390, 768, 1024, 1440, 1920, 2560 px; stačiai ir gulsčiai.
- [ ] Chromium, Firefox, WebKit, „iPhone“, „Android“ ir **planšetės profilis (pridėti 1 etape)**.
- [ ] Šviestuvo ir stalo pločio santykis scenoje atitinka duomenis (paklaida ≤ 1 px).
- [ ] Nė vienas laidas nekerta teksto jokiame tikrinamame plotyje.
- [ ] Pirkimas nuo pradžios iki patvirtinimo įveikiamas vien klaviatūra.
- [ ] Kaina vienoda kataloge, produkte, krepšelyje, atsiskaityme, lape ir `Offer` duomenyse.
- [ ] Demo žyma matoma poraštėje, krepšelyje ir atsiskaityme; `noindex`.
- [ ] Rankiniu būdu: viso ilgio ekranų peržiūra, tikras „iPhone“, vienas ekrano skaitytuvas. Neatlikta patikra ataskaitoje žymima „nepatikrinta“.

## Sprendimų žurnalas
- 2026-12-08 – siūloma kryptis A „Palubė“ vietoj B ir C – originalumas tiesiogiai padeda pirkti.
- 2026-12-08 – darbinis „Virš stalo“ tapo kategorija, ne pavadinimu – telpa ir kiti šviestuvai.
- 2026-12-08 – vaizdai generuojami iš produkto matmenų – tas pats daiktas visuose kadruose ir tikslus mastelis.
- 2026-12-08 – liuksai nerodomi – nėra tikrų šviesos matavimų.
- 2026-12-08 – patvirtinta koncepcija, pavadinimas ir saugykla `palube`; `basePath` = `/palube/`.
- 2026-12-08 – „Blender Cycles“ vietoj vien WebGL renderio – reikalaujama fotorealistiško viso interjero.
- 2026-12-08 – katalogas pagal nutylėjimą yra įprastas sąrašas – studija neturi trukdyti peržvelgti prekių ir kainų.
- 2026-12-08 – įtraukta maža paieška ir palyginimas iki 3; „lapas elektrikui“ tapo orientaciniu montavimo lapu.
- 2026-12-08 – „Burbulo“ laikiklis dviejų spalvų (vyšninė, grafito); šviesa papildyta 4000 K.
