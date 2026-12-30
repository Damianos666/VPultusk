# Elewacje i ulice 2026 ze zdjęć Mapillary

Skrypty, którymi powstały `miasto/tex/fasady*.jpg`, `miasto/data/fasady.json` i `miasto/data/ulica.json`, razem z użytymi zdjęciami.
Strona ich nie potrzebuje; `.vercelignore` wyłącza ten folder z publikacji.

**Zdjęcia:** `i/<id>.jpg`, 1334 klatki z lat 2020–2025, autorzy: kietlak (1168), Apirnus (124), grzegorzgj (42), © autorzy, przez [Mapillary](https://www.mapillary.com/), licencja [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Autor, data i położenie każdej klatki są w `sel.json`, a sama klatka pod adresem `https://www.mapillary.com/app/?pKey=<id>`. Materiały pochodne (`m/`, `moz/`, atlasy) mają tę samą licencję.

## Odtworzenie elewacji

Uruchamiaj w tym folderze. Potrzebne: Python 3 z `numpy`, `scipy`, `matplotlib`, `opencv-python`; do porównań także Node z `playwright`.

```sh
python3 tex.py 0 && python3 tex.py 1     # wycina ściany opisane w opis.txt i opis1.txt
python3 rat.py                           # ratusz
python3 atlas.py tex0r.pkl tex1.pkl      # atlas i fasady.json
python3 pasy.py                          # linie osiowe i przejścia w ulica.json
```

Porównanie zdjęcia z modelem: w katalogu głównym `python3 -m http.server 8123`, potem tutaj `python3 por.py nazwa <id klatki> …`. Wynik: `wynik/por_nazwa.jpg`.

## Dodanie domu

1. `python3 ark.py 0` (Stare Miasto) i `python3 ark.py 1` (sąsiednie ulice) tworzą arkusze z podglądem ścian i siatką.
2. Dopisz do `opis1.txt` wiersz `ściana okap : arkusz x0 x1 y_ziemi y_okapu [ta tb] ; …`.
3. Powtórz kroki z poprzedniego rozdziału.

## Pliki

| Plik | Zawartość |
|---|---|
| `i/`, `m/` | zdjęcia i maski segmentacji (co jest ścianą, autem, drzewem) |
| `moz/` | mozaiki całych pierzei użyte w opisach |
| `sel.json`, `cechy.json` | metadane zdjęć; obiekty rozpoznane przez Mapillary (latarnie, przejścia) |
| `poz2.json` | poprawione położenia i kierunki 1156 klatek |
| `opis.txt`, `opis1.txt` | ręczne opisy ścian |
| `g2.py` | wspólna geometria kamer i ścian |
| `ulica.py`, potem `plac.py`, potem `pasy.py` | `ulica.json`; zachowaj tę kolejność |
| `spis.py`, `pob.py`, `det.py`, `mas.py` | pobranie nowych danych |
| `icp*.py`, `vp.py`, `fuz.py`, `f2.py` | dopasowanie kamer i składanie mozaik |

Pobieranie nowych danych wymaga własnego klucza API Mapillary w nagłówku `Authorization: OAuth …`. Skrypty go nie zawierają: w sesji, w której powstały, dodawało go pośredniczące proxy. Nie zapisuj klucza w repozytorium.
Duże pliki pośrednie (surowe detekcje, chmury punktów, pełne mozaiki `s/`) nie są zapisane; odtwarzają je skrypty pobierające i dopasowujące.
