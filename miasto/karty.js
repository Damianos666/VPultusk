// Karty obiektów: kiedy co się działo i skąd wiemy, jak coś wygląda.
// Klucz = identyfikator miejsca z MIEJSCA (stały, nie zmieniać). Litery wg skali w PLAN.md.
// Oceny nadane na podstawie tego, z czego zbudowano model; do sprawdzenia przez właściciela i muzeum.
export const SKALA = { A: 'dokument, zdjęcie lub wykopaliska', B: 'kilka zgodnych źródeł', C: 'analogia do podobnego obiektu', D: 'hipoteza do sprawdzenia', E: 'wizja artystyczna' };

export const KARTY = {
  mury: {
    os: [['1508 – lata 40. XVI w.', 'budowa muru z bramami i basztami'], ['pocz. XVII w.', 'rozbiórka bramy na Benedyktyńskiej'], ['1597', 'remont'], ['XVIII w.', 'częściowa rozbiórka'], ['1818', 'ostateczna rozbiórka'], ['1960–61', 'rekonstrukcja baszty'], ['1979–80', 'wykopaliska'], ['2020', 'relikty bramy przy Świętojańskiej']],
    detale: [['A', 'Baszta: miejsce i obrys (OpenStreetMap), forma, nisze i blanki (karta zabytku z 2013 r., zdjęcia)'], ['B', 'Mur kościelny i mury od strony alejek: miejsce według granic działek 142/2 i 140/1 oraz zdjęć'], ['A', 'Cegła, kamienny fundament, wnęki z łukami (wykopaliska 1979–80)'], ['B', 'Przebieg od Benedyktyńskiej przez basztę do bramy głównej'], ['B', 'Grubość 1,4 m i wysokość 6,3 m (odcinek przy zakrystii)'], ['D', 'Odcinek południowy i jego baszta'], ['E', 'Wygląd bramy i zwieńczenie muru'], ['E', 'Położenie mozaiki w jezdni co do metra']],
  },
  wieza: {
    os: [['XV w.', 'czworoboczna dolna część'], ['XV/XVI w.', 'ośmioboczne piętra, ponad 30 m'], ['1782', 'pożar'], ['1964', 'Muzeum Regionalne']],
    detale: [['A', 'Widok wieży i remizy w 1939 r. (pocztówki z lat 1915–1936)'], ['B', 'Daty budowy i wymiary dolnej części 7,9 × 6,6 m'], ['B', 'Wnętrze: siedem kondygnacji, makiety, wąskie drewniane schody i lunety (opisy muzeum i portali)'], ['A', 'Wystrój i eksponaty w 2026 r. (zdjęcia z ostatnich lat)'], ['E', 'Rozstawienie eksponatów, bieg schodów i wielkość okien; całe wnętrze sprzed 1964 r.']],
  },
  cerkiew: {
    os: [['1903', 'kamień węgielny'], ['1905', 'poświęcenie'], ['1925', 'rozbiórka; cegła na rzeźnię']],
    detale: [['A', 'Bryła według zdjęć'], ['D', 'Wymiary oszacowane'], ['D', 'Barwy przypuszczalne']],
  },
  piwnice: {
    os: [['XVI w.', 'jezuickie magazyny żywności'], ['1996', 'badania i plan korytarzy'], ['dziś', 'trasa zwiedzania po remoncie']],
    detale: [['A', 'Plan i wysokości korytarzy (badania D. Stabrowskiej)'], ['A', 'Portal od strony parku (zdjęcia z 2025 r.)'], ['B', 'Położenie wejść w terenie (plan nałożony na mapę, kilka metrów)'], ['C', 'Wygląd wyjścia przy amfiteatrze (jak wejście)'], ['A', 'Cegła, less, skrzynia, beczki, worki i nisza (zdjęcia muzeum)'], ['D', 'Długość schodów, liczba stopni, miejsca lamp i części eksponatów'], ['E', 'Zapasy i latarnie w środku do 1939 r. (brak opisów)'], ['A', 'Wejście w latach 1945–1999 (opis z badań 1996 r.)'], ['E', 'Wygląd drzwi i lica przed 1945 r. (brak ikonografii)']],
  },
  amfiteatr: {
    os: [['lata 70.', 'ławki i mur znane ze zdjęcia'], ['dziś', 'zarośnięta ruina']],
    detale: [['A', 'Niecka i spadek widowni (pomiar terenu LiDAR)'], ['A', 'Ławki w łukach i mur (zdjęcie z lat 70.)'], ['D', 'Liczba rzędów'], ['D', 'Wygląd w latach 90.'], ['E', 'Dzisiejsza ruina (bez aktualnych zdjęć)']],
  },
  kino: {
    os: [['1979', 'powódź: woda u drzwi kina'], ['2015', 'na fasadzie baner „100 lat kina w Pułtusku”']],
    detale: [['A', 'Fasada, napis, drzwi i gabloty (zdjęcia z 1979 i 2015 r.)'], ['A', 'Obrys budynku (mapa)'], ['A', 'Wygląd foyer, sali, balkonu i foteli (zdjęcia z ostatnich lat)'], ['D', 'Wysokości, liczba miejsc i układ foyer'], ['D', 'Barwy fasady w 1979 r. (zdjęcie czarno-białe)'], ['E', 'Tył budynku, kasa, kabina projekcyjna; wnętrze w 1979 i 1995 r. (jak dziś)']],
  },
  synagoga: {
    os: [['1875', 'budowa'], ['II wojna światowa', 'zniszczona'], ['ok. 1970', 'rozbiórka']],
    detale: [['A', 'Front i okna (zdjęcia)'], ['A', 'Układ okien i drzwi od środka (zdjęcie ruiny zimą)'], ['A', 'Okna boczne w dwóch grupach po trzy (zdjęcie z ok. 1960)'], ['C', 'Długość ok. 30 m (szacunek z tego samego zdjęcia)'], ['B', 'Prosta sala bez malowideł; ławki, pulpity, stoły i szafa na zwoje (Księga pamięci Pułtuska)'], ['C', 'Babiniec nad wejściem (ślad stropu na zdjęciu ruiny)'], ['C', 'Bima pośrodku sali (jak w podobnych synagogach)'], ['B', 'Dom gminy, bejt midrasz i mykwa obok: tylko w opisie (rysunki i mapa z Księgi pamięci)'], ['D', 'Wymiary, strop i barwy'], ['E', 'Kształt sprzętów i świeczników']],
  },
  pomnikzyd: {
    os: [['1939', 'wypędzenie Żydów z Pułtuska'], ['2004', 'odsłonięcie pomnika']],
    detale: [['A', 'Kształt tablic i napisy (zdjęcie pultusk.pl)'], ['A', 'Wygląd ogrodzenia (panorama z 2014 r.)'], ['B', 'Miejsce, policzone z panoramy (ok. 3 m)'], ['D', 'Wymiary, tył ogrodzenia i zieleń']],
  },
  dworzec: {
    os: [['1973', 'otwarcie'], ['później', 'przebudowa na sklepy']],
    detale: [['A', 'Dach, przeszklenie, płytki i napisy (zdjęcia)'], ['B', 'Rzut budynku (dzisiejszy obrys) i stanowiska (zdjęcia z lotu ptaka, ok. 2 m)'], ['B', 'Okienka, słupy i ławki w poczekalni (zdjęcia z 2017 r.)'], ['A', 'Drzwi na perony, zegar i ławki od strony stanowisk (zdjęcie)'], ['B', 'Układ hali: tablica, toalety, bar, fryzjer, schody, dyspozytornia (relacja właściciela strony); okienka po prawej (zdjęcie hali)'], ['A', 'Wygląd tablicy „Rozkład odjazdów” i stojaka z tablicami kierunków (zdjęcia)'], ['D', 'Wymiary pomieszczeń, szyldy, biurko, godziny na tablicy, wnętrze w latach 90.'], ['D', 'Które sąsiednie budynki stały w latach 90.']],
  },
  pergola: {
    os: [['do 2017', 'poczekalnia przy dworcu']],
    detale: [['A', 'Filary, murek, belki i ławki (zdjęcie)'], ['B', 'Miejsce i kształt łuku (zdjęcie z lotu ptaka, ok. 1 m)'], ['D', 'Od kiedy stała, początek przy skrzydle dworca'], ['D', 'Ilość pnączy i miejsca ławek w latach 90.']],
  },
  grod: {
    os: [['XIII w.', 'drewniane chaty, moszczone ulice, wał i most'], ['1976–1985', 'wykopaliska: 17 warstw, ponad 150 obiektów']],
    detale: [['A', 'Ślady zabudowy w odkrytej części (wykopaliska)'], ['B', 'Układ osady (rekonstrukcja z 2017 r.)'], ['D', 'Chaty w nieodkrytej części wzgórza'], ['D', 'Kształt wzgórza przyjęty jak dziś']],
  },
  kolegiata: {
    os: [['XV w.', 'budowa w połowie wieku'], ['1554–1561', 'sklepienie kolebkowe'], ['1782', 'pożar'], ['1975', 'bazylika mniejsza']],
    detale: [['A', 'Kształt dzwonnicy w 1939 r. (zdjęcie sprzed 1932 r.)'], ['B', 'Daty budowy i przebudowy'], ['D', 'Zniszczenia w 1945 r.: dzwonnica ze zdjęcia, uszkodzeń kościoła nie potwierdzono']],
  },
  zamek: {
    os: [['średniowiecze', 'siedziba biskupów płockich'], ['1806', 'lazaret wojskowy'], ['1945', 'spłonął'], ['1976–1989', 'odbudowa na Dom Polonii']],
    detale: [['A', 'Dzisiejsza wieża jako współczesna dobudowa; krużganek, lukarny i brama (zdjęcia z lat 2008–2026)'], ['C', 'Wysokości, rozstaw okien, kominów i lukarn'], ['D', 'Wygląd wieży w 1657 r.']],
  },
  kaplica: {
    os: [['1538', 'konsekracja'], ['1944', 'zniszczona'], ['1946–1951', 'rekonstrukcja']],
    detale: [['B', 'Daty konsekracji, zniszczenia i rekonstrukcji'], ['A', 'Bryła od Rynku, mur i bramka (zdjęcia z lat 2008–2026)'], ['C', 'Wymiary, rozstaw pilastrów i tył od strony parku'], ['D', 'Wygląd wnętrza i kaplicy sprzed 1944 r.']],
  },
  piotr: {
    os: [['1646', 'budowa po pożarze'], ['1718', 'konsekracja'], ['1875', 'pożar, odbudowa do 1880 r.'], ['1944', 'uszkodzony; wież nie odbudowano']],
    detale: [['B', 'Daty budowy, pożarów i odbudowy'], ['A', 'Bryła z zewnątrz, jak dziś (fasada i boki ze zdjęć)'], ['C', 'Wysokości i rozstaw okien, oszacowane ze zdjęć'], ['D', 'Północna ściana i tył (przez analogię), wygląd przed 2000 r.']],
  },
  jozef: {
    os: [['XVII w.', 'kościół poreformacki'], ['zabory', 'więzienie w dawnym klasztorze']],
    detale: [['B', 'Czas budowy i funkcje'], ['A', 'Bryła, szczyt i dachy z zewnątrz, jak dziś (zdjęcia z 2026 r.)'], ['C', 'Wysokości i rozstaw okien, oszacowane ze zdjęć'], ['D', 'Ściana od strony klasztoru i wygląd przed 2000 r.']],
  },
  archiwum: {
    os: [['dawniej', 'kościół NMP, potem ewangelicki'], ['dziś', 'oddział Archiwum Państwowego']],
    detale: [['A', 'Front, szczyt i prezbiterium, jak dziś (zdjęcia z 2026 r.)'], ['C', 'Wysokości i rozstaw okien, oszacowane ze zdjęć'], ['D', 'Bok południowy (przez analogię), daty budowy i wygląd przed 2000 r.']],
  },
  szpital: {
    os: [['XVI w.', 'szpital i narożna baszta'], ['1727', 'opiekę przejmują szarytki'], ['1875', 'wielki pożar'], ['1876', 'odbudowa'], ['1980', 'koniec posługi szarytek']],
    detale: [['A', 'Obrys (mapa), front i baszta, jak dziś (zdjęcia z lat 2012–2025)'], ['B', 'Daty z publicznych opisów zabytku'], ['C', 'Wysokości, rozstaw okien i kominów'], ['D', 'Tył i boki (przez analogię), wygląd przed 2000 r.']],
  },
  krzyz: {
    os: [['1531', 'data nad wejściem']],
    detale: [['A', 'Obrys (mapa), front i południowe ramię, jak dziś (zdjęcia z 2026 r.)'], ['C', 'Wysokości i rozstaw okien, oszacowane ze zdjęć'], ['D', 'Strona północna (przez analogię), nagrobki (umowne), wygląd przed 2000 r.'], ['C', 'Miejsce dzwonnicy: ze zdjęcia i obrysu na mapie']],
  },
  dzwonnica: {
    os: [['koniec XVIII w.', 'klasycystyczna dzwonnica'], ['1958', 'powódź: na dzwonnicy jest znak poziomu wody'], ['2019', 'remont, metalowe schody']],
    detale: [['A', 'Bryła z zewnątrz (zdjęcia dawne i z ostatnich lat)'], ['A', 'Napis „A 1957 D” na dzwonie'], ['D', 'Układ i liczba dzwonów, wymiary izby i barierki'], ['D', 'Niewidoczne na zdjęciach strony wieży']],
  },
  przystan: {
    os: [['lata 70.', 'przystań i nabrzeże znane ze zdjęć'], ['dziś', 'Port Pułtusk przy Domu Polonii']],
    detale: [['B', 'Miejsce pomostów i łodzi (zdjęcie satelitarne)'], ['D', 'Od kiedy przystań ma dzisiejszy układ'], ['E', 'Wygląd łodzi, pomostów i pawilonu']],
  },
  ogrodek: {
    os: [['1939', 'stoi naprzeciw synagogi'], ['lata 60.', 'płot, drzewa i alejki na zdjęciach']],
    detale: [['A', 'Ogródek naprzeciw synagogi (potwierdził właściciel strony)'], ['A', 'Płot, drzewa i ławki (zdjęcia z lat 60.)'], ['B', 'Granica według dzisiejszych alejek'], ['D', 'Rozstawienie ławek i drzew'], ['E', 'Co stało w środku']],
  },
  gomulicki: {
    os: [['1959', 'aleja dostaje imię Gomulickiego'], ['1974', 'odsłonięcie popiersia'], ['2019', 'modernizacja bulwarów']],
    detale: [['A', 'Popiersie, cokół i napisy (zdjęcia)'], ['B', 'Miejsce popiersia (ze zdjęcia, ok. 2 m)'], ['D', 'Rozstawienie latarni i ławek'], ['E', 'Podobieństwo rzeźby i herbów: to nie skan']],
  },
  fontanna: {
    os: [['1974', 'kamienna fontanna na zdjęciach'], ['2007', 'nowa fontanna ze światłami i strumieniami'], ['2017', 'ławeczka Klenczona'], ['2022', 'modernizacja: fontanna posadzkowa z pokazami']],
    detale: [['A', 'Kamienny basen i kopiec (zdjęcia z lat 70.)'], ['A', 'Róża wiatrów i ławeczka (zdjęcia)'], ['B', 'Miejsce fontanny (wskazał właściciel strony)'], ['D', 'Ustawienie ławeczki i ław'], ['D', 'Wymiary i rozstawienie dysz'], ['E', 'Podobieństwo rzeźby: to nie skan']],
  },
  mostsw: {
    os: [['przed I wojną', 'murowany most z jednym łukiem (pocztówki)'], ['2020', 'remont mostu'], ['2025', 'zdjęcie z tablicą z nazwą']],
    detale: [['A', 'Balustrada i słupki (zdjęcia 2020, 2025)'], ['C', 'Łuk dawnego mostu (pocztówki)'], ['D', 'Wymiary i podpory']],
  },
  mostben: {
    os: [['1945', 'okolica mostu zniszczona'], ['2024', 'rozpoczęta rozbudowa']],
    detale: [['B', 'Balustrada (zdjęcie 2020)'], ['D', 'Wygląd po rozbudowie i dawny wygląd mostu']],
  },
  kladka: {
    os: [['1968', 'most wiszący na Popławy'], ['2011', 'zamknięcie starego mostu'], ['2015', 'nowa kładka']],
    detale: [['A', 'Filary, dźwigar i balustrada (zdjęcia)'], ['C', 'Liczba filarów i wysokości'], ['D', 'Wygląd mostu wiszącego (nie odtworzony)']],
  },
  nepomucen: {
    os: [['II wojna światowa', 'przedwojenna figura zniszczona'], ['2000', 'pomnik przywrócony jako wotum']],
    detale: [['A', 'Figura i cokół (zdjęcia)'], ['A', 'Przed wojną po drugiej stronie kanału (pocztówka)'], ['D', 'Dokładne dawne miejsce (nie wstawione)']],
  },
};
