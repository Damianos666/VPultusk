# AR — stary Pułtusk na tle dzisiejszego miasta (MVP)

W repozytorium są dwie strony:

- `index.html`: aparat AR, stare zdjęcie nałożone na obraz z kamery (opis niżej),
- `miasto.html`: wirtualny Pułtusk w 3D w siedmiu latach (1657, 1806, 1875, 1939, 1945, 1979, 2026).

## Miasto 3D (`miasto.html`)

Strona statyczna, bez kroku budowania. Wymaga serwera HTTP (moduły JS i pliki danych),
np. `python3 -m http.server`, potem `http://localhost:8000/miasto.html`.

- **Z góry**: obracanie i przybliżanie, etykiety zabytków otwierają opis.
- **Spacer**: poziom oczu; gałka i palec na telefonie, WASD i mysz na komputerze.
- **Stare zdjęcia** (rok 1939): trzy zdjęcia z lat 30. nałożone na model z tego samego miejsca; suwak przechodzi
  od zdjęcia do modelu, a zmiana roku pokazuje ten sam kadr w innej epoce.
- **Co jest pewne?**: koloruje budynki według wiarygodności.
- Adres zapamiętuje rok (`miasto.html#1945`); `?widok=spacer` lub `?widok=zamek` ustawia kamerę
  (`wieza`, `kolegiata`, `zamek`, `kaplica`, `piotr`, `jozef`), a `miasto.html?widok=foto0#1939` otwiera pierwsze stare zdjęcie (kolejne: `foto1`, `foto2`).

### Co jest prawdziwe, a co przybliżone

- Obrysy budynków, ulice i rzeka: dzisiejsze OpenStreetMap. Rzeźba terenu: model wysokości Terrarium.
- W 2026 roku liczba pięter, kolory ścian, lukarny i kolor dachu 82 domów są odczytane na oko ze zdjęć Mapillary.
  ratusz i 113 innych domów na Starym Mieście i przy sąsiednich ulicach ma elewacje wycięte z tych zdjęć (głównie 2022 r., część 2024 i 2025); osie jezdni i przejścia dla pieszych stoją w miejscach rozpoznanych przez Mapillary, a ich rysunek jest umowny; dwie niesfotografowane ściany ratusza powtarzają układ widocznych; miejsca zasłonięte przez auta i drzewa uzupełniono
  z sąsiednich fragmentów, a ściany bez zdjęcia są rysowane.
- Nawierzchnie w 2026 roku: chodniki pod pierzejami, krawężniki, jezdnie z kostki i kocie łby na środku rynku ułożono według zdjęć Mapillary
  i osi ulic z OSM. Chodnik ma w modelu około 3–4 m; kształt pojedynczych kostek jest umowny.
- Część latarni, słupów, ławek, koszy, słupków i drzew stoi w miejscach odczytanych z Mapillary, reszta wzdłuż krawężników rynku jest rozstawiona co stały odstęp.
- Pozostałe wysokości budynków i kształty dachów są oszacowane, nie zmierzone.
- Położenie aparatu na starych zdjęciach obliczono z widocznych na nich zabytków, więc kadr zgadza się w przybliżeniu.
- Wieżę, remizę, dzwonnicę, basztę i most Świętojański odtworzono według zdjęć i pocztówek z lat ok. 1910–1936 oraz współczesnych;
  wymiary odczytano ze zdjęć, a ich barwy w dawnych epokach są przypuszczeniem (zdjęcia są czarno-białe).
- Zabytki odtworzono z opisów i zdjęć w uproszczonej bryle; ich losy w kolejnych latach pochodzą ze źródeł podanych na stronie.
- Zwykłe domy w dawnych epokach to **schemat**: zgadza się skala (np. około 85% zniszczeń w 1945),
  ale nie to, który konkretny dom stał, był drewniany albo spłonął. Pozostałe kolory elewacji, stragany, auta,
  dawne latarnie, większość drzew i przebieg murów miejskich też są umowne.

### Pliki

- `miasto/epoki.js`: teksty, lata, źródła, ustawienia epok. Tu dodaje się nowy rok.
- `miasto/bryly.js`: geometria i zabytki; `miasto/miasto.js`: scena, sterowanie, interfejs.
- `miasto/data/elewacje.json`: domy odczytane ze zdjęć (tabela źródłowa: `tools/elewacje.txt`).
- `miasto/data/fasady.json`, `miasto/tex/fasady*.jpg`: elewacje ze zdjęć (wersja `m` jest dla telefonów).
- `miasto/data/ulica.json`: nawierzchnie, krawężniki, latarnie, drzewa, auta i mała architektura z 2026 roku.
- `miasto/data/zdjecia.json`, `miasto/foto/`: stare zdjęcia, ich rok (`rok`) i położenie aparatu.
- `miasto/data/jezdnia.json`: punkty na jezdni, na których nie stawia się drzew ani latarni.
- `tools/mapillary/`: zdjęcia Mapillary i skrypty, którymi powstały elewacje i ulice 2026 (opis w `tools/mapillary/README.md`).
- `tools/build_data.py <katalog>`: tworzy `miasto/data/` z wycinków OSM (`osm.xml`, `east.xml`) i kafli `t_X_Y.png`.

### Licencje

Stare zdjęcia w `miasto/foto/`: domena publiczna, Wikimedia Commons (zmniejszone i przycięte; odnośnik przy każdym zdjęciu
na stronie). `elewacje.json`, `jezdnia.json`, `fasady.json`, `ulica.json` i `tex/fasady*.jpg` powstały na podstawie zdjęć Mapillary (autorzy: kietlak, Apirnus, grzegorzgj), CC BY-SA 4.0.
Dane mapy © współtwórcy OpenStreetMap (ODbL). Wysokości: Terrain Tiles (Mapzen/Tilezen).
Tekstury i nieba: Poly Haven (CC0). three.js (MIT). Sofia Sans (OFL).

# Aparat AR

Prosta aplikacja webowa (bez instalacji, bez build stepu) do jak najdokładniejszego
nałożenia jednego archiwalnego zdjęcia na obraz z kamery telefonu/laptopa.

## Jak to działa

1. Otwórz `index.html` w przeglądarce (najlepiej na telefonie, z dostępem do kamery
   tylnej — wymagane HTTPS lub `localhost`).
2. Wybierz plik ze starym zdjęciem Pułtuska (przycisk „Zdjęcie”).
3. Stań w miejscu, z którego zdjęcie było prawdopodobnie zrobione, i przeciągnij
   4 czerwone punkty (rogi zdjęcia) tak, aby charakterystyczne elementy budynków
   na starym zdjęciu pokryły się z tymi samymi elementami widocznymi dziś przez kamerę.
4. Suwakiem „Przezroczystość” możesz płynnie porównywać wtedy/teraz.
5. „Zapisz dopasowanie” zapamiętuje ustawione punkty w przeglądarce (localStorage),
   pod nazwą pliku — przy ponownym wybraniu tego samego zdjęcia wczytają się automatycznie
   albo przez przycisk „Wczytaj zapisane”.

## Dlaczego tak dokładnie

Dopasowanie nie jest zwykłym przesunięciem/skalowaniem — to pełna transformacja
projekcyjna (homografia) między czterema rogami zdjęcia a dowolnym czworokątem
wskazanym na żywym obrazie z kamery (CSS `matrix3d`). Dzięki temu zdjęcie
poprawnie „siada" na perspektywę dzisiejszej ulicy, nawet jeśli było robione
pod kątem.

## Ograniczenia tego MVP

- Dopasowanie jest zapisywane **lokalnie w przeglądarce** (localStorage) —
  inne osoby wchodzące na stronę go nie zobaczą. To świadomy zakres MVP:
  najpierw dopracowujemy dokładność samego nakładania dla jednego zdjęcia.
  Współdzielenie dopasowań między użytkownikami (np. przez GPS/kompas + bazę
  danych) to kolejny krok.
- Brak automatycznego rozpoznawania obrazu — dopasowanie jest ręczne, ale
  za to maksymalnie precyzyjne.
- Cyfrowy zoom kamery („Kamera +/−”) to tylko przybliżenie kadru, nie zastępuje
  prawdziwego zoomu optycznego telefonu.
