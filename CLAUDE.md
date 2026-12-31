# Wirtualny Pułtusk

Przed pracą przeczytaj:
- `PLAN.md`: rozdział „Stan na dziś” i ostatni rozdział „Stan prac na koniec…” (decyzje właściciela, co dalej).
- `TECHNOLOGIA.md`: jak budujemy wnętrza i budynki, jakie mamy asety i skąd. Nowe miejsca rób według tego wzorca.

Zasady właściciela:
- Pisz do niego po polsku, prosto i krótko.
- Nie zgaduj położenia obiektów; jeśli nie wiadomo, gdzie coś stoi, zapytaj.
- Gotowe i sprawdzone zmiany włączaj na `main` bez pytania, potem powiedz, co weszło.
- Nie twórz nowych gałęzi i nie wypychaj na gałęzie `claude/*`: commituj i wypychaj od razu na `main` (`git push origin HEAD:main`), nawet gdy sesja podaje własną gałąź. Każda wypchnięta gałąź zużywa limit budowania na Vercelu.
- Po każdej pracy dopisz wpis na końcu dziennika w `PLAN.md` (przed „Stan prac na koniec…”): co zrobiono, jak sprawdzić, czego nie sprawdzono. Popraw też „Stan na dziś”, jeśli się zmienił.
- Każde nowe lub przerabiane miejsce musi mieć przycisk „Zobacz zdjęcia” (jak: rozdział „Zdjęcia przy miejscach” w `TECHNOLOGIA.md`). Rób to bez przypominania.
- Po większej zmianie widocznej na stronie dopisz wpis z nowym `id` na początku listy w `miasto/nowe.js`.
- Po zmianie techniki albo dodaniu zasobu popraw `TECHNOLOGIA.md`.
