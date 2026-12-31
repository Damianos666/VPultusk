# Wirtualny Pułtusk 1657–2026

Strona statyczna, bez kroku budowania. Wymaga serwera HTTP (moduły JS i pliki danych),
np. `python3 -m http.server`, potem `http://localhost:8000/index.html`.

- **Z góry**: obracanie i przybliżanie, etykiety zabytków otwierają opis.
- **Spacer**: poziom oczu; gałka i palec na telefonie, WASD i mysz na komputerze.
- **Stare zdjęcia** (w każdym roku): zdjęcia cerkwi, trzy z lat 30. i pięć powojennych z rynku nałożone na model z tego samego miejsca;
  przyciski „Wtedy (zdjęcie) / Dziś (model)” i suwak przełączają ten sam kadr; suwak przechodzi
  od zdjęcia do modelu, a zmiana roku pokazuje ten sam kadr w innej epoce.
- **Co jest pewne?**: koloruje budynki według wiarygodności.
- Adres zapamiętuje rok (`index.html#1945`); `?widok=spacer` lub `?widok=zamek` ustawia kamerę
  (`wieza`, `kolegiata`, `zamek`, `kaplica`, `piotr`, `jozef`), a `index.html?widok=foto0#1939` otwiera pierwsze stare zdjęcie (kolejne: `foto1`, `foto2`; cerkiew: `foto3#1914`, `foto4#1914`).

### Co jest prawdziwe, a co przybliżone

- Obrysy budynków, ulice i rzeka: dzisiejsze OpenStreetMap. Rzeźba terenu: pomiar lotniczy GUGiK z 2025 r. (NMT 1 m, uśredniony do siatki 8 m, `tools/teren_nmt.py`); koryto Narwi i tło z modelu wysokości Terrarium.
- W 2026 roku liczba pięter, kolory ścian, lukarny i kolor dachu 82 domów są odczytane na oko ze zdjęć Mapillary.
  ratusz i 113 innych domów na Starym Mieście i przy sąsiednich ulicach ma elewacje wycięte z tych zdjęć (głównie 2022 r., część 2024 i 2025); osie jezdni i przejścia dla pieszych stoją w miejscach rozpoznanych przez Mapillary, a ich rysunek jest umowny; dwie niesfotografowane ściany ratusza powtarzają układ widocznych; miejsca zasłonięte przez auta i drzewa uzupełniono
  z sąsiednich fragmentów, a ściany bez zdjęcia są rysowane.
- Nawierzchnie w 2026 roku: chodniki pod pierzejami, krawężniki, jezdnie z kostki i kocie łby na środku rynku ułożono według zdjęć Mapillary
  i osi ulic z OSM. Chodnik ma w modelu około 3–4 m; kształt pojedynczych kostek jest umowny.
- Część latarni, słupów, ławek, koszy, słupków i drzew stoi w miejscach odczytanych z Mapillary, reszta wzdłuż krawężników rynku jest rozstawiona co stały odstęp.
- Pozostałe wysokości budynków i kształty dachów są oszacowane, nie zmierzone.
- Położenie aparatu na starych zdjęciach obliczono z widocznych na nich zabytków, więc kadr zgadza się w przybliżeniu.
- Cerkiew św. Trójcy (1905–1925, rok 1914 w modelu): miejsce to orientacyjne współrzędne Wzgórza Abrahama, proporcje odczytano ze zdjęcia od południa,
  a wymiary w metrach, barwy i ustawienie względem stron świata są przypuszczalne.
- Wieżę, remizę, dzwonnicę, basztę i most Świętojański odtworzono według zdjęć i pocztówek z lat ok. 1910–1936 oraz współczesnych;
  wymiary odczytano ze zdjęć, a ich barwy w dawnych epokach są przypuszczeniem (zdjęcia są czarno-białe).
- Zabytki odtworzono z opisów i zdjęć w uproszczonej bryle; ich losy w kolejnych latach pochodzą ze źródeł podanych na stronie.
- Zwykłe domy w dawnych epokach to **schemat**: zgadza się skala (np. około 85% zniszczeń w 1945),
  ale nie to, który konkretny dom stał, był drewniany albo spłonął. Pozostałe kolory elewacji, stragany, auta,
  dawne latarnie, większość drzew i przebieg murów miejskich też są umowne.

### Pliki

- `TECHNOLOGIA.md`: jak budujemy wnętrza i budynki oraz lista asetów.
- `miasto/epoki.js`: teksty, lata, źródła, ustawienia epok. Tu dodaje się nowy rok.
- `miasto/bryly.js`: geometria i zabytki; `miasto/miasto.js`: scena, sterowanie, interfejs.
- `miasto/dzwonnica-bryla.js`: dzwonnica z zewnątrz w 2026 r.
- `miasto/kolegiata-bryla.js`: okna i detale bazyliki z zewnątrz w 2026 r.
- `miasto/kolegiata-materialy.js`: materiały wnętrza bazyliki.
- `miasto/zamek-bryla.js`: Dom Polonii i kaplica w 2026 r.
- `miasto/ratusz-bryla.js`: ratusz i wieża w 2026 r.
- `miasto/dom.js`: wzorcowy dom przy Rynku (ściany w bryle i ich materiały zamiast płaskiego zdjęcia).
- `miasto/data/elewacje.json`: domy odczytane ze zdjęć (tabela źródłowa: `tools/elewacje.txt`).
- `miasto/data/fasady.json`, `miasto/tex/fasady*.jpg`: elewacje ze zdjęć (wersja `m` jest dla telefonów).
- `miasto/data/ulica.json`: nawierzchnie, krawężniki, latarnie, drzewa, auta i mała architektura z 2026 roku.
- `miasto/data/zdjecia.json`, `miasto/foto/`: stare zdjęcia, ich rok (`rok`) i położenie aparatu.
- `miasto/data/jezdnia.json`: punkty na jezdni, na których nie stawia się drzew ani latarni.
- `tools/mapillary/`: zdjęcia Mapillary i skrypty, którymi powstały elewacje i ulice 2026 (opis w `tools/mapillary/README.md`).
- `tools/build_data.py <katalog>`: tworzy `miasto/data/` z wycinków OSM (`osm.xml`, `east.xml`) i kafli `t_X_Y.png`.

### Licencje

Zdjęcia `wieza`, `kolegiata` i `rynek` w `miasto/foto/`: domena publiczna, Wikimedia Commons (zmniejszone i przycięte; odnośnik przy każdym zdjęciu
na stronie). `cerkiew.jpg` (pocztówka, autor i pochodzenie skanu nieustalone) i `cerkiew-ulica.jpg` (J.F. Lehmanns Verlag, 1914–1918,
Muzeum Narodowe w Warszawie DI 39744; w opisie muzeum „Wszystkie prawa zastrzeżone”): status praw do sprawdzenia przed publikacją.
`wieza-kolor`, `rynek-kolor`, `fontanna`, `fontanna-dzieci`, `chodnik`: skany z grupy na Facebooku, autorzy i prawa nieustalone. `elewacje.json`, `jezdnia.json`, `fasady.json`, `ulica.json` i `tex/fasady*.jpg` powstały na podstawie zdjęć Mapillary (autorzy: kietlak, Apirnus, grzegorzgj), CC BY-SA 4.0.
Dane mapy © współtwórcy OpenStreetMap (ODbL). Wysokości: Terrain Tiles (Mapzen/Tilezen).
Tekstury i nieba: Poly Haven (CC0). three.js (MIT). Sofia Sans (OFL).

## Ładowanie
Najpierw pojawia się miasto z małą panoramą nieba i elewacjami rysowanymi. Pełne niebo HDR, zdjęcia elewacji i sąsiednie
epoki dogrywają się w tle. `sw.js` trzyma pliki w pamięci przeglądarki, więc kolejne wejście jest szybsze i działa bez sieci
dla tego, co było już pobrane.

## Osada (XIII w.)
`miasto/osada.js`: chaty, ulice, wał i most przerysowane z rys. 3 artykułu K. Koszewski i in., „Digital Method for Verifying
Archaeological Hypotheses”, SDH 1(2), 2017, doi:10.14434/sdh.v1i2.23412, dopasowane do rzutu z Muzeum Regionalnego
(rysunków w repozytorium nie ma). Wysokości, dachy i palisada to hipoteza. Stan prac: [PLAN.md](PLAN.md).

## Meteoryt (1868)

`miasto/meteoryt.js`: nocne niebo, scena filmowa z dźwiękiem liczonym w przeglądarce i schemat obszaru spadku.
Klatki kuli ognia (`miasto/tex/bolid.jpg`) renderuje `narzedzia/bolid_blender.py` (`pip install bpy pillow`).
