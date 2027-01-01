# Technologia i asety

Z czego i jak zbudowany jest model. Nowe miejsca robić tym samym sposobem. Gdy technika się zmieni albo dojdzie nowy zasób, poprawić ten plik.
Co jest zrobione i co dalej: [PLAN.md](PLAN.md). Szczegóły o źródłach: [README.md](README.md).

## Standard grafiki (ustalenie właściciela, 31.12.2026)

Przeglądarka i three.js (WebGL), telefony i komputery, styl realistyczny, historyczny model Pułtuska.
Pracujemy na wzorcu: jeden obiekt dopracowany, porównanie wyglądu i szybkości przed i po, dopiero potem przeniesienie na następne.

| Technika | Decyzja | Jak stosujemy |
|---|---|---|
| Wzorcowy asset | **Tak** | Zrobiony: biały dom przy Rynku, `miasto/dom.js`. Przeniesione na wnętrze bazyliki, `miasto/kolegiata-materialy.js`. |
| Mapy PBR (barwa, wypukłości, chropowatość, metaliczność) | **Tak, z bliska** | Funkcja `faktura()` z `miasto/dom.js` liczy mapy w przeglądarce, bez nowych plików; `mapy()` robi je z dowolnej tablicy wysokości (cegła, drewno, płótno). Dla cegły, bruku, drewna, tynku i wnętrz; nie na każdym dalekim domu. |
| Geometria zamiast płaskiego zdjęcia | **Tak** | Wnęki okienne, ramy, gzymsy, balkony w bryle. Wzorcowy dom to ok. 5 tys. trójkątów. |
| Gęstość 5,12–10,24 px/cm na elewacjach | **Nie** | Jedna elewacja 10 × 8 m to ponad 100 MB pamięci grafiki. Zamiast tego powtarzalna faktura. |
| Prostsze wersje dalekich obiektów (LOD) | **Może** | Dziś mają je samochody (`auta.js`) i nagrobki (`krzyz.js`: kafle 80 m, znikają powyżej 450 m). Dla domów najpierw zmierzyć, co spowalnia. |
| Clustered deferred, visibility buffer | **Nie** | Za duża przebudowa; mamy mało świateł. |
| Unreal Engine | **Nie do tej strony** | Strona ma działać z linku na telefonie. Unreal wymaga osobnego programu albo płatnego serwera przesyłającego obraz. Ewentualnie osobno: film lub stanowisko w muzeum. |
| WebGPU | **Na razie nie** | Ryzyko na starszych telefonach, zysk niezmierzony. |
| Latarnie i inne drobne obiekty | **Według zdjęć z Pułtuska** | Bez wymyślonych wzorów. |

Piwnice pod Wzgórzem Abrahama są zrobione w tym standardzie. Kamienic w pierzejach Rynku na razie nie przerabiamy (późniejsza decyzja właściciela).
Płynność na prawdziwych telefonach nadal niesprawdzona; potrzebna osoba z telefonem: jaki model i gdzie się przycina.

## Wzorzec wnętrz (od 31.12.2026)

Ustalenie właściciela: tak robimy następne wnętrza.

**Wzór układu i łączenia siatek: `miasto/sale.js`** (kino „Narew” i synagoga). **Wzór materiałów: `miasto/dom.js` i `miasto/kolegiata-materialy.js`**. W `sale.js` synagoga ma już mapy wypukłości i chropowatości (funkcja `pbr`), kino ma prostsze materiały.
**Wzór podziemi i nieregularnych wnętrz: `miasto/piwnice.js`**: rzut z prostych kształtów (`miasto/rzut.js`), nierówne mury, cegła z funkcji `mur()` (w `miasto/dom.js`), wszystko w 7–8 rysowaniach na klatkę.

1. **Bez gotowych modeli 3D.** Kształty powstają w kodzie (three.js: pudła, walce, bryły z obrysu z wyciętymi otworami). Wzorem są zdjęcia i plany z Dysku.
2. **Tekstury rysowane w kodzie** (canvas): drewno, tynk, kamień łamany, okładzina. Układane w metrach, więc skala wszędzie się zgadza. Bez pobierania plików. W nowych wnętrzach dodać mapy wypukłości i chropowatości z `faktura()`.
3. **Materiały reagujące na światło** (`MeshStandardMaterial`): każdy ma swój połysk. Lampy, ekran i okna świecą same (`MeshBasicMaterial`).
4. **Mało lamp**: najwyżej ok. 5–6 punktowych i jedno światło ogólne, bez cieni. Gdy opraw jest więcej (piwnice: 19), świeci naraz 5 najbliższych, a światło odbite i zacienienie kątów liczymy raz przy wejściu i zapisujemy w siatce (`aSw`).
5. **Łączenie siatek**: nieruchome elementy w jedną siatkę na materiał, powtarzalne (fotele) jako kopie (`InstancedMesh`). W sali kina zmierzono 20 rysowań na klatkę.
6. **Osobny plik**, pobierany dopiero przy wejściu (`import()` w funkcji `wejdz`), zwalniany z pamięci przy wyjściu.
7. **Pewność**: co jest ze zdjęć, a co jest hipotezą, zapisać w nagłówku pliku, w opisie na ekranie i w `miasto/karty.js`.

Wieża i dzwonnica działają inaczej: wnętrze jest dostawione do sceny miasta, bo przez okna widać prawdziwe miasto (`miasto/wieza.js`, `miasto/dzwonnica.js`).
Nowa sala w osobnym pliku: `miasto/poczekalnia.js` (dworzec) podaje do `sala()` z `sale.js` własną funkcję budującą, więc chodzenie, plan i łączenie siatek są wspólne. `punkty` to żółte miejsca zdjęć na planie. Gdy sala ma piętro, `poziom(x, z, h)` i `dostep(x, z, h)` dostają też wysokość, na której się stoi (wzór: schody i dyspozytornia dworca).

### Co zwraca moduł wnętrza

`scena`, `kam`, `st` (pozycja: `x`, `y`, `yaw`, `pit`), `ruch(dt, przód, bok, kołysanie)`, `wolne(x, y)`, `plan(canvas)`, `koniec()`, `zamknij()`, `tytul`, `tekst`.
Dodatkowo, gdy potrzebne: `gdzie` (tytuł zależny od miejsca), `przycisk` (`{ opis, klik }`, np. „Puść film”), `zblizenie`, `zdjecieTu()` (numer zdjęcia z galerii dla miejsca, w którym się stoi, albo `null`; pokazuje przycisk „Zdjęcie stąd”).

### Gdzie podpiąć nowe wnętrze

- `miasto/miasto.js`: `wejdz` (wybór pliku), `wpuszcza` (w których latach można wejść), lista `?wejdz=`, odgłos kroków.
- `miasto/epoki.js`: miejsce w `MIEJSCA` z polem `wejscie`.
- Link do miejsca powstaje sam (`adres` w `miasto/miasto.js`): `?widok=<klucz>#<rok>` i `?wejdz=<klucz>#<rok>`. Pole `zdj` w `MIEJSCA` wskazuje zdjęcie, od którego zacząć galerię.
- `miasto/karty.js` (daty i pewność), `miasto/nowe.js` (wpis „Co nowego”), `PLAN.md` (dziennik).

## Zdjęcia przy miejscach (obowiązkowe)

Ustalenie właściciela (31.12.2026): **przy każdym nowym lub przerabianym miejscu można obejrzeć zdjęcia**. Nie trzeba o tym przypominać; bez tego praca nie jest skończona.

1. Wybrać z Dysku zdjęcia, na których wzorowany jest model (dawne i dzisiejsze, także rysunki). Bez prywatnych zdjęć z rozpoznawalnymi osobami, zwłaszcza dziećmi.
2. Zapisać je jako `miasto/foto/stare/<nazwa>.jpg`, najwyżej 1400 px.
3. Dopisać w `miasto/data/stare.json`: `i` (plik), `t` (podpis z rokiem), `a` (autor lub źródło), `k` (klucz miejsca), `o` (odnośnik, jeśli znany). Gdy autor nieznany, napisać to wprost.
4. W `MIEJSCA` (`miasto/epoki.js`) dodać `gal: 'stare:<klucz>'`. Pojawi się przycisk „Zobacz zdjęcia”, a zdjęcia trafią też do albumu miasta.
5. We wnętrzu działa przycisk „Zdjęcia”; gdy znane jest miejsce aparatu, dodać `zdjecieTu()`.
6. Gdy zdjęć brak, zapisać to w `PLAN.md` i poprosić o nie właściciela.

## Budynki z zewnątrz

- **Zwykłe domy**: obrysy z `miasto/data/city.json`, bryły składa `Zbior` z `miasto/bryly.js`, jeden bufor na materiał.
- **Ważne budynki**: osobny plik z bryłą według zdjęć. Wzory: `kino.js`, `synagoga.js`, `dworzec.js` (całe budynki; dworzec: skośne przeszklenia, płytki ceramiczne z wypukłościami, dach o zmiennym spadku), `mury.js` (baszta: półokrągłe lico z gładkim cieniowaniem, nisze i szczeliny na wylot, cegła gotycka `mur_cegla`), `ratusz-bryla.js`, `kolegiata-bryla.js` (detale na istniejącej bryle). Okna mają głębokość, ramy i parapety zamiast płaskiego zdjęcia.
- **Materiały budynków z osobnych plików**: `miasto/faktury.js`. `material(rodzaj, kolor)` daje tynk, kamień, metal, granit, drewno albo szkło z mapami (także zacieki i śnieg), `deski()` liczy drewno ze słojami, a `zloz()` łączy kształty w jedną siatkę na kolor i układa faktury w metrach. Użyte w `synagoga.js`, `kotlarska.js` (pomnik), `dworzec.js` i `pergola.js`.
- **Mosty**: wzór `miasto/mosty.js` (balustrada z prętów, słupki, podpory) na punkcie pomostu `P(t, s, h)` z `miasto/miasto.js`.
- **Kościoły**: narzędzia w `miasto/kosciol.js`, wzory `jozef.js`, `piotr.js` i `archiwum.js`, zamek: `zamek-dzis.js`, szpital z basztą: `szpital.js` (cegła gotycka rysowana w kodzie, skarpy). Mur robić przez `lico`, otwory przez `wneka` (prawdziwa głębia), a gdy bryła jest szersza niż obrys z mapy, wyeksportować `OBRYSY` dla spaceru. Układ wzdłuż osi kościoła (`XY(s, t)`), ściany od punktu do punktu, szczyt z wypukłych płyt według zdjęcia, dach z blachy z własnym układem faktury.
- **Okrągłe bryły, dachówka, bramka**: wzór w `miasto/kaplica.js` (pierścienie i płaskie ściany, połacie z własnym układem faktury dachówki).
- **Pergola, murki, pnącza**: wzór w `miasto/pergola.js`. Oś z prostej i łuku (`punkt(t, d)`), łamany kamień jako pudła z nierówno wypchniętymi wierzchołkami, liście to płaszczyzny z wycinaną teksturą rysowaną w kodzie, w jednej siatce. Filary, murek i ławki zatrzymują pieszego (`wPergoli`).
- **Rzeźba siedzącej postaci**: wzór `laweczka()` w `miasto/fontanna.js`: miękkie bryły wzdłuż łamanej z promieniem w każdym punkcie (`rura`), fałdy jako drobne falowanie, gitara z obrysu; porównywać render ze zdjęciem.
- Obrys budynku zostaje na liście `wid`, żeby działały kolizje w spacerze.
- Punkt mapy (x, y) to w scenie (x, wysokość, −y); wysokość terenu daje `H(x, y)`.
- Plik wczytywany od razu dopisać do `modulepreload` w `index.html`.

## Asety w repozytorium

| Co | Gdzie | Skąd i prawa |
|---|---|---|
| Silnik 3D three.js | `miasto/vendor/` | MIT |
| Tekstury: asfalt, cegła, bruk, ziemia, trawa, tynk, dachówka, gruz, gont, śnieg, drewno | `miasto/tex/*_d.webp` (barwa), `*_n.webp` (wypukłości) | Poly Haven, CC0 |
| Nieba: lato, zima, pożar | `miasto/sky/` | Poly Haven, CC0 |
| Elewacje domów z 2026 r. | `miasto/tex/fasady*.jpg` (`m` = telefon), `data/fasady.json` | zdjęcia Mapillary, CC BY-SA 4.0 |
| Kula ognia 1868 | `miasto/tex/bolid.jpg` | własne, `narzedzia/bolid_blender.py` |
| Obrysy domów, ulice, drzewa | `miasto/data/city.json` | OpenStreetMap, ODbL |
| Pas na północ (cmentarz) | `tools/dolacz_polnoc.py` | OpenStreetMap i NMT GUGiK; dopisuje bez zmiany reszty |
| Rzeźba terenu | `miasto/data/terrain.bin` | pomiar GUGiK, tło Terrain Tiles |
| Zdjęcia historyczne | `miasto/foto/`, opisy w `miasto/data/*.json` | różne; część praw niepotwierdzona |
| Czcionka Sofia Sans | `miasto/fonts/` | OFL |
| Dźwięki | brak plików, liczone w kodzie (`kroki.js`, `meteoryt.js`) | własne |

**Materiały z Dysku Google** (zdjęcia, plany, opisy) są wzorem do modelowania. Do repozytorium, które jest publiczne, trafiają tylko celowo, z zapisanym źródłem i stanem praw.

## Sprawdzanie

1. `python3 -m http.server`, potem np. `index.html?wejdz=kino#2026`, `?wejdz=synagoga#1914`, `?widok=kino#1979`.
2. W konsoli `__m` daje dostęp do sceny; `__m.gl.info.render` pokazuje liczbę rysowań na klatkę.
3. Przejść całe wnętrze, sprawdzić ściany i sprzęty, wyjście, lata graniczne i mały ekran (390 × 700). Porównać ze zdjęciem.

## Ustalanie miejsca ze zdjęcia

1. Granica działki z Geoportalu (konektor) przeliczona na model: x = (dł. − 21,0915) · 111320 · cos 52,705°, y = (szer. − 52,705) · 111270.
2. Na zdjęciu znaleźć 3–4 punkty o znanym miejscu (krawędzie baszty, narożnik płotu, koniec muru), policzyć kamerę metodą najmniejszych kwadratów, a z wysokości obiektu jego odległość.
3. Sprawdzić widok modelu z policzonej kamery obok zdjęcia. Tak ustalono popiersie Gomulickiego.
4. Gdy widać dużo punktów na płaskim ziemi (zdjęcie z lotu ptaka), wystarczy przekształcenie płaszczyzny (homografia) z kilkunastu znanych punktów. Tak ustalono pergolę i latarnie przy dworcu; błąd na punktach znanych ok. 0,5 m.
