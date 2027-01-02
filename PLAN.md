# Wirtualny Pułtusk | Plan rekonstrukcji miasta przez wieki

Plan, stan i dziennik projektu. Oś lat w modelu: od XIII w. do 2026 r. Funkcje opisuje [README](README.md). Materiały fotograficzne projektu pozostają na Dysku Google.

**Tysiąc lat historii jednego miasta** to robocze hasło projektu. Celem jest historyczny model 3D Pułtuska, w którym można prześledzić losy miejsc i mieszkańców.

Dziennik wykonanych prac i etapy wdrożenia są na [końcu pliku](#etapy-wdrożenia).

## Stan na dziś

Stan na 2.01.2027. **Nowy wątek zaczynać od tego rozdziału**, szczegóły są w [dzienniku](#dziennik-prac). Po większej pracy zaktualizować.
Wszystko poniżej jest na stronie (`main`); starsze dopiski „tylko na gałęzi” w dzienniku są nieaktualne.

### Co jest zrobione

| Obszar | Co działa |
|---|---|
| Lata | Oś od XIII w. do dziś, m.in. meteoryt 1868 (scena filmowa), pożar 1875, powódź 1979, lata 90. |
| Osada XIII w. | Chaty, ulice, wał i most; „Co jest pewne?”; nałożenie na dzisiejszy zamek z suwakiem |
| Rynek | Ratusz z wieżą (wejście do środka, lunety), targ, stragany 1979, chodnik (1979 i lata 90.), „Zajrzyj pod Rynek” przy dawnej fontannie; fontanny i ławeczka Klenczona; kaplica św. Marii Magdaleny z murem i bramką |
| Kolegiata i dzwonnica | Wnętrze z polichromią, amboną i ołtarzami, album zdjęć, wejście na dzwonnicę |
| Zamek i okolica | Dom Polonii od nowa (2026): krużganek, wieża zegarowa, okna z głębią, dachówka, lukarny; most z wieżyczkami, ogrodzenie parku, scena, Port Pułtusk, korty |
| Mosty | Most Świętojański: dawny łuk i dzisiejsza balustrada z podporami; Kładka do Popław (od 2015); balustrada Mostu Benedyktyńskiego (`mosty.js`); karty ze zdjęciami. Reszta mostów ogólna |
| Szpital | Dawny szpital przy 3 Maja z narożną basztą (2026) |
| Mapa | Od 1.01.2027 sięga na północ do cmentarza parafialnego (y = 1580 m) |
| Kino „Narew” i synagoga | Kino: fasada (dziś i 1979), foyer i sala, film ze starych zdjęć, woda w 1979; synagoga: wnętrze 1875–1939 |
| Inne miejsca | Cerkiew, amfiteatr przy Wzgórzu Abrahama, Ogródek Jordanowski, mur obronny z reliktami w jezdni, piwnice pod Wzgórzem Abrahama, dworzec PKS z pergolą, Dom Rzemiosła, św. Jan Nepomucen, Alejki Gomulickiego z popiersiem i muralem, Pomnik Pamięci Społeczności Żydowskiej |
| Powódź 1979 | Suwak: Narew wylewa z koryta po terenie; woda także w kolegiacie; galeria zdjęć |
| Zdjęcia | „Wtedy / Dziś” pod tym samym kadrem, album miasta, zdjęcia w kartach miejsc |
| Aplikacja | Spacer i widok z góry, przewodnik podczas ładowania, „Co nowego”, dźwięk, karty obiektów, instalacja na telefonie (PWA), działanie bez sieci po wcześniejszym wczytaniu |
| Szybkość | Start w teście skrócony z ok. 17 s do ok. 5,4 s (emulowany telefon, nie prawdziwy) |

### Nowe bryły od 1.01.2027 (rok 2026, z przyciskiem „Zobacz zdjęcia”)

| Miejsce | Plik | Czego brak lub co przybliżone |
|---|---|---|
| Kaplica św. Marii Magdaleny z murem i bramką (bryła od 1979 r., mur od 2000 r.) | `kaplica.js` | wnętrze (brak zdjęć), tył od parku przez analogię, latarnie i tablica przy murze |
| Św. Józef, św. Piotr i Paweł | `jozef.js`, `piotr.js` | wnętrza |
| Archiwum (dawny kościół ewangelicki) | `archiwum.js` | bok południowy przez analogię, wnętrze |
| Św. Krzyż z dzwonnicą i cmentarzem | `krzyz.js` | nagrobki umowne (niezgodne z `TECHNOLOGIA.md`), miejsce dzwonnicy do potwierdzenia |
| Dom Polonii | `zamek-dzis.js` | armaty, klomb i bruk na dziedzińcu, wykusz z hełmem, przypory od południa, szczyt narożny, park, Kasztel, wnętrza |
| Szpital z basztą | `szpital.js` | różowy murek, ceglana przybudówka, wejście do baszty od zachodu; tył i boki przez analogię |

Wysokości i rozstaw okien są oszacowane ze zdjęć; porównanie ze zdjęciami tylko na oko.

### Czeka na właściciela

0. **Dzwonnica św. Krzyża**: potwierdzić, że stoi w dobrym miejscu.
0a. **Św. Krzyż**: zdjęcia nagrobków z cmentarza parafialnego albo decyzja, żeby je usunąć.
0b. **Kaplica**: czy bramka stoi w dobrym miejscu; z którego roku jest zdjęcie NAC z nieotynkowaną kaplicą (folder „Fontanna”); zdjęcia wnętrza i sprzed 1944 r.
1. **iPhone**: czy po ostatniej poprawce widać cały pasek z latami. Jeśli nie: zrzut okienka „Zainstaluj jak aplikację” (na dole wymiary i „ramka: tak/nie”).
2. Po której stronie dawnej fontanny był wykop: od ratusza czy od zamku.
3. Czy budynek w kształcie podkowy na wschód od portu jest prawdziwy i co to jest.
4. Ogrodzenie wzdłuż parku: odcinek przy fontannie i kaplicy poprawiony według zrzutów (1.01.2027); czy reszta i wygląd się zgadzają.
5. Zdjęcia z poziomu ziemi: port i łodzie, mural przy baszcie.
6. Położenie przedwojennego Nepomucena. (Popiersie Gomulickiego ustalone ze zdjęcia M02, dokładność ok. 2 m.)
7. Prawa do części zdjęć (powódź, muzeum, portale, archiwa, autorzy nieznani) – niepotwierdzone, a repozytorium jest publiczne.
8. Czy ceglane pomieszczenie ze zdjęcia muzeum to podziemia pod wieżą ratuszową.
9. Zamek: na którym skrzydle stoi frontonik ze zdjęcia z 1945 r. i czy to zdjęcie (zamek z dachem) jest sprzed pożaru.
10. Które budynki przy Nowym Rynku nie istniały w latach 90. Dworzec: gdzie stały latarnie i tablice reklamowe od ulicy, czy w 1979 r. płytki i pergola już były.
11. Co stało w środku Ogródka Jordanowskiego.
12. Powódź 1979: jaki poziom wody pasuje do którego zdjęcia oraz gdzie zrobiono zdjęcia 2, 4, 8, 11, 16–19, 21.
13. Piwnice: za którym otworem sali w lessie (F) stoi niski ceglany murek z latarnią i ceglany łuk ze zdjęcia muzeum; w której części korytarzy zrobiono zdjęcia 01 i 09.
14. Mural „Moja rzeka”: co jest we wnękach zasłoniętych na zdjęciu z malowania; jak daleko na północ idzie żelazny płot przy alei.
15a. **Most Senatorski**: który to most na mapie i czy zdjęcia Street View z 2017 (bruk, kremowe murki, okrągła ceglana baszta) naprawdę go pokazują.
15b. **Most Zakochanych**: zdjęcia.
15c. Czy dawny drewniany most na Narwi (pocztówka MRPHA0017) i most „bujany” stały tam, gdzie dziś kładka do Popław.
15. Przejrzeć litery A–E i daty w kartach obiektów (nadał je Claude).

Lista potrzebnych zdjęć jest w [pozostałych sprawach](#pozostałe-sprawy).

### Do zrobienia

- Mosty: Świętojański, Benedyktyński i kładka do Popław zrobione; reszta czeka na odpowiedzi (15a–15c). Czekają też zdjęcia na Dysku: kanały, aleja Gomulickiego, więzienie z muralami, cmentarz rosyjski. Kolejne atrakcje i zabytki, nie kamienice Rynku.
- Lista braków na Dysku: `brakujace-zabytki-pultusk.md` (jeszcze nieprzejrzana).
- Przegląd na prawdziwych telefonach: płynność, wnętrza, przewodnik, aplikacja z ikony. Prawie nic nie było tam sprawdzane.
- Domek Ogrodnika, schody od parku i alejki parkowe przy zamku (zdjęcia są na Dysku).
- Osada do oceny muzealnej: datowanie poziomu, wymiary chat z sieniami (potrzebne materiały z muzeum).
- Kolejne moduły 01–17 z planu poniżej, potem AR.

### Zasady pracy

- Gotowe i sprawdzone zmiany wypychać na stronę bez pytania, potem powiedzieć, co weszło.
- Nie zgadywać położenia obiektów – pytać właściciela. Modele robić do zdjęć.
- Po każdej pracy wpis na końcu dziennika (przed rozdziałem „Stan prac na koniec…”): co zrobiono, jak sprawdzić, czego nie sprawdzono.
- Każde nowe lub przerabiane miejsce ma przycisk „Zobacz zdjęcia” (sposób w `TECHNOLOGIA.md`, „Zdjęcia przy miejscach”).
- Po większej zmianie nowy wpis z nowym `id` w `miasto/nowe.js`; nowy moduł wczytywany od razu dopisać do listy `modulepreload` w `index.html` (wnętrz pobieranych przy wejściu nie dopisywać).

## Pięć docelowych trybów

| Tryb | Pierwszy test |
|---|---|
| Podróż w czasie | Zmienić rok suwakiem bez zmiany położenia kamery i porównać widoki Rynku. |
| Spacer historyczny | Przejść od chaty do sąsiedniego podwórza i otworzyć kartę obiektu. |
| Wydarzenia | Uruchomić scenę z 1868 r. i wrócić do widoku miasta. Dalej dodać bitwy, pożary i powodzie. |
| Wspomnienia mieszkańców | Powiązać zdjęcie, nagranie i rodzinną opowieść z adresem oraz okresem. Zapisać zgodę i zakres publikacji. |
| Rozszerzona rzeczywistość (AR) | Z jednego oznaczonego punktu na Rynku nałożyć dawną pierzeję na obraz z telefonu. Sprawdzić dopasowanie na narożnikach budynków. |

## Pierwsze zadania

- [ ] Wybrać fazę osady i udokumentować położenie jednej chaty.
- [ ] Oddzielić potwierdzone elementy od hipotez w widoku „Co jest pewne?”.
- [ ] Przygotować próbny spacer i sprawdzić go na telefonie oraz komputerze.
- [x] Sprawdzić przełączanie epok i zachowanie dotychczasowych odnośników do lat i widoków (30.12.2026).

## Co będzie można zobaczyć
Interaktywna mapa miasta z osią czasu. Użytkownik wybiera miejsce i ogląda dostępne dla niego epoki z jednego punktu. Wzgórze zamkowe pokazuje przejście od drewnianej zabudowy do rezydencji i Domu Polonii. Rynek pokazuje handel, pożar, wojnę, odbudowę i powodzie. Narew łączy historię przepraw, transportu i życia mieszkańców. Waliszewo opowiada o społeczności żydowskiej. Osobne wyjścia poza granice miasta obejmują pola bitew i obszar spadku meteorytów.

## Pierwsze 30 dni • osada
1. Dni 1–3. Dokumentalista wpisuje do katalogu trzy muzealne ilustracje. Sprawdza skalę, orientację i podpisy. Źródło wszystkich trzech to [Muzeum Regionalne](https://muzeum.pultusk.pl/sredniowieczne-proto-miasto-w-pultusku/).
2. Dni 4–7. Ustalić z muzeum dostęp do opracowania „Informacyjne środowisko rekonstrukcji. Przedlokacyjna struktura osadnicza w Pułtusku w XIII-XIV wieku”, planów fazowych, przekrojów, dokumentacji makiet i warunków wykorzystania modeli. Przed wizytą uzgodnić fotografowanie. Wykonać ujęcie z góry, cztery strony, narożniki i detale chaty, przejść oraz podłoża.
3. Dni 8–14. Archeolog i specjalista GIS wybierają jeden poziom osadniczy i jeden dobrze rozpoznany budynek. Odnaleźć go na rzucie, ustalić datowanie i wymiary. Gdy nie da się powiązać ilustracji, zachować je jako osobne źródła. Nie sumować ponad 150 odkrytych zespołów zabudowy w jeden widok.
4. Dni 15–21. Grafik w Blenderze odtwarza najpierw zachowane drewno i nawierzchnię, następnie hipotetyczne ściany, dach i wyposażenie na osobnych warstwach. Bez skali przygotować wyłącznie szkic proporcji. Nie przenosić obecnego ukształtowania wzgórza wprost do średniowiecza.
5. Dni 22–30. Pokazać trzy ujęcia do oceny muzealnej. Rzut z góry, widok z przejścia i detal konstrukcji. Do każdego dołączyć dowód, niepewność i pytania. Po korekcie przygotować 30–60 sekund spaceru w przeglądarce. Jeżeli zabraknie danych, opublikować dopiero po ich sprawdzeniu. W międzyczasie rozwijać mapę źródeł.

## Program historyczny
Kolejność poniżej służy opowieści. W produkcji zacząć od pozycji 02, równolegle mierzyć stan obecny. Daty wydarzeń są punktami doboru materiału. Wskazane archiwa i typy źródeł stanowią cele kwerendy.

### 01 • Przed XIII w. | Dolina Narwi, terasy i dawne koryta

- [ ] Nałożyć stanowiska archeologiczne na mapę rzeźby terenu. Oddzielić ślady osadnictwa od ciągłości miasta.

**Rezultat** – Mapa hipotez. **Kwerenda** – Muzeum i ewidencja stanowisk.

### 02 • XIII i XIV w. | Wzgórze zamkowe

- [ ] Wybrać jedną fazę wykopalisk. Dopasować rzut, zdjęcie drewna i model chaty.

**Rezultat** – Chata, przejście i podwórze w 3D. **Kwerenda** – Muzeum Regionalne i WA PW.

### 03 • XIII–XV w. | Stare Miasto, kościół NMP, wyspa i Rynek

- [ ] Zbadać przesunięcia osadnictwa, lokacje i odbudowę po 1338 r. Na mapie rozróżnić wzgórze i późniejszy układ lokacyjny.

**Rezultat** – Mapa zmian do 1445 r.. **Kwerenda** – Dokumenty lokacyjne i archeologia.

### 04 • XV–XVI w. | Kolegiata, wieża ratuszowa, zamek biskupów

- [ ] Rozdzielić fazy budowy od 1445 r. Ustalić gabaryty i materiały w jednym wybranym roku.

**Rezultat** – Panorama osi Rynku. **Kwerenda** – Inwentaryzacje konserwatorskie.

### 05 • XVI w. | Mury, bramy, przeprawy i nabrzeże

- [ ] Sprawdzić przebieg obwarowań po 1508 r. Zlokalizować miejsca przeładunku i odtworzyć drogę kupca.

**Rezultat** – Trasa od Narwi na targ. **Kwerenda** – Plany, rachunki i archeologia.

### 06 • Od 1566 r. | Kolegium jezuickie i okolice kościoła św. Piotra i Pawła

- [ ] Porównać fazy zespołu szkolnego. Oddzielić dawną szkołę od późniejszych gmachów.

**Rezultat** – Scena z życia uczniów. **Kwerenda** – Kroniki szkolne.

### 07 • XVII–XVIII w. | Przedmieścia, przeprawy i kolegiata

- [ ] Zestawić wojny szwedzkie, epidemię 1653, powódź 1714 i pożar kolegiaty 1782. Dla każdej zmiany wskazać świadectwo lokalne.

**Rezultat** – Warstwy strat i odbudowy. **Kwerenda** – Kroniki i wizytacje.

### 08 • 1795–1864 | Przedpola, drogi, Narew i centrum

- [ ] Zestawić plan przebudowy z 1803 r. ze stanem faktycznym. Odtworzyć bitwę 1806 na mapie terenu. Zbadać ślady powstań narodowych.

**Rezultat** – Mapa kampanii i sceny cywilne. **Kwerenda** – Kartografia i napoleoniana muzeum.

### 09 • XIX w. do 1939 | Waliszewo, synagoga, cmentarze, sklepy i warsztaty

- [ ] Ustalić położenie synagogi ukończonej w 1825 r. i jej późniejsze zmiany. Zebrać nazwiska, adresy i relacje rodzin.

**Rezultat** – Spacer po żydowskim Pułtusku. **Kwerenda** – POLIN, księgi i plany.

### 10 • 30 stycznia 1868 | Rynek, dolina Narwi, Wielgolas i Rzewnie

- [ ] Zestawić doniesienia prasowe z mapą znalezisk. Zweryfikować linie widoku z miasta.

**Rezultat** – Zimowy wieczór, mapa spadku i okaz. **Kwerenda** – J. Biała, Planetarium w Olsztynie i muzeum.

### 11 • 1875–1914 | Rynek, Waliszewo, przedmieścia

- [ ] Porównać parcele przed i po wielkim pożarze 1875. Oznaczyć odbudowę, drukarnię, straż i zasięg powodzi 1887.

**Rezultat** – Dwa widoki tej samej ulicy. **Kwerenda** – Plany pożarowe i pocztówki.

### 12 • 1914–1920 | Mosty, drogi dojazdowe i centrum

- [ ] Odszukać zdjęcia I wojny, dokumenty odzyskania niepodległości i mapy walk 1920.

**Rezultat** – Mapa przemarszów i odbudowy. **Kwerenda** – Archiwa wojskowe i prasa.

### 13 • 1921–1939 | Garnizon 13 Pułku Piechoty, kino i targ

- [ ] Połączyć panoramy ulic z adresami szkół, sklepów, obiektów sportowych i zakładów.

**Rezultat** – Dzień targowy w latach 30.. **Kwerenda** – NAC, księgi adresowe, albumy rodzinne.

### 14 • 1939–1945 | Waliszewo, miejsca represji i zniszczone ulice

- [ ] Udokumentować okupację, wypędzenie żydowskich mieszkańców, Zagładę i losy pozostałych rodzin. Rozdzielić daty zniszczeń.

**Rezultat** – Mapa pamięci i strat. **Kwerenda** – POLIN, świadectwa i fotografie lotnicze.

### 15 • 1945–1968 | Rynek, zamek, Popławy i przeprawy

- [ ] Ustalić kolejność odbudowy. Porównać powódź 1958 i stan po budowie kładki w 1968.

**Rezultat** – Trzy przekroje odbudowy. **Kwerenda** – Geodezja i zdjęcia mieszkańców.

### 16 • 1969–1989 | Osiedla, zakłady, kino Narew, wały i zamek

- [ ] Udokumentować codzienność PRL, powódź 1979 oraz przekształcenie zamku w Dom Polonii otwarty w 1989.

**Rezultat** – Spacer i osobny moduł powodziowy. **Kwerenda** – Folder Powódź i dokumentacja remontów.

### 17 • 1990–dziś | Uczelnia, osiedla, usługi, nabrzeża i drogi

- [ ] Porównać kolejne ortofotomapy, sfotografować znikające sklepy, podwórka i trasy mieszkańców.

**Rezultat** – Współczesny model odniesienia. **Kwerenda** – Geoportal, urząd i zdjęcia własne.

## Priorytety historyczne

Po pilotażu osady wybierać sceny według dostępności źródeł. W każdej epoce pokazać także zwykły dzień mieszkańców.

- [ ] **Pierwsza kolejność.** Rozdzielić zniszczenia z 1338 r. i odbudowę na prawie chełmińskim w 1339 r. Przygotować sceny handlu w XVI w., potopu szwedzkiego (1655–1660), bitew z 1703 i 1806 r., deszczu meteorytów w 1868 r. i pożaru w 1875 r.
- [ ] **Pierwsza kolejność dla XX w.** Opracować I wojnę światową, walki z 1920 r., wielokulturowe miasto lat 30., okupację i Zagładę, zniszczenia oraz odbudowę z lat 1945–1960. Pokazać osobno powodzie z 1958 i 1979 r.
- [ ] **Dalsza kwerenda.** Uzupełnić krajobraz sprzed osady, szkołę jezuicką od 1566 r., epidemię 1653 r., powódź 1714 r., pożar kolegiaty 1782 r., obecność rosyjską i oba powstania (1830–1831 i 1863–1864), powódź 1887 r., otwarcie Domu Polonii w 1989 r. oraz przemiany po 1990 r.

### Pułtusk około 1570 roku • droga zboża

- [ ] Na podstawie [historii miejscowości w Wirtualnym Sztetlu](https://sztetl.org.pl/pl/miejscowosci/p/599-pultusk/96-historia-miejscowosci/67696-historia-miejscowosci) zbadać handel z Gdańskiem. Liczba 54 kupców zbożowych dotyczy całego okresu 1537–1576.
- [ ] Ustalić przebieg drogi od targu do przystani. Pokazać warsztaty, wozy, składowanie zboża, załadunek łodzi i uczniów kolegium. Dźwięki pracy i rozmów oznaczyć jako interpretację.

### Bitwa pod Pułtuskiem • maj 1703 roku

- [ ] Porównać [rycinę opisaną przez Muzeum Regionalne](https://muzeum.pultusk.pl/karol-xii-pod-murami-miasta-pultusk/) z planami miasta. Wskazać przeprawę pontonową, sylwetę zabudowy i położenie wojsk Karola XII oraz korpusu saskiego. Przed podaniem dnia bitwy wyjaśnić rozbieżność dat w tytule i opisie muzeum.
- [ ] Sprawdzić model 1657 z podobnego punktu widzenia. Dla każdej różnicy zbadać przebudowy z kolejnych 46 lat i możliwe uproszczenia perspektywy ryciny.

## Miejsca zaginione i przekształcone

- [ ] Zinwentaryzować Waliszewo, synagogę, miejsca życia społeczności żydowskiej i dawne cmentarze. Powiązać je z historiami rodzin.
- [ ] Zlokalizować mury, bramy, drewniane mosty, młyny, spichlerze i przystanie. Sprawdzić zmiany koryta Narwi.
- [ ] Ustalić położenie karczm, zajazdów, targowisk i drewnianych domów sprzed pożaru w 1875 r. Dodać koszary i nieistniejące zakłady przemysłowe.
- [ ] Dla każdej lokalizacji podać najwcześniejsze i najpóźniejsze potwierdzenie. Przy wątpliwościach zaznaczyć obszar poszukiwań. Jako punkt wyjścia sprawdzić [fragmenty ksiąg miejskich z lat 1590–1772](https://ksiegimiejskie.pth.net.pl/szukaj?city%5B%5D=Pu%C5%82tusk&kmSearch=) w AGAD, sygn. 1/474/0/-/1.

## Karta historyczna obiektu

- [ ] Po kliknięciu pokazać historyczne nazwy i adresy, czas budowy, poprzednią zabudowę, funkcje, udokumentowanych właścicieli, wydarzenia, zniszczenia i odbudowy.
- [ ] Dodać oś zmian, odsyłacze do fotografii, sygnatury źródeł oraz uzasadnienie oceny poszczególnych detali. Materiały robocze pozostają na Dysku Google.
- [ ] Przygotować pierwsze karty dla chaty, synagogi i wieży ratuszowej. Zaprosić muzeum i historyków do recenzji, szkoły i mieszkańców do zbierania relacji, a samorząd do udostępnienia planów.

### Docelowa skala wiarygodności w widoku „Co jest pewne?”

| Poziom | Podstawa rekonstrukcji |
|---|---|
| A | Bezpośrednie potwierdzenie w dokumencie, fotografii lub wykopaliskach |
| B | Wniosek z kilku zgodnych, niezależnych źródeł |
| C | Analogia do udokumentowanego obiektu z tej samej epoki i regionu |
| D | Hipoteza badawcza wymagająca sprawdzenia |
| E | Wizja artystyczna |

Przy zmianie skali sprawdzić dotychczasowe oceny ręcznie. Dawna kategoria C obejmowała hipotezy. Brak oceny oznaczyć osobno. Oprócz koloru wyświetlać literę i opis.

## Scena specjalna • Meteoryt Pułtusk
30 stycznia 1868 roku. Najpierw zimowa panorama miasta sprzed pożaru z 1875 roku. Punkt obserwacyjny na Rynku jest propozycją inscenizacji. Potem widok jasnego bolidu i przejście na mapę na północny wschód od miasta, od rejonu Wielgolasu po Rzewnie. Zakończenie stanowi obrotowy widok okazu po uzyskaniu dokumentacji muzealnej.
- Zgromadzić relacje z 1868 r. i oznaczyć miejsce każdego obserwatora. Rozróżnić czas lokalny i późniejsze przeliczenia.
- Nałożyć historyczną mapę spadku na współczesną. Osobno zaznaczyć znaleziska o potwierdzonej lokalizacji i orientacyjny obszar rozrzutu.
- Bez wiarygodnych danych nie ustalać dokładnej trajektorii ani opóźnienia dźwięku dla Rynku. Nie pokazywać uderzenia w zabudowę Pułtuska. Widok z miasta podpisać jako interpretację.

## Organizacja pracy
- Miesiąc 2. Zbudować mapę QGIS i współczesne punkty odniesienia. Przypisać adresom dawne nazwy i numery działek. Zinwentaryzować mosty i dawne koryta.
- Miesiąc 3. Rozszerzyć osadę o sąsiednie obiekty o zgodnym datowaniu. Przygotować przekrój wzgórza i porównanie z zamkiem. Równolegle zebrać świadectwa najstarszych mieszkańców.
- Miesiące 4–6. Opracować próbny odcinek Rynku przed pożarem, scenę bolidu i jeden dobrze udokumentowany widok XX wieku. Pozostałe moduły wycenić po ocenie materiałów. To orientacyjny harmonogram pilotażu.
- Każdy obiekt otrzymuje stały identyfikator, przedział dat, geometrię, źródło, autora, prawa, wersję i ocenę. Stosować skalę A–E z karty historycznej. Oceny nadawać osobno konstrukcji, kolorom i wyposażeniu. Zachować oryginały, rekonstrukcje i materiały generowane w oddzielnych katalogach.
- Warunek odbioru to porównanie z niezależnym źródłem lub jawna adnotacja o jego braku, recenzja specjalisty, lista rozbieżności oraz sprawdzenie uprawnień przed publikacją. Rozległe epoki z niewielką liczbą danych pokazywać na mapie z opisem niepewności.

## Materiały wyjściowe
- https://pultusk.pl/dla-turysty/historia-miasta/
- https://muzeum.pultusk.pl/o-nas/
- https://muzeum.pultusk.pl/sredniowieczne-proto-miasto-w-pultusku/
- https://journals.pan.pl/Content/88130/mainfile.pdf
- https://sztetl.org.pl/pl/miejscowosci/p/599-pultusk/99-historia-spolecznosci/137907-historia-spolecznosci
- https://planetarium.olsztyn.pl/userfiles/POBIERZ/Meteoryt105dd.pdf#page=10
- https://muzeum.pultusk.pl/wp-content/uploads/2025/04/Studia-i-Materialy_srodek-pojedyncze.pdf#page=304
- https://www.geoportal.gov.pl/pl/dane/fotogrametryczne-zdjecia-lotnicze/
- https://pultusk.news/aktualnosci/pultusk-pod-woda-powodz-z-1979-roku/

## Etapy wdrożenia

| Etap | Zakres | Stan |
|---|---|---|
| 1 | Cerkiew (1914), stare zdjęcia „Wtedy / Dziś” | na stronie, czeka na przegląd |
| 2 | Osada XIII w.: układ z artykułu, „Co jest pewne?” | pierwsza wersja na stronie |
| 3 | Szybkie ładowanie, pamięć przeglądarki, opowieść przy ładowaniu | na stronie |
| 4 | Przegląd na telefonie, decyzja o prawach do zdjęć, włączenie do `main` | włączone do `main`; zostaje przegląd na telefonie i prawa do zdjęć |
| 5 | Osada do oceny muzealnej: faza, datowanie, wymiary chat z sieniami, trzy ujęcia i spacer | potrzebne materiały z muzeum |
| 6 | Meteoryt 30.01.1868: zimowy wieczór sprzed pożaru, bolid, mapa spadku | pierwsza wersja na stronie; relacje i mapa znalezisk do weryfikacji |
| 7 | Powódź 1979: porównania zdjęć z modelem | trzy porównania i suwak wody na stronie; do rozstrzygnięcia prawa do zdjęć |
| 8 | Karty obiektów, skala A–E, stałe identyfikatory | 14 z 19 miejsc ma kartę, wszystkie na stronie; oceny do przeglądu, „Co jest pewne?” jeszcze w starej skali |
| 9 | Kolejne moduły 01–17 według dostępnych źródeł, potem AR | do zrobienia |

## Dziennik prac

Od 30.12.2026 gotowe i sprawdzone zmiany idą na `main` bez pytania (decyzja właściciela).
Wpisy opisują stan z chwili zapisania: dopiski „tylko na gałęzi” są nieaktualne, wszystko jest na `main`.

### 30.12.2026

**Cerkiew i rok 1914.** Bryła cerkwi św. Trójcy ze zdjęć (wymiary i barwy oszacowane), dwa zdjęcia nałożone na model.

**Stare zdjęcia.** Pięć powojennych ujęć rynku i przełącznik „Wtedy (zdjęcie) / Dziś (model)” pod tym samym kadrem.
Sprawdzić: przycisk „Stare zdjęcia”, potem „Wstecz / Dalej”. Autorzy i prawa do części zdjęć są nieustalone,
a jedna pocztówka z muzeum ma zastrzeżone prawa. Repozytorium jest publiczne.

**Osada XIII w.** Chaty, ulice, wał i most przerysowane z rys. 3 artykułu Koszewskiego i in. (2017) i dopasowane
do obrysu zamku z rzutu muzealnego. Zielone w „Co jest pewne?” to chaty z wykopalisk, szare to domyślne.
Sprawdzić: `index.html#1300`. Odchylenia od planu powyżej: teren jest dzisiejszy, artykuł nie pozwala datować
pokazanego poziomu (autorzy wskazują warstwę 4 jako najbogatszą), chaty nie mają sieni, ręczne przerysowanie
ma dokładność kilku metrów. Pozostałe z 17 warstw wymagają książki Słyka i Wrony z 2015 r.

**Ładowanie.** Miasto pojawia się z małym niebem i elewacjami rysowanymi, reszta dogrywa się w tle. `sw.js`
zapisuje pliki w przeglądarce. Sprawdzone w teście: ponowne wejście bez sieci działa. Nie sprawdzone na prawdziwym telefonie.

**Nie zrobione.** Scena meteorytu i powódź 1979.

**Włączenie do `main`.** 30.12.2026, na zgodę właściciela: cerkiew, stare zdjęcia, osada i nowe ładowanie.
Zdjęcia o nieustalonych prawach i pocztówka z muzeum zostały w repozytorium.

**Etap 6: meteoryt 1868.** Nowy rok na osi: zimowy wieczór, nocne niebo, światło w oknach. „Zobacz spadek” uruchamia
scenę filmową (ok. 22 s): kamera śledzi bolid, światło i cienie idą po mieście, rozbłysk, huk, wzlot i mapa obszaru spadku.
Kulę ognia wyrenderowano w Blenderze (`narzedzia/bolid_blender.py`). Sprawdzić: `index.html#1868`.
Zgodnie z planem nie ma uderzenia w miasto, a widok jest opisany jako inscenizacja. Tor, barwa, czasy i dźwięk są umowne.
Dane wzięto ze streszczeń wyników wyszukiwania (Wiki Meteoritica, Sprawy Nauki); samych stron i PDF z Planetarium
w Olsztynie nie dało się otworzyć. Do zrobienia: relacje z 1868 r. z miejscami obserwatorów, mapa znalezisk
na historycznej mapie, okaz w 3D po zdobyciu dokumentacji. Nie sprawdzono na telefonie ani odsłuchu dźwięku.

**Etap 7: powódź 1979.** Trzy zdjęcia nałożone na model: rynek w stronę dzwonnicy, amfibie przed ratuszem
i widok z lotu ptaka. Sprawdzić: `index.html#1979`, „Stare zdjęcia”, potem „Wtedy / Dziś” i suwak.
Kamery dopasowano z dokładnością do kilku metrów. Model ratusza i domów jest uproszczony, a amfibii i straganów
na zdjęciach model nie ma. Pominięto kino „Narew” i bramę przy kościele (brak tych obiektów w modelu) oraz
kolegiatę zza drzew. **Prawa:** dwa zdjęcia mają znak © (J. Chmielewski, E. Malinowski), autor trzeciego jest
nieznany; zgód nie potwierdzono, a repozytorium jest publiczne. Przed włączeniem do `main` poprosić o zgodę lub usunąć.


**Weryfikacja stanu wody 1979.** Lustro wody w modelu jest płaskie, 1,7 m nad medianą terenu Rynku, na dzisiejszej rzeźbie.
Głębokość na Rynku: mediana 1,72 m, w 80% punktów 0,9–2,7 m. Źródła (streszczenia wyników wyszukiwania) mówią
o 0,8–2 m w mieście, ok. 1,6 m na Starym Mieście i ok. 2 m przy kolegiacie, więc środek Rynku się zgadza.
Rozbieżności: przy dzwonnicy model ma tylko ok. 0,5 m; przy ratuszu ma ok. 2 m i zakrywa parter, a na zdjęciu
z amfibiami okna parteru są całe nad wodą. Daty zdjęć są nieznane, więc mogły powstać przy innym stanie wody.
Poziomu w modelu nie zmieniono. Do sprawdzenia: tablica z poziomem wody na budynku (zdjęcie z miarką).

**Poprawka po weryfikacji (30.12.2026).** Lustro wody zostało płaskie i bez zmian. W 1979 r. ratusz posadowiono
o 1,7 m wyżej (parter nad wodą, jak na zdjęciu z amfibiami), a kolegiatę z dzwonnicą o 1,5 m niżej (ok. 2 m wody).
To korekta dopasowana do zdjęć i relacji, nie pomiar. Kamery trzech zdjęć przeliczono. Sprawdzić: `index.html#1979`.

**Galeria powodzi 1979.** W roku 1979 przycisk „Zdjęcia z powodzi” otwiera 21 zdjęć z Dysku z podpisami i źródłami.
Cztery mają „Porównaj z modelem” (doszła dzwonnica ze straganami; samych straganów w modelu nie ma).
Sprawdzić: `index.html#1979`. Sprawdzone w przeglądarce testowej o szerokości telefonu, nie na telefonie.
Folderu porównań 1979/2023 z Pultusk24 nie dodano. **Prawa:** wszystkie 21 zdjęć to cudze fotografie z portali
i muzeum, część ze znakiem ©; zgód nie potwierdzono, repozytorium jest publiczne. Przed włączeniem do `main`
uzyskać zgody (Muzeum Regionalne, Pultusk24, autorzy) albo usunąć `miasto/foto/powodz*`.

**Włączenie do `main`.** 30.12.2026, na zgodę właściciela: meteoryt 1868, porównania i galeria powodzi 1979, poprawka
wysokości ratusza i kolegiaty. Zdjęcia włączono mimo braku zgód autorów; na prośbę uprawnionego należy je usunąć.


**Dopasowanie do zdjęć z powodzi (30.12.2026, tylko na gałęzi).** W 1979 r.: rząd straganów na Rynku (położenie
z dwóch zdjęć, wysokość liczona od lustra wody), balkon i boniowany parter ratusza, pilastry i okulusy kolegiaty
(słabo widoczne). Nieumiejscowione, czekają na wskazanie przez właściciela: Dom Rzemiosła z arkadami, restauracja
z pomostami, popiersie przy baszcie, ulica z balkonem i murkiem, ulica z białymi słupkami.
Niezrobione: pozostałe epoki i budynki nie były porównywane ze zdjęciami.

**„Zajrzyj pod Rynek” (rok 2026, tylko na gałęzi).** Płyta rynku unosi się i odsłania poglądowy wykop.
Z wyszukiwarki (samych tekstów nie otwarto): W. Pela, „Rynek w Pułtusku w świetle źródeł archeologicznych”,
KHKM 1992, nr 3, s. 347-363 (drewno z najniższych warstw: lata 40. i 50. XIV w., za M. Starskim); droga z bali z XVI w.
znaleziona przy pracach ciepłowniczych (pultusk.biz). Gród XIII w. badano na wzgórzu zamkowym, nie pod Rynkiem.
Głębokość: właściciel pamięta 2-3 m; przekazana przez niego informacja mówi o hipotetycznych 1,5-4 m.
Do zdobycia: artykuł Peli, karty AZP, raporty z nadzorów (WUOZ, delegatura w Ciechanowie), wiercenia
geotechniczne, archiwum Muzeum Regionalnego. Sprawdzić: `index.html#2026`, przycisk pod opisem.

**Oś lat (30.12.2026, tylko na gałęzi).** Wybrany rok stoi na środku, sąsiednie widać po bokach, oś przesuwa się
palcem (na komputerze kółkiem). Sprawdzone w przeglądarce testowej o szerokości telefonu, samo przesuwanie palcem nie.

**Włączenie do `main` (30.12.2026).** Na polecenie właściciela: oś lat, „Zajrzyj pod Rynek”, stragany i detale 1979.

**Geoportal (30.12.2026).** Konektor wyszukuje działki po adresie i współrzędnych (Rynek 41: działka 261/1,
25 787 m², z granicami). Wysokości i ortofotomapy nie pobrano: usługi GUGiK (`services.gugik.gov.pl/nmt`,
WMS na `mapy.geoportal.gov.pl`, `integracja.gugik.gov.pl`) zrywają połączenie z kontenera w chmurze, a
`www.geoportal.gov.pl` odpowiada 403. Teren w modelu nadal pochodzi z kafli Terrarium (`tools/build_data.py`),
nie z pomiaru LiDAR. Do sprawdzenia poziomu wody potrzebny plik NMT dla Pułtuska pobrany ręcznie z Geoportalu.

**Mapillary (30.12.2026).** Utworzono środowisko „VPultusk”; token zapisany przez właściciela jako sekret sieciowy dla
`graph.mapillary.com`. Próba w obszarze Starego Miasta (ok. 600 × 600 m wokół punktu odniesienia): 801 zdjęć,
w tym 345 z 2026 r. (autor Driven2574), których projekt jeszcze nie używa (dotąd klatki z lat 2020-2025).
Samych obrazów nie pobrano.

**Teren z pomiaru GUGiK (30.12.2026, tylko na gałęzi).** Źródło: `Pultusk_NMT_1m_2025.zip` (wydanie `nmt`),
skrypt `tools/teren_nmt.py`, siatka modelu 8 m. Usunięto ręczne korekty wysokości ratusza i kolegiaty: pomiar pokazał
prawie te same różnice (+1,8 i -1,6 m). Wzgórze zamkowe jest o ok. 5 m wyższe niż dotąd; w XIII w. teren był
niższy niż dziś (nie rozdzielono jeszcze). Wodę 1979 podniesiono o 0,4 m do ok. 83,9 m n.p.m. (dopasowanie do zdjęć,
nie wodowskaz): Rynek mediana 1,15 m, ratusz 0,7 m, kolegiata i dzwonnica 1,45 m, ok. 10% obrysu Rynku suche.
Opis epoki mówi o 1,6-2 m na Rynku, więc zostaje rozbieżność do wyjaśnienia. Kamery zdjęć przeliczono.
Sprawdzić: `index.html#1979`, stare zdjęcia w 1914, 1939, 2026.

**Włączenie do `main` (30.12.2026).** Na polecenie właściciela: nowy teren GUGiK i poziom wody 1979.

**Sterowanie jak w mapach (30.12.2026, tylko na gałęzi).** Widok z góry: lewy przycisk lub jeden palec przesuwa,
prawy lub dwa palce obracają, zoom w kursor, WASD i strzałki, dwuklik lub dwa stuknięcia = podlot, kompas (północ,
potem widok startowy), cel kamery ograniczony do miasta. Spacer: kliknięcie w ziemię prowadzi do punktu.
Sprawdzone w przeglądarce testowej (mysz i symulowany dotyk), bez błędów; dwóch stuknięć i prawdziwego telefonu
nie testowano.

**Dom Rzemiosła (30.12.2026, tylko na gałęzi).** Właściciel wskazał okolice Świętojańskiej; na klatkach Mapillary to
narożny dom naprzeciw Mostu Świętojańskiego (dziś bank), z napisem i datą 1948. W latach 1948-1999 ma arkady po 5
z dwóch stron, okna, szczyt i napis (zdjęcia 9 i 12). W 2026 zostaje elewacja ze zdjęcia. Woda 1979 ok. 1,5 m,
zgodnie ze zdjęciem 12. Sprawdzić: `index.html#1979`.

**Informacje o miejscach (przekazane przez właściciela, niepotwierdzone).** Baszta i popiersie (13): okolice
Świętojańskiej (baszta w modelu stoi przy kościele św. Piotra i Pawła). Znak wielkiej wody: ul. Konopnickiej przy
bazylice. Pierzeja ze zdjęcia 15: Rynek. Cerkiew: 52°42'27,6"N 21°05'03,7"E = 52.707667, 21.084361 (w przekazanej
liście dziesiętnie było błędne 52.713222); model ma ją w tym miejscu. Zdjęcia 2, 4, 8, 11, 16-19, 21: bez lokalizacji.

**Włączenie do `main` (30.12.2026).** Na polecenie właściciela: nowe sterowanie i Dom Rzemiosła.

**Amfiteatr i lata 90. (30.12.2026, tylko na gałęzi).** Miejsce i obrys sceny odczytane z LiDAR (niecka przy
ul. 3 Maja, środek widowni x=-419, y=236). Teren 56 × 56 m co 1 m (`tools/amfiteatr_teren.py` →
`data/amfiteatr.bin`). Ławki w łukach i mur według zdjęcia „Amfiteatr lata 70” z Dysku; liczba rzędów przybliżona.
Nowy przystanek na osi „lata 90.” (bez własnych zdjęć z tego okresu; amfiteatr także w 1979). Sprawdzić:
`index.html#1995`, etykieta „Amfiteatr”. **Patelnia czeka na odpowiedź**, czy to pawilon ze zdjęcia
„40-LECIE PRL” i gdzie stał.
**Następne: dworzec PKS** sprzed przebudowy na centrum handlowe (prośba właściciela).

**Piwnice pod Wzgórzem Abrahama (prośba właściciela, 30.12.2026), zrobione później, patrz „Wejście do środka” niżej.** Stan przed otrzymaniem materiałów: Z wyszukiwarki
(streszczenia, stron nie dało się otworzyć): piwnice pojezuickie z XVI w., po 1567 r.; wejście od ul. Baltazara,
u zbiegu z Benedyktyńską; plan bardzo nieregularny; rejestr zabytków 1997; otwarte dla zwiedzających od 2021 r.,
opiekuje się nimi Muzeum Regionalne; zimują w nich nietoperze. Brak wymiarów, planu i zdjęć.

**Dworzec PKS sprzed przebudowy (30.12.2026, tylko na gałęzi).** Właściciel podał Nowy Rynek 2/3A (3A to dziś mała
poczekalnia). Na klatkach Mapillary z 2022 r. ten sam budynek stoi przy Nowym Rynku (sklep Empik, napisy „PUŁTUSK”
i „PKS” na płytkach); obrys OSM nr 34. `miasto/dworzec.js`: skośny dach, przeszklenie, ściana z płytek, zegar,
ławki, budka, tablica. W latach 1979 i 1995. Wysokości oszacowane. Sprawdzić: `index.html#1995`, etykieta
„Dworzec PKS”. Do ustalenia: które sklepy obok (np. duża hala na południu) stały już w latach 90.; model pokazuje
ich dzisiejsze obrysy.

- **Dworzec PKS – zdjęcia z Dysku:** galeria „Zobacz zdjęcia” w opisie miejsca (11 zdjęć, `miasto/data/dworzec.json`, `miasto/foto/dworzec/`), plac z 8 stanowiskami, komin, na ścianie frontowej neon i pas płytek; dzisiejsze hale na placu ukryte w latach 1970–1999.
  - Jak sprawdzić: rok „lata 90.” → etykieta dworca → „Zobacz zdjęcia”.
  - Niesprawdzone: układ stanowisk i liczba „8” wzięte ze zdjęć po 2017 r. i z 1974 r., nie z lat 90. Prawa do zdjęć (pultusk24.pl, autorzy nieznani) niepotwierdzone.

- **Wejście do środka (nowy tryb, `miasto/wnetrze.js`):** osobna scena na three.js, chodzenie (gałka / WASD), rozglądanie, mały plan z położeniem.
  - Piwnice we Wzgórzu Abrahama: korytarze A, B, C, D, E, G, H, komora F, niskie komory J i K (tylko do zajrzenia). Rzut i wysokości według D. Stabrowskiej (ryc. 1, badania 1996 r.), skala odczytana ze skanu (30 px = 1 m). Zdjęcia w galerii: Muzeum Regionalne.
  - Poczekalnia dworca PKS (tylko „lata 90.”): ze zdjęć sprzed zamknięcia (ok. 2017 r.), wymiary hali przybliżone.
  - Jak sprawdzić: etykieta „Piwnice we wzgórzu” (od 1657 r.) lub „Dworzec PKS” → „Wejdź do środka”; albo adres z `?wejdz=piwnice` / `?wejdz=dworzec`.
  - Sprawdzone: przejście od wejścia do A, B, C, D, E, F, H; emulacja telefonu; wszystkie lata bez błędów.
  - Niesprawdzone: płynność na prawdziwym telefonie; różnice poziomów podłogi (w modelu płaska); zgodność wymiarów po remontach; położenie etykiety piwnic jest przybliżone (z ryc. 3); prawa do zdjęć muzeum niepotwierdzone.

**Włączenie do `main` (30.12.2026, drugie).** Na polecenie właściciela: amfiteatr, rok „lata 90.”, dworzec PKS
(model, plac, zdjęcia) i wejście do środka (piwnice, poczekalnia). Dopiski „tylko na gałęzi” powyżej są już nieaktualne.

**Wydajność (pomiar w przeglądarce bez karty graficznej, 30.12.2026).** Pobranie na start 6,2 MB, po 20 s 10,6 MB.
Trójkąty / wywołania rysowania: 2026: 1,48 mln / 91; lata 90.: 0,49 mln / 80; 1868: 0,40 mln / 45.
Silnik zostaje three.js. Płynności na telefonie nie zmierzono; w razie przycinania uprościć dalekie obiekty w 2026.

**Otwarte sprawy:**
- [ ] Sprawdzić na prawdziwym telefonie: płynność i chodzenie we wnętrzach.
- [ ] Patelnia: odłożona na prośbę właściciela (30.12.2026).
- [ ] Które budynki przy Nowym Rynku nie istniały w latach 90. (pytanie do właściciela).
- [ ] Prawa do zdjęć: powódź, dworzec (pultusk24.pl, autorzy nieznani), piwnice (Muzeum Regionalne).
- [ ] Piwnice: wymiary po remontach (poziomy i cegła poprawione, niżej).
- [ ] Zdjęcia z powodzi bez lokalizacji: 2, 4, 8, 11, 16–19, 21.

**Spacer i amfiteatr dziś (30.12.2026, tylko na gałęzi).** Spacer zaczyna się tam, gdzie patrzysz z góry (przy budynku
kilka metrów od ściany, od strony kamery), a „Z góry” wraca nad to samo miejsce. Dworzec zatrzymuje pieszego.
Amfiteatr jest też w 2026 jako zarośnięta ruina; wygląd ruiny umowny, bez dzisiejszych zdjęć.
- [x] Wejścia do piwnic na zboczu Wzgórza Abrahama: zrobione po otrzymaniu zdjęć (niżej).
- [ ] Zgłaszanie poprawek: czeka na wybór (mail i adres albo formularz Google).

**Wejścia do piwnic (30.12.2026, tylko na gałęzi).** `miasto/portale.js`: portal od strony parku według zdjęć z 2025 r.
i wyjście przy amfiteatrze (zbudowane tak samo, bez własnych zdjęć). Położenie: plan z ryc. 1 nałożony na mapę z ryc. 3
(trzy punkty zgadzają się co do kierunku i długości, skala z promienia widowni), dokładność kilku metrów. Tylko w 2026.
W spacerze podejście pod portal otwiera piwnice; po „Wyjdź” stoi się przed wejściem. Galeria: 3 zdjęcia z 2025 r.
(pominięte zdjęcia z widocznymi dziećmi).
- Jak sprawdzić: `index.html#2026` → „Piwnice we wzgórzu” → „Spacer” i idź w portal.
- [x] We wnętrzu schody przy wejściu i wyjściu (zrobione, niżej).
- [ ] Muzeum datuje korytarze nieco inaczej (do 1573 r.) niż badania (do 1583 r.); w opisie zostało „od ok. 1583 r.”.

**Włączenie do `main` (30.12.2026, trzecie).** Na polecenie właściciela: spacer od oglądanego miejsca, amfiteatr
w 2026 i wejścia do piwnic. Dopiski „tylko na gałęzi” powyżej są już nieaktualne.

**Schody w piwnicach (30.12.2026, tylko na gałęzi).** Biegi przy wejściu (1,6 m) i wyjściu (1,4 m, wysokość z badań),
nowa cegła, poręcze, rama drzwi i tabliczka, według zdjęć z 2025 r.; długość i liczba stopni przybliżone. Schodzi się
od góry; dojście na szczyt któregokolwiek biegu wyprowadza na zewnątrz (w spacerze przed odpowiedni portal).
Sprawdzone: przejście od wejścia do A–F i do wyjścia. Niesprawdzone: telefon.

**Karty obiektów (30.12.2026, tylko na gałęzi).** `miasto/karty.js`: wieża ratuszowa, cerkiew, piwnice, amfiteatr, dworzec;
przycisk „Karta obiektu” w opisie miejsca. Treść wzięta z tego, co już było w projekcie, bez nowej kwerendy.
Identyfikator karty = klucz z `MIEJSCA`. Litery A–E nadał Claude na podstawie źródeł modelu.
- Jak sprawdzić: `index.html#2026` → etykieta „Amfiteatr” → „Karta obiektu”.
- [ ] Właściciel lub muzeum: przejrzeć litery i daty.
- [x] Karty osady i synagogi: zrobione później.
- [ ] Widok „Co jest pewne?” nadal w starej skali.

**Włączenie do `main` (30.12.2026, czwarte).** Na zgodę właściciela: schody w piwnicach i pięć kart obiektów.
Dopiski „tylko na gałęzi” powyżej są już nieaktualne.

**Karty pozostałych miejsc i odnośniki (30.12.2026).** Karty: osada, kolegiata, zamek, kaplica, św. Piotr i Paweł,
św. Józef (na gałęzi). Sprawdzone adresy: `#rok`, błędny `#`, `?widok=spacer|foto0|nazwa miejsca`, `?wejdz=piwnice`;
błędne wartości otwierają rok 2026 bez błędów.

**Stan wody 1979: suwak (30.12.2026, tylko na gałęzi).** Właściciel: zdjęcia z wnętrza są z kolegiaty i nie pasują
do stanu wody w modelu; mogą pochodzić z różnych etapów powodzi, być może gdy woda już opadała.
Dodany suwak „Stan wody” (w opisie i przy porównaniu zdjęć), od ok. 0,3 do 1,9 m przy kolegiacie; domyślnie jak dotąd (1,3 m).
Zdjęcia 3 (wnętrze) i 10 (wejście) pokazują kolegiatę; z wielkości drzwi na zdjęciu 10 woda to z grubsza 1–1,5 m
(oszacowanie na oko, nie pomiar).
- Jak sprawdzić: `index.html#1979` → przesuwać „Stan wody”.
- [ ] Właściciel: w którą stronę zdjęcia z kolegiaty nie pasują i jaki poziom pasuje do którego zdjęcia.
- [ ] Potem: własny poziom wody dla każdego zdjęcia i daty etapów (kulminacja, opadanie).

**Włączenie do `main` (30.12.2026, piąte).** Na polecenie właściciela: suwak stanu wody i karty pozostałych miejsc.
Dopiski „tylko na gałęzi” i „na gałęzi” powyżej są już nieaktualne.

**Piwnice: poziomy i cegła (30.12.2026, tylko na gałęzi).** Według ryc. 2: A, B, C i G na jednym dnie, D, E i sala F
ok. 0,6 m wyżej, pochylnia na styku C i D. Poziomy odczytane z rysunku na oko (±0,2 m); J i K przyjęte jak F.
Cegła jaśniejsza, z szarą fugą, według zdjęć po remoncie. Sprawdzone: przejście od wejścia do A–F i do wyjścia.
- Jak sprawdzić: `index.html?wejdz=piwnice`, iść korytarzem C w stronę D.

**Włączenie do `main` (30.12.2026, szóste).** Na zgodę właściciela: poziomy i cegła w piwnicach.


**Album miasta (30.12.2026, tylko na gałęzi).** Z Dysku dodane 49 pozycji według `opisy-zdjec.csv`: 30 zdjęć z 1945 r.
(Archiwum Państwowe, wystawa „1945–1995–2015”), 18 pocztówek, zdjęć i akwarela z fotopolska.eu (1851–1925) oraz
pocztówka KAW z lat 1977–1980. Pliki w `miasto/foto/stare/`, opisy w `miasto/data/stare.json`. Przycisk „Album miasta”
otwiera całość; przy wieży, kolegiacie, zamku, kaplicy, św. Piotrze i Pawle i św. Józefie „Zobacz zdjęcia” pokazuje
tylko zdjęcia tego miejsca. Zdjęć nie ustawiałem na modelu (brak parametrów kamery).
- Jak sprawdzić: `index.html#2026` → „Album miasta”; dotknąć kolegiaty → „Zobacz zdjęcia”.
- Sprawdzone: 49 plików się wczytuje, filtry miejsc, brak błędów na stronie (komputer i widok telefonu w przeglądarce).
- [ ] Prawa: źródła są podpisane, ale zgody na publikację nie potwierdziłem (archiwum, fotopolska, KAW).
- [ ] Zostały na Dysku: 47 zdjęć z mediów społecznościowych (poz. 1–47 w CSV; część bez autora, dwie to rekonstrukcje SI),
      7 porównań 1979/2023 z Pułtusk24, nowe zdjęcia piwnic i dworca.

**Włączenie do `main` (30.12.2026, siódme).** Na zgodę właściciela: „Album miasta” (49 pozycji).

**Chodnik przy Rynku w latach 90. (30.12.2026, tylko na gałęzi).** Według właściciela w latach 90. wokół Rynku był chodnik
podobnie jak dziś, a model miał tam sam bruk. Dodany chodnik z płyt przy pierzejach i krawężnik. Przebieg i szerokość
wzięte z dzisiejszego układu (dane 2026), nie z pomiaru zdjęć z lat 90.; środek Rynku bez zmian.
- Jak sprawdzić: `index.html#1995`, popatrzeć na Rynek z bliska.
- Sprawdzone na zrzutach z przeglądarki, bez błędów na stronie.
- [x] Ten sam chodnik w 1979 r.: tak, na polecenie właściciela (niżej).

**Chodnik także w 1979 r. (30.12.2026).** Na polecenie właściciela ten sam chodnik co w latach 90.; sprawdzony na zrzucie
przy obniżonym suwaku wody, bez błędów.

**Włączenie do `main` (30.12.2026, ósme).** Na zgodę właściciela: chodnik przy Rynku w 1979 r. i w latach 90.
Dopisek „tylko na gałęzi” powyżej jest już nieaktualny.

**Synagoga (30.12.2026, tylko na gałęzi).** Model w `miasto/synagoga.js`, widoczny w latach 1875, 1914, 1939 i 1945.
Miejsce: ul. Kotlarska 14 według Geoportalu (działka 223/1). Współrzędne z hasła encyklopedycznego (52.705, 21.083889)
leżą ok. 450 m na zachód, poza Kotlarską, więc ich nie użyłem. Bryła według zdjęć: dwa piętra, okulus nad portalem,
okna łukowe, pilastry, gzymsy, trójkątny szczyt, dach czterospadowy. Dzisiejsze domy z tego miejsca znikają w tych latach.
Do albumu doszło 6 zdjęć synagogi (razem 55).
- Jak sprawdzić: `index.html#1914` → dotknąć „Synagoga”.
- Sprawdzone na zrzutach 1914 i 1945, bez błędów na stronie.
- Założenia: front równolegle do Kotlarskiej; wymiary 16 × 22 m, wysokość ścian 9 m (z oszacowania ze zdjęć);
  barwy przypuszczalne; liczba okien w bocznej ścianie (6) i wygląd tyłu przybliżone.
- Kolorowego obrazka z portykiem i trzema oknami (poz. 34, rekonstrukcja SI) nie użyłem: nie zgadza się ze zdjęciami.
- [x] Właściciel: ustawienie frontem do ulicy potwierdzone (niżej).
- [ ] Właściciel: czy po prawej stał przylegający dom.
- [ ] Prawa do zdjęć z mediów społecznościowych niepotwierdzone.
- [ ] Data 1825 (plan) dotyczy wcześniejszej synagogi przy Waliszewie; tej nie ma w modelu.

**Synagoga – potwierdzenie (30.12.2026).** Właściciel: front był od ulicy Kotlarskiej, na wprost był Ogródek Jordanowski.
To zamyka założenie o ustawieniu; opis w modelu poprawiony. Samego ogródka nie modelowałem.

**Włączenie do `main` (30.12.2026, dziewiąte).** Na zgodę właściciela: synagoga i 6 jej zdjęć.
Dopisek „tylko na gałęzi” przy synagodze jest już nieaktualny.

**Ogródek Jordanowski (30.12.2026, tylko na gałęzi).** Naprzeciw synagogi; widoczny w latach 1939–1995 (dziś się zmienił).
Granica z dzisiejszej pętli alejek, ogrodzenie ze słupkami, bramy, ławki i drzewa według zdjęć z lat 60.
- Jak sprawdzić: `index.html#1995` → „Ogródek Jordanowski”.
- Sprawdzone na zrzutach, bez błędów na stronie.
- Założenia: początek w 1939 r. (nie wiem, od kiedy istniał), rozstawienie drzew, ławek i bram umowne.
- Zdjęć ogródka nie dodałem do albumu: to prywatne zdjęcia z rozpoznawalnymi dziećmi.
- [ ] Właściciel: co stało w środku (piaskownice, huśtawki, budynek)?

**Włączenie do `main` (30.12.2026, dziesiąte).** Na zgodę właściciela: Ogródek Jordanowski.
Dopisek „tylko na gałęzi” przy ogródku jest już nieaktualny.

**Nowy wygląd według projektu właściciela (30.12.2026, tylko na gałęzi).** Nagłówek „Pułtusk · Powrót do przeszłości”,
menu i kompas w złotych obwódkach, etykiety i pinezki zdjęć, zwijana karta miejsca ze zdjęciem, oś czasu ze strzałkami,
zakładki Z góry / Spacer / Zdjęcia / Źródła, cieplejsze światło latem. Po przeglądzie `/simplify`: dolny panel to jeden
kontener, usunięte powtórzone reguły, strzałki osi mają właściwy stan.
- Jak sprawdzić: otworzyć stronę na telefonie i na komputerze.
- Sprawdzone na zrzutach (telefon, telefon poziomo, komputer), bez błędów na stronie; prawdziwy telefon nie.
- Pominięte z `/simplify`: płótno 3D nadal rysuje się pod dolnym panelem (zmiana dotykałaby wielu miejsc),
  stałe wysokości w `kadr()` zostają.
- Różnice wobec projektu: samo miasto to nasz model, nie grafika z obrazka.

**Włączenie do `main` (30.12.2026, jedenaste).** Nowy wygląd. Właściciel: „Wypychaj nie pytając” – odtąd gotowe zmiany
idą na stronę bez pytania. Dopisek „tylko na gałęzi” przy nowym wyglądzie jest już nieaktualny.

**Mur obronny i relikty w jezdni (30.12.2026).** Nowy moduł `miasto/mury.js` zastąpił zmyślony pierścień wokół wyspy.
- Źródła z folderu „Mur obronny”: wytyczne właściciela, K. Wiśniewski s. 147–150, W. Pela 1980, karta baszty, zdjęcia.
- Mur tylko od zachodu (brama na Benedyktyńskiej – zakrystia – baszta – brama główna – baszta południowa),
  grubość 1,4 m, wysokość 6,1–6,3 m, od miasta wnęki z łukami. Baszta: korona według zdjęć.
- Rok 1657 bez bramy na Benedyktyńskiej i bez baszty przy zakrystii; po 1818 tylko baszta z resztkami muru.
- W 2026 w jezdni leży mozaika reliktów z pasami, wyprostowana ze zdjęć M05 i M06 (fot. Tomasz Gajewski).
- Album „Mury i baszta” (8 zdjęć) i karta obiektu.
- Jak sprawdzić: epoka 1657 (mur, brama), 1868 (baszta pod dachem), 2026 (Świętojańska przy moście).
- Nie sprawdzone lub przybliżone: położenie mozaiki co do metra i skos pasów; odcinek południowy (z samej
  odległości 150 m); wygląd bram i zwieńczenie muru (domyślne); telefon.
- Prawa do zdjęć: fotopolska i T. Gajewski – niepotwierdzone. Forum zamkidwory.forumoteka.pl zablokowane w sieci.

**Mozaika: skos (31.12.2026).** Po uwagach właściciela relikty w jezdni są obrócone o ok. 15° w prawo względem
ulicy, a pasy biegną prawie wzdłuż niej. Kąt ustawiony według wskazania, nie pomiaru.

**Ekran „90% to miasto” (31.12.2026, etapy 2–5 z planu na noc).**
- Na dole tylko kapsułka ‹ rok ›; dotknięcie roku otwiera oś czasu na całą szerokość. Mniejsze logo, w spacerze jeszcze mniejsze.
- Menu ☰ na 85% szerokości: Odkrywaj (widok, spacer, miejsca z wyszukiwarką, zdjęcia, kalendarium), Przeżyj historię,
  O projekcie (źródła, wiarygodność, pełny ekran, widok startowy).
- Karta miejsca zwija się gestem w dół do paska, drugi gest ją chowa.
- W spacerze gałka pojawia się pod lewym kciukiem i znika po puszczeniu; prawa połowa ekranu to rozglądanie.
  Przy ciekawym miejscu pojawia się podpowiedź.
- Jak sprawdzić: na telefonie – rok, menu, gest na karcie, spacer.
- Sprawdzone w przeglądarce o wymiarach telefonu (390×760), bez błędów; prawdziwy telefon i komputer po tej zmianie nie.
- Nie zrobione: samochody, „Pamiętam to miejsce”, zgłoszenia, dodawanie zdjęć (brak serwera), dzień/noc i dźwięki,
  autorzy i wsparcie (brak danych).

**Mozaika i szerokość jezdni (31.12.2026).** Po kolejnej uwadze właściciela (kąt i zbyt szeroki chodnik) zdjęcie
M06 jest zrzutowane na płaszczyznę jezdni w metrach (ogniskowa i kąty z linii zbiegu), a mozaika leży w modelu
w tych samych proporcjach: pasy wzdłuż ulicy, pas reliktów w skos ok. 20°. Zastępuje to wcześniejsze obroty na oko.
Jezdnia Świętojańskiej na odcinku przy bramie i dalej ku rynkowi jest poszerzona z ok. 6 m do ok. 9,2 m
(`poszerz()` w `miasto/miasto.js`), chodniki, słupki, latarnie i auta przesunięte razem z krawężnikami.
Lata 90. mają ten sam układ chodników i krawężników co 2026 (wskazanie właściciela).
- Jak sprawdzić: 2026 i lata 90., spacer Świętojańską od strony mostu ku rynkowi.
- Nie sprawdzone: szerokość jezdni wynika z jednego zdjęcia (dokładność rzędu 0,5–1 m); położenie mozaiki
  wzdłuż ulicy co do metra; widok na prawdziwym telefonie.

**Wejścia do piwnic w dawnych latach (31.12.2026, prośba właściciela).** `miasto/portale.js`, trzy stany:
1657–1939 – trzy wejścia (środkowe, przy dzisiejszym wyjściu i trzecie, korytarz B) z drewnianymi drzwiami;
wygląd domyślny, bo nie ma rycin. 1945–1999 – jak w badaniach z 1996 r.: tylko środkowe (otwór w sklepieniu,
rampa, drzwi z betonowym nadprożem), wyjście zamurowane, trzecie zasypane gruzem. 2026 – bez zmian.
W latach przed 2026 we wnętrzu nie ma tabliczki „Uwaga! Niski strop” ani stopni i poręczy z remontu.
- Jak sprawdzić: rok 1657 lub 1979 → „Piwnice we wzgórzu” → „Spacer”, obejść zbocze i wejść w drzwi.
- Nie sprawdzone: wygląd przed 1945 r. (brak źródeł); położenie trzeciego wejścia wyliczone z planu (kilka metrów);
  wejście spacerem w dawnych latach na telefonie. Beczki i worki we wnętrzu są takie same we wszystkich latach.

### Plan na noc 30/31.12.2026 (wykonany)

Punkty 1–6 są zrobione. Kolejność według ważności. Każdy etap po sprawdzeniu trafia do `main`, z wpisem w dzienniku.

1. **Mur obronny.** Przebieg tylko od zachodu (ok. 450 m), wnęki z łukami, baszta według zdjęć, brama
   na Świętojańskiej, mozaika reliktów w jezdni, album i karta.
2. **Ekran „90% to miasto”.** Mniejsze logo (w spacerze jeszcze mniejsze), mała kapsułka ‹ rok › zamiast dolnych
   paneli, pełna oś czasu po dotknięciu roku, karta miejsca zwijana gestem w dół.
3. **Menu ☰ na ok. 85% szerokości.** Sekcje: Odkrywaj Pułtusk, Przeżyj historię, Twoje miasto, O projekcie.
   Tylko pozycje, które działają; reszta nie udaje, że działa.
4. **Sterowanie.** Joystick pojawia się w miejscu dotknięcia i znika po puszczeniu; przycisk pełnego ekranu.
5. **Podpowiedzi w spacerze.** Przy miejscu mały komunikat „Poznaj historię” lub „Zobacz dawne zdjęcia”.
6. **Samochody.** Lepsze bryły, jeśli starczy czasu.

**Wymaga Twojej decyzji (w nocy nie robię):** „Pamiętam to miejsce”, dodawanie zdjęć i wspomnień, zgłoszenia
nieścisłości – strona nie ma serwera; trzeba ustalić, dokąd trafiają wpisy, kto je zatwierdza i na jakich zasadach.
Także „Wspieraj projekt”, autorzy i partnerzy (potrzebne dane od Ciebie) oraz dźwięki miasta (potrzebne nagrania).

### 2026-12-31 — Kolegiata: wejście do środka, polichromia ze zdjęć
**Zrobione**
- Chodzone wnętrze bazyliki (`miasto/kolegiata.js`): nawa i nawy boczne, prezbiterium z apsydą, kaplica biskupa Noskowskiego, chór z organami, ołtarze, ławki, ambona. Układ według rzutu z 1936 r. (Chyczewski), wymiary przybliżone.
- Polichromia sklepienia i pas wnęk „typu pułtuskiego” wycięte ze zdjęcia z katalogu UKSW (nr 12) i wyprostowane (`foto/kolegiata/sklep.webp`, `pas.webp`). Tarcze z girlandami, apostoł i góra ołtarza też ze zdjęć.
- Stan zależny od roku: bielone ściany przed 1987, odsłanianie 1987–2000 (tylko prezbiterium), polichromia po 2000; wyposażenie barokowe od 1721.
- Przycisk „Z bliska” do oglądania malowideł.

**Jak sprawdzić**: rok 2026 → Kolegiata → Wejdź do środka (albo `?wejdz=kolegiata#2026`); spojrzeć w górę i nacisnąć „Z bliska”; porównać z rokiem 1868.

**Niesprawdzone / przybliżone**
- Nie testowane na prawdziwym telefonie.
- Pas wnęk po stronie południowej powtarza motywy z północnej; sklepienie dalej niż ok. 20 m jest odbiciem lustrzanym. Koncha w apsydzie jest rysowana, nie ze zdjęcia.
- Obrazy w ołtarzach to zaślepki.
- **Prawa do zdjęć UKSW (fot. MW 2019) niepotwierdzone** — przed szerszym udostępnieniem zapytać.

### 2026-12-31 (cd.) — Kolegiata: ambona, ołtarze, album
**Zrobione**
- Pas wnęk z prostego zdjęcia (UKSW nr 16): sześć wnęk z prawdziwymi postaciami, powtarzanych co 12 m.
- Ołtarze boczne i epitafia wycięte ze zdjęcia nawy (nr 09), obraz w ołtarzu głównym z tego samego zdjęcia. Ambona bryłowa ze schodami i baldachimem.
- Album „Wnętrze kolegiaty” (przycisk „Zdjęcia” w środku), 10 zdjęć z podpisami źródeł.
- Kod i zdjęcia kolegiaty pobierają się dopiero po wejściu; podczas pobierania napis „Wczytuję malowidła…”.

**Jak sprawdzić**: 2026 → Kolegiata → Wejdź do środka; obejrzeć ambonę (po lewej, przed prezbiterium), ołtarze, „Zdjęcia”.

**Niesprawdzone / przybliżone**
- Nie testowane na prawdziwym telefonie.
- Zdjęcie nawy ma tylko 600×400 px, więc ołtarze z bliska są nieostre. Potrzebne zdjęcia ambony i każdego ołtarza na wprost.
- Ustawienie ołtarzy i ich przypisanie do miejsc jest przybliżone.
- **Prawa niepotwierdzone** dla zdjęć w albumie i wycinków: UKSW (fot. MW 2019), gdziebytudalej.pl (ma znak ©), publikacja z 1936 r.
- Wikimedia Commons ma kategorię „Basilica of the Annunciation in Pułtusk” (zdjęcia na wolnych licencjach) — nie udało się jej pobrać (limit zapytań); spróbować ponownie.

### 2026-12-31 (cd.) — Kolegiata i dzwonnica z zewnątrz
**Zrobione** (według zdjęć 05, 07, 08 i publikacji z 1936 r. z Dysku)
- Fasada zachodnia: portal z czerwonymi drzwiami, okno nad nim, pilastry i gzymsy szczytu, duże okno w szczycie, data „A D 1449” (tylko po 2000 r.).
- Otwarte latarnie z krzyżami na kopułach; wieżyczka nad szczytem w dwóch kondygnacjach z galeryjką.
- Dzwonnica porównana ze zdjęciem z 1936 r. – zgodna, bez zmian.

**Jak sprawdzić**: obrócić widok na kolegiatę od strony zachodniej.

**Niesprawdzone**: telefon. Od kiedy jest data na szczycie – nie wiadomo.

**Commons**: kategoria dzwonnicy ma 12 zdjęć na licencjach CC (J. Dyr, Januszk57, Bazie, M. Białek, K. Cieślik, Zala i in.); pobranie plików odrzucone kodem 429. Trzeba je ściągnąć ręcznie na Dysk albo spróbować kiedy indziej.

### 2026-12-31 (cd.) — Rynek w dzień targowy
**Zrobione** (według zdjęć z Dysku „Rynek i ratusz”: 1898–1915 i 1907)
- Tłum na Rynku w dzień targowy (lata przed 1950 r., bez zimy i ruin): postacie z nogami, rękami, czapkami i chustami, część z koszykami; 260 na telefonie, 460 na komputerze.
- Płócienne namioty obok kramów (po 1850 r.).
- 1914 i 1939: drewniany płot wokół ratusza i fryz z laskowaniami pod gzymsem niskiej części.

**Jak sprawdzić**: rok 1914, Rynek z góry i z poziomu pieszego.

**Niesprawdzone**: płynność na telefonie. Stroje i rozmieszczenie ludzi są poglądowe.

**Do wyjaśnienia**: opis wieży w 1939 r. mówi, że stary ratusz rozebrano po 1902 r. i dopiero wtedy postawiono neogotycką remizę. Pocztówka z datą 30.06.1902 pokazuje już ten neogotycki budynek i podpisuje go „Ratusz”. Tekstu nie zmieniałem.

### 2026-12-31 (cd.) — Dzwonnica: wejście na górę i widok na miasto
**Zrobione** (według folderu „Dzwonnica kolegiaty” na Dysku)
- Nowe miejsce „Dzwonnica” (lata 1806–2026) z przyciskiem „Wejdź do środka”: izba dzwonów ok. 18 m nad placem, cztery okna na prawdziwy model miasta w wybranym roku, chodzenie i rozglądanie, plan z kierunkami na Rynek i bazylikę.
- Wnętrze: cegła, belki, konstrukcja i dwa dzwony (napis „A 1957 D” od 1957 r., wcześniej bez napisu i drewniana konstrukcja), zejście ze schodami (po 2019 r. metalowe).
- Bryła z zewnątrz: żaluzje w oknach, pasy boniowania, krzyż na iglicy.
- Opis wieży ratuszowej (1914 i 1939) poprawiony: neogotycki budynek widać już na pocztówce z 1902 r.

**Jak sprawdzić**: `index.html?wejdz=dzwonnica`, także z `#1914`.

**Niesprawdzone**: prawdziwy telefon. Układ i liczba dzwonów, wymiary izby i barierki są poglądowe. W oknach pominięto żaluzje, żeby było widać miasto.

**Prawa do zdjęć**: zdjęcia wnętrza z pultusk24.pl służyły tylko za wzór, nie są na stronie.

### 2026-12-31 (cd.) — Odgłos kroków
**Zrobione**: kroki liczone w przeglądarce (bez plików), inne na bruku, śniegu, w wodzie, na deskach dzwonnicy, kamieniu kolegiaty i ziemi piwnic; we wnętrzach z pogłosem. Wyłącznik w menu (pamiętany na urządzeniu).

**Jak sprawdzić**: „Spacer po mieście” albo wejście do wnętrza i ruch.

**Niesprawdzone**: brzmienie na słuch i prawdziwy telefon (iPhone może wyciszać dźwięk przełącznikiem z boku).

### 2026-12-31 (cd.) — Płynność chodzenia
**Zrobione**: dalekie auta rysowane prostszym modelem (z bliska, do 40 m, bez zmian), duże siatki miasta podzielone na kwartały 160 m, w spacerze cienie przeliczane rzadziej (co ok. 33 m zamiast 13 m).

**Pomiar** (przeglądarka bez karty graficznej, ekran telefonu, spacer, średnia z 4 kierunków): 2026: 1,33 → 0,73 mln trójkątów na klatkę, cienie 1,16 → 0,61 mln; 1914: 0,32 → 0,27 mln. Wywołań rysowania więcej (2026: 99 → 158).

**Niesprawdzone**: liczba klatek na prawdziwym telefonie.

### 2026-12-31 (cd.) — Krzyżyk na karcie, powitanie i przewodnik
**Zrobione**: karta zamyka się krzyżykiem (zamiast „Zwiń”), zostaje mała plakietka z nazwą. Przy pierwszej wizycie powitanie o mieście i 7 kroków z podświetlaniem przycisków; można pominąć krzyżykiem. Powrót: menu → „O mieście i jak korzystać”.

**Jak sprawdzić**: otworzyć stronę w oknie prywatnym.

**Niesprawdzone**: prawdziwy telefon. Tekst o mieście do akceptacji właściciela. Włączone do `main` za zgodą właściciela.

### 2026-12-31 (cd.) — Wyostrzanie po zatrzymaniu
**Zrobione**: gdy widok stoi ok. sekundy, obraz rysowany jest w wyższej rozdzielczości (do 2,5× zamiast 2×, także po obniżeniu na słabym telefonie); przy ruchu wraca poprzednia. Jeśli ostra klatka trwa ponad 120 ms, wyostrzanie się wyłącza.

**Jak sprawdzić**: na telefonie zatrzymać się przed kolegiatą i porównać krawędzie po sekundzie.

**Niesprawdzone**: prawdziwy telefon. Przełączenie sprawdzone w przeglądarce bez karty graficznej z wyłączonym zabezpieczeniem.

### 2026-12-31 (cd.) — Czysty ekran ładowania i znacznik przewodnika
**Zrobione**: ekran ładowania zakrywa cały interfejs (wcześniej przebijała karta z „Album miasta” i przyciski). Znacznik `intro` w pamięci przeglądarki zapisuje się już przy pokazaniu przewodnika, więc odświeżenie go nie powtarza.

**Jak sprawdzić**: okno prywatne – przewodnik raz, po odświeżeniu już nie.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Bez przycisku „Album miasta” na karcie
**Zrobione**: przycisk usunięty z karty na prośbę właściciela; album otwiera się z menu → „Archiwalne fotografie”.

**Jak sprawdzić**: otworzyć kartę dowolnego miejsca, potem menu.

### 2026-12-31 (cd.) — Wyostrzanie po zatrzymaniu wycofane
Właściciel zgłosił chwilowy zanik obrazu przy ruszaniu i zatrzymaniu. Przyczyną najpewniej była zmiana rozdzielczości płótna przy każdym przełączeniu, więc funkcję usunięto. Do sprawdzenia na telefonie, czy zanik ustąpił.

### 2026-12-31 (cd.) — Zamek: kominy
**Zrobione**: kominy wzdłuż kalenicy zamku dla epok 1806–1945, na podstawie zdjęcia `1945_archiwum-1945-25.jpg` z Dysku (rozmieszczenie przybliżone). Dzisiejszego zamku nie zmieniano – brak zdjęć.

**Jak sprawdzić**: rok 1914, miejsce „Zamek biskupów płockich”.

**Otwarte pytania**: (1) na którym skrzydle stoi frontonik ze zdjęcia z 1945 r.; (2) zdjęcie podpisane „1945” pokazuje zamek z dachem, a w modelu 1945 jest spalony – przed pożarem czy po odbudowie dachu?

**Niesprawdzone**: prawdziwy telefon. Zdjęcia z Wikimedia Commons nie pobrane (limit zapytań, 429).

### 2026-12-31 (cd.) — Narew, mosty i ikonki w menu
**Zrobione**: trzciny kępami przy brzegach (zimą suche), do 14 płaskodennych łodzi w płytkiej wodzie (bez zim), mosty z poręczami na słupkach zamiast pełnych ścian, drewniane mosty na palach. Nowy plik `miasto/rzeka.js`. Emoji w menu zastąpione jednolitymi ikonami SVG.

**Jak sprawdzić**: widok Narwi przy zamku i Most Świętojański; otworzyć menu.

**Uwaga**: trzciny i łodzie to dekoracja wyliczona z kształtu terenu, nie rekonstrukcja. Mostów nie porównano ze zdjęciami.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Okienko „Co nowego”
**Zrobione**: powracający widzą raz listę zmian; nowi dostają tylko przewodnik. Lista jest też w menu → „Co nowego”. Treść w `miasto/nowe.js`: po większej zmianie dopisać wpis na początku listy z nowym `id` (data).

**Jak sprawdzić**: menu → „Co nowego”.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Żart w osadzie
**Zrobione**: w spacerze po grodzie (XIII w.) mieszkańcy zauważają obcego, podskakują i pieklą się w komiksowych dymkach bez słów; przy bramie człowiek w kapturze prosi: „Kierowniku, daj złotego!”, a gdy odchodzisz: „Chociaż denara!”. Plik `miasto/obcy.js`. To zabawa, nie rekonstrukcja – postaci nie pochodzą ze źródeł.

**Jak sprawdzić**: rok XIII w. → menu → „Spacer po mieście”.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Szybka zmiana widoku
**Zrobione**: okrągły przycisk pod pełnym ekranem przełącza widok z góry i spacer (ikona pokazuje, dokąd przełączy). Pozycje w menu zostały. Dopisany krok w przewodniku.

**Jak sprawdzić**: stuknąć ludzika po prawej, potem mapę.

**Niesprawdzone**: prawdziwy telefon, iPhone bez pełnego ekranu.

### 2026-12-31 (cd.) — Ikona strony
**Zrobione**: ikona karty przeglądarki (`favicon.svg`, `favicon.png`) i ikona na ekran telefonu (`apple-touch-icon.png`) z wieżą z logo.

**Jak sprawdzić**: odświeżyć stronę i spojrzeć na kartę.

**Niesprawdzone**: wygląd w Safari i po dodaniu do ekranu głównego.

### 2026-12-31 (cd.) — Wyciszanie kroków
**Zrobione**: okrągły przycisk głośnika w spacerze (pod przyciskiem widoku) i we wnętrzach (z lewej u góry). Ustawienie pamięta przeglądarka.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Powódź w kolegiacie
**Zrobione**: w roku 1979 w środku stoi woda (tyle, ile na zewnątrz przy kolegiacie, z suwakiem), jest łódź, a widok jest z wysokości łodzi. Kroki brzmią jak w wodzie. Podstawa: zdjęcia „Kolegiata w wodzie” i „Łodzie we wnętrzu kościoła” z albumu powodzi.

**Uwaga**: poziom wody we wnętrzu przybliżony (nie mierzono progu ani posadzki).

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Alejki Gomulickiego i popiersie
**Błąd**: alejki nad kanałem były w modelu ulicą z zaparkowanymi autami, a popiersia nie było.

**Zrobione**: deptak bez aut; od 1974 r. popiersie z cokołem i napisami oraz świerki; od 2019 r. płyty, róże, latarnie, ławki i żelazne ogrodzenie przed basztą; karta miejsca z historią. Plik `miasto/alejki.js`. Źródła: plik z Dysku `00_Historia_i_zrodla.md`, Ciechanowskie Zeszyty Literackie XXI (s. 29–34), zdjęcie M08 (fot. T. Gajewski – tylko jako wzór, nieopublikowane).

**Do potwierdzenia**: położenie popiersia (odczytane z ujęcia M08); rozstawienie latarni i ławek umowne.

**Niezrobione**: arkady (nie wiadomo, przy którym budynku), mural z 2022 r., mostki. Strony pultusk.pl, crrip.pl i powiatpultuski.pl zrywały połączenie, pultusk24.pl odmówiło (403).

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Popiersie i cokół od nowa
**Zrobione**: `miasto/pomnik.js` – rzeźbiona głowa z włosami i wąsami, płaszcz z klapami i fularem, patyna na brązie; fazowany cokół z fakturą piaskowca, fryz z trzema herbami, ryte napisy. Wzór: zdjęcia z Ciechanowskich Zeszytów Literackich i M08 (nieopublikowane).

**Uwaga**: to rzeźba na wzór zdjęć, nie skan – podobieństwo przybliżone, herby uproszczone. Lepszy efekt dałby skan telefonem (Scaniverse/Polycam, plik GLB).

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Przycisk dźwięku na głównym ekranie
**Zrobione**: głośnik widać także w widoku z lotu (pod przyciskiem zmiany widoku); po wyłączeniu jest przekreślony. Wycisza kroki i film o meteorycie; wybór zapamiętany w przeglądarce.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Suwak wody na głównym ekranie
**Zrobione**: w roku 1979 na dole ekranu jest suwak „Woda” z poziomem przy kolegiacie (ten sam co w karcie).

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Zdjęcia popiersia
**Zrobione**: w karcie „Alejki i popiersie Gomulickiego” przycisk „Zobacz zdjęcia”: M08 (fot. Tomasz Gajewski), popiersie z publikacji, powódź 1979, dom przy Rynku 37.

**Uwaga**: praw do tych zdjęć nie potwierdzono. Zdjęć z dziećmi (1959, 1980) nie dodano.

**Niesprawdzone**: prawdziwy telefon.

**Decyzja właściciela (31.12.2026)**: zdjęcie popiersia fot. Tomasza Gajewskiego zostaje na stronie.

### 2026-12-31 (cd.) — Drzewa przy pomniku
**Zrobione**: zamiast stożków modrzewie z gałązkami i igłami oraz cis przy popiersiu (`miasto/iglaki.js`); w roku 1979 (kwiecień) modrzewie są gołe.

**Niesprawdzone**: prawdziwy telefon (płynność).

### 2026-12-31 (cd.) — Alejki dokończone i św. Jan Nepomucen
**Zrobione**: figura Nepomucena na cokole przed Domem Rzemiosła (od 2000 r.) z kartą i zdjęciami; plac z szachownicą i ławkami, wierzby, róże, schodki do kanału i lilie (od 2019 r.); mural na murze przy baszcie (od 2022 r.). Źródła: foldery na Dysku (zdjęcia z Wikimedia Commons z licencjami, pocztówka MRP w domenie publicznej; M02 i M07 T. Gajewskiego tylko jako wzór).

**Uwaga**: malowidło muralu to ilustracja, układ prawdziwego muralu nie jest znany; miejsce według artykułu („w alejkach, przy baszcie”). Kładek nad kanałem poza mostami nie ustalono. Przedwojennego miejsca Nepomucena nie wstawiono – brak dokładnego położenia.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — Dom Polonii
**Zrobione**: ryzalit z bramą i frontonem, most bramny z łukiem, balustradami i latarniami (można po nim przejść), strzelnice i chorągiewki na wieżyczkach (od 1989 r.); scena z pasiastym dachem i ławki (od 2000 r.); cztery zdjęcia z Wikimedia Commons w karcie zamku. Plik `miasto/zamek.js`.

**Uwaga**: wymiary dobrane na oko ze zdjęć 2007–2009; dzisiejszy wygląd sceny niepotwierdzony. Domek Ogrodnika, schody od parku i alejki parkowe (DP40, DP94–96) – jeszcze nie.

**Następne**: przystań wodna (zapowiedziana przez właściciela).

**Niesprawdzone**: prawdziwy telefon; przejście po moście w spacerze.

### 2026-12-31 (cd.) — wylew Narwi
**Zrobione**: suwak wody w 1979 r. idzie od zera (rzeka w korycie) do 0,6 m ponad poziom przyjęty w modelu; woda pojawia się tylko tam, dokąd może dopłynąć od koryta po terenie (`miasto/wylew.js`). Stragany na targowisku mają stałą wysokość.

**Czego to nie liczy**: przepływu i czasu; wałów węższych niż siatka terenu (8 m); zmian terenu od 1979 r. Poziom powodzi jest nadal przybliżony, nie z wodowskazu.

### 2026-12-31 (cd.) — przewodnik podczas ładowania
**Zrobione**: przy pierwszej wizycie przewodnik startuje od razu nad ekranem ładowania, z postępem w procentach; najpierw kroki z samym tekstem, kroki wskazujące przyciski po zbudowaniu miasta.

**Niesprawdzone**: prawdziwy telefon i wolne łącze. Podczas samego budowania miasta przyciski przewodnika mogą reagować z opóźnieniem.

### 2026-12-31 (cd.) — szybszy start i samochody
**Pomiar** (emulowany telefon, 8 Mb/s, opóźnienie 80 ms, grafika programowa w kontenerze): przed zmianami ok. 17 s, po zmianach ok. 5,4 s; przed pokazaniem miasta 4366 KB → 2520 KB. Najdłużej trwała pierwsza klatka (przygotowanie shaderów po kolei).

**Zrobione**: shadery przygotowywane razem przed pierwszą klatką; pełne niebo HDR po starcie; pliki pobierane równolegle (lista `preload` w `index.html` – po dodaniu modułu warto go dopisać); tekstury i niebo w WebP. Samochody: nowy `miasto/auta.js` (sedan, hatchback, SUV), około połowy mniej.

**Niesprawdzone**: prawdziwy telefon – tam czasy będą inne; serwer Vercel (pomiar na lokalnym z gzip).

### 2026-12-31 (cd.) — ogrodzenie Domu Polonii
**Zrobione** (od 2000 r.): mur z daszkiem i słupkami od ulicy z furtą, drewniana krata po obu stronach wieżyczek, żelazna bramka.

**Przybliżone**: przebieg muru i płotu ze zdjęć, bez mapy; boki i stronę od parku zostawiłem – trzeba zapytać właściciela.

### 2026-12-31 (cd.) — ogrodzenie dookoła parku
**Zrobione**: mur od mostu na Podzamczu przez róg przy kaplicy, wzdłuż Słowackiego i Gajkowicza aż do kładki przez Narew (według właściciela: „od Podzamcza mostku do kładki”, zdjęcie mapy). Przerwy na ścieżkach.

**Niepotwierdzone**: strona, którą idzie (zachodnia i południowa granica parku), oraz wygląd na tym odcinku (przyjąłem taki sam mur jak od frontu).

### 2026-12-31 (cd.) — przystań
**Zrobione** (od 2000 r.): pomosty i zacumowane łodzie w dwóch zatokach pod zamkiem, karta „Przystań nad Narwią”. Plik `miasto/przystan.js`.

**Przykładowe**: układ pomostów i łodzie – nie ma zdjęć z bliska; miejsce według zdjęcia satelitarnego przysłanego przez właściciela. Od kiedy przystań istnieje – niesprawdzone.

### 2026-12-31 (cd.) — port według zdjęcia satelitarnego
**Zrobione**: łodzie i pomosty przestawione według zdjęcia właściciela, pawilon portu, parasole tarasu, dwa pola kortów.

**Niesprawdzone**: wygląd z bliska (łodzie, pawilon, korty); brzeg w modelu różni się od zdjęcia o kilka metrów. Obiekt w kształcie podkowy na wschód od portu jest w mapie jako budynek – możliwe, że to amfiteatr; zapytać.

### 2026-12-31 (cd.) — osada nałożona na dzisiejsze miasto
**Zrobione**: w 2026 r. z menu („Osada pod dzisiejszym zamkiem”) albo z karty zamku można nałożyć osadę z XIII w.; suwak „Dziś – XIII w.”, kolory: z wykopalisk / domyślne. Pliki `miasto/nakladka.js`, `miasto/miasto.js`.

**Dokładność**: położenie do kilku metrów (rysunek z artykułu 2017 dopasowany do obrysu zamku). Z 32 odkrytych chat 24 wypadają na dziedzińcu, 6 pod murami zamku, 2 tuż obok.

**Uwaga**: chaty stoją na dzisiejszym poziomie gruntu, a warstwy osady leżały niżej. Wał, most i wysokości są hipotezą.

**Poprawka po uwadze właściciela – wykop pod Rynkiem**: przeniesiony z północnej części Rynku (bliżej kolegiaty) w okolice fontanny z lat 70., ok. 230 m na południowy wschód. Zgadza się to z K. Wiśniewskim (za W. Pelą): nawarstwienia ok. 1,5–3 m w części południowo-wschodniej, ok. 0,5 m przy kolegiacie. Miejsce fontanny odczytane z dwóch zdjęć, dokładność kilku metrów. Dokładne miejsce prawdziwego wykopu – do wskazania.

**Uwaga do nakładki**: według W. Peli wzgórze zamkowe jest dziś ok. 6 m wyższe niż przed osadnictwem, więc chaty leżały głębiej, niż pokazuje model.

### 2026-12-31 (cd.) — przycisk „Co nowego”
**Zrobione**: powracający widzą na głównym ekranie złoty przycisk z prezentem i liczbą nowości zamiast samoczynnego okna; znika po otwarciu listy, potem lista jest w menu. Poprawiono błąd: rzeczy dopisane tego samego dnia nie pokazywały się tym, którzy listę już widzieli (teraz nowe `id`: 2026-12-31b).

### 2026-12-31 (cd.) — aplikacja na telefon (PWA) i dolny pasek
**Zrobione**: `manifest.webmanifest`, ikony (`ikony/`), pozycja menu „Zainstaluj jak aplikację” (Android i komputer: okno systemowe; iPhone: instrukcja), widok bez pasków przeglądarki. Dolne przyciski podnoszą się o tyle, ile zasłania pasek Safari (`miasto/ekran.js`, zmienna `--nad`).

**Sprawdzić na iPhonie**: czy oś lat jest cała nad paskiem Safari; „Udostępnij” → „Do ekranu początkowego”; otwarcie z ikony. Na prawdziwym telefonie niesprawdzone.

**Uwaga**: iPhone trzyma dane aplikacji osobno, więc po dodaniu do ekranu przewodnik pokaże się jeszcze raz.

**Poprawka po zgłoszeniu właściciela**: pasek na iPhonie był nadal ucięty, bo pomiar wyszedł zero. Teraz w przeglądarce na iPhonie dolne przyciski mają stały zapas co najmniej 44 px, a w okienku „Zainstaluj jak aplikację” na dole są wymiary ekranu i informacja, czy strona działa w ramce domeny (`swiderskidamian.pl`). Ramka uniemożliwiłaby też instalację jako aplikacji. Przyczyna nieustalona.

### 2026-12-31 (cd.) — wzorcowy dom przy Rynku
**Zrobione** (tylko 2026): biały dom z balkonem (obrys nr 324), dwie sfotografowane ściany zbudowane w bryle: wnęki okienne z szybami odbijającymi niebo, ramy i szprosy, opaski i parapety, gzymsy, boniowany ryzalit, cokół, schody, rura spustowa, balkon z kutą balustradą. Tynk, kamień i metal mają mapy barwy, wypukłości i chropowatości liczone w przeglądarce (bez nowych plików). Szyldy, tablice i baner to nadal wycinki zdjęcia. Plik `miasto/dom.js`.

**Koszt**: około 5 tys. trójkątów na ten dom.

**Jak sprawdzić**: 2026, spacer przy Rynku, biały narożny dom z balkonem.

**Przybliżone**: głębokości (wnęki, ryzalit, gzymsy, balkon), wzór balustrady, liczba stopni. Łuk przy lewej krawędzi frontu i boczne schody z poręczami ze zdjęcia pominięte. Szczyt i dach bez zmian.

**Niesprawdzone**: prawdziwy telefon i płynność na nim (tylko emulacja). Przed przeniesieniem na inne domy ocena właściciela.

### 2026-12-31 (cd.) — dzwonnica z zewnątrz, jak dziś
**Zrobione** (tylko 2026): boniowanie, wnęki z klińcami i białym zwornikiem, naczółki z białymi gzymsami, żaluzje, archiwolty, ząbki, galeryjka z balustradą, hełm z krzyżem. Plik `miasto/dzwonnica-bryla.js`. Wzór: klatki Mapillary `162496079695937` i `475979677228418`. Poprawiony błąd: przy wejściu z odnośnika `?wejdz=dzwonnica` wieża zasłaniała okno.

**Jak sprawdzić**: 2026, widok na dzwonnicę od Rynku; wejście do środka.

**Przybliżone**: wysokości brył zostały z modelu (na zdjęciach dolny naczółek wydaje się o 1–3 m niżej – do sprawdzenia lepszym zdjęciem); głębokości detali. Na dwóch bokach bez zdjęć zostawiłem bramy.

**Niesprawdzone**: telefon.

### 2026-12-31 (cd.) — bazylika z zewnątrz, jak dziś
**Zrobione** (tylko 2026): dach z blachy na rąbek w ciemniejszej zieleni, okna z obramieniami i ołowianymi polami (małe łukowe w nawie, okrągłe w nawach bocznych), gzymsy, rury spustowe, ceglany cokół transeptu z tablicą. Plik `miasto/kolegiata-bryla.js`. Wzór: klatki Mapillary `106137985488673`, `162496079695937` (strona południowa).

**Jak sprawdzić**: 2026, bazylika od strony południowej i fasada.

**Przybliżone**: północną i wschodnią stronę przyjąłem przez analogię (nie ma zdjęć); rozstaw i wielkość okien na oko. Sygnaturki zostały, jak były – na zdjęciu mała wieżyczka wygląda na stojącą nad transeptem, do sprawdzenia.

**Niesprawdzone**: telefon.

### 2026-12-31 (cd.) — wnętrze bazyliki: materiały
**Zrobione** (wszystkie lata, układ i malowidła bez zmian): złocenia i piszczałki z odbiciami, drewno ze słojami, faktura tynku i kamienia, polerowana posadzka, przyciemnienie przy podłodze, ciepłe światło przy ołtarzu i żyrandolu. Plik `miasto/kolegiata-materialy.js`.

**Jak sprawdzić**: bazylika → „Wejdź do środka”, w 2026 i 1979.

**Niesprawdzone**: płynność na prawdziwym telefonie (materiały są cięższe niż poprzednie i doszły dwa światła). Ambona i ołtarze nadal ze zdjęć o małej rozdzielczości – potrzebne zdjęcia na wprost.

### 2026-12-31 (cd.) — Dom Polonii i kaplica, jak na zdjęciach
**Zrobione** (tylko 2026): okna skrzydeł w bryle (prostokątne na dole, łukowe na piętrze), cokół i gzymsy, łukowa brama w ryzalicie, okrągłe okienko we frontonie, tuje, bruk i kamienne nakrycie balustrad na moście, kaplica św. Marii Magdaleny w kremowym tynku w pasy z wieżyczką. Plik `miasto/zamek-bryla.js`. Wzór: `miasto/foto/stare/z1–z4` (2008–2009).

**Jak sprawdzić**: 2026, spacer od mostu; kaplica od ulicy.

**Przybliżone**: zdjęcia mają kilkanaście lat; rozstaw okien równy, na oko; boki i tył zamku przez analogię. Nie dodane: lukarny na dachu, ceglane fragmenty elewacji, łuk mostu z cegły w nowej formie. Scena, amfiteatr, port, ogrodzenie i park bez zmian.

**Niesprawdzone**: telefon. Do zrobienia zdjęcia dzisiejsze: skrzydła od parku, dziedziniec, wieża, kaplica.

### 2026-12-31 (cd.) — ratusz i wieża ratuszowa w bryle
**Zrobione** (tylko 2026): elewacje ratusza zamiast płaskich zdjęć mają wnęki okienne, ramy, naczółki, gzymsy, pilastry, balkon, portal, rury i skrzynki z kwiatami (położenia z wyprostowanych wycinków; tablice to nadal wycinki zdjęć). Wieża: ciemniejsza cegła, białe wnęki i płyciny, fryzy, okienka, brama w białym obramieniu od południowego zachodu, hełm z zielonej blachy. Plik `miasto/ratusz-bryla.js`.

**Jak sprawdzić**: 2026, spacer po Rynku wokół ratusza i wieży.

**Przybliżone**: boki ratusza przez analogię z tyłem (przedtem były tam kopie frontu z drzwiami); strony wieży niewidoczne na zdjęciach przez analogię; głębokości na oko. Nie dodane: podjazd z barierką przy ratuszu, maszt z flagą, okna dachowe.

**Rynek**: płyta i kamienice bez zmian. Kamienice można przerabiać jak dom nr 324, każdą z osobnym odczytem wymiarów.

**Niesprawdzone**: telefon.

### 2026-12-31 (cd.) — wieża ratuszowa od środka
**Zrobione**: przycisk „Wejdź do środka” przy wieży (od 1657 r., bez 1945). Siedem poziomów połączonych schodami, każde piętro z planem i podpisem. Od 1964 r. makiety chaty i grodu, naczynia, drewno, stare zdjęcia z albumu, na górze lunety (przycisk „Luneta” przybliża). W oknach prawdziwy model miasta w wybranym roku. Plik `miasto/wieza.js`.

**Źródła** (tylko streszczenia z wyszukiwarki, stron nie dało się otworzyć): romanmirowski.org (kondygnacje, stropy z XVIII w.), Muzeum Regionalne i museumsatlas.com (siedem kondygnacji ekspozycji, makiety grodu i chaty, wąskie drewniane schody), fotopolska.eu (lunety na siódmej). O więzieniu w wieży nic nie potwierdzono, więc go nie ma.

**Umowne**: rozstawienie i wygląd eksponatów, bieg schodów, wysokości pięter, okna większe niż na elewacji, całe wnętrze sprzed 1964 r. Piwnicy brak.

**Jak sprawdzić**: `index.html?wejdz=wieza`, także z `#1914`. Sprawdzone skryptem: droga na górę i z powrotem (1657, 1914, 2026), brak brył miasta w pokojach we wszystkich latach.

**Niesprawdzone**: telefon. **Przydadzą się**: zdjęcia pięter muzeum, schodów i lunet.

### 2026-12-31 (cd.) — kino „Narew”, synagoga od środka, wieża według zdjęć
**Zrobione**:
- Kino „Narew” z zewnątrz (od 1979): bryła według zdjęć z 2015 r.; w 1979 r. ciemne drzwi, neon z falami, drugi napis na dachu i jadłodajnia „Jutrzenka” ze zdjęcia z powodzi. Plik `miasto/kino.js`.
- Kino od środka: foyer, sala, balkon, scena. „Puść film” gasi światła, sadza w fotelu i pokazuje 10 zdjęć z albumu. W 1979 r. w środku stoi woda zależna od suwaka, wtedy filmu nie ma. Plik `miasto/sale.js`.
- Synagoga od środka (1875, 1914, 1939): okna i drzwi ze zdjęcia ruiny, wyposażenie z opisu w Księdze pamięci. Ten sam plik `miasto/sale.js`.
- Wieża w 2026 r.: biały tynk, czarne belki i schody, szara podłoga, gabloty i eksponaty według zdjęć muzeum.
**Źródła** (Dysk): „Kino Narew”, „Wieża ratuszowa”, „Synagoga”. Zdjęcia z tych folderów służyły tylko za wzór, nie ma ich na stronie.
**Hipotezy**: kino – wysokości, układ foyer, kasa, tył budynku, wnętrze w 1979 i 1995 r.; synagoga – bima, babiniec, strop, kształt sprzętów; wieża – co stoi na którym piętrze.
**Jak sprawdzić**: `?widok=kino#1979`, `?wejdz=kino#2026`, `?wejdz=synagoga#1914`, `?wejdz=wieza#2026`.
**Niesprawdzone**: prawdziwy telefon. Pominięte: galeria z kolumnami i sale z kina (nie wiadomo, gdzie są w budynku) oraz ceglana piwnica ze zdjęcia muzeum.

### 2026-12-31 (cd.) — opis technologii i asetów
**Zrobione**: `TECHNOLOGIA.md` (standard grafiki ustalony z właścicielem, wzorzec wnętrz i budynków, lista asetów z prawami, sprawdzanie) oraz `CLAUDE.md`, który Claude Code wczytuje na początku pracy. Same dokumenty, strona bez zmian.
**Jak sprawdzić**: otworzyć oba pliki w repozytorium.

### 2026-12-31 (cd.) — porządek w PLAN.md i CLAUDE.md
**Zrobione**: poprawione nieaktualne i sprzeczne zapisy: stara zasada o `main` i nazwa gałęzi, etapy 6–8 „na gałęzi”, liczba kart obiektów, amfiteatr przypisany do zamku, pytania już rozstrzygnięte. Otwarte pytania zebrane w jednym miejscu. Plan na noc oznaczony jako wykonany i włączony do dziennika. Strona bez zmian.
**Jak sprawdzić**: przeczytać „Stan na dziś” i „Etapy wdrożenia”.
**Niesprawdzone**: samej strony nie uruchamiano; stan porównano z kodem, a nie z wyglądem.

**Piwnice pod Wzgórzem Abrahama od nowa (31.12.2026, decyzja właściciela).** Nowy plik `miasto/piwnice.js`; wspólny rzut w `miasto/rzut.js`,
w `miasto/wnetrze.js` został sam dworzec. Bez zmian: rzut, wysokości, poziomy, trasa, wejście ze spaceru i wyjście drugim końcem.
- **Nowe**: cegła, posadzka, less, drewno i płótno z wypukłościami i chropowatością; nierówne mury; lampy na ścianach (świeci naraz 5 najbliższych z 19);
  kamienne stopnie, rama, poręcze i krata z widokiem na zewnątrz; skrzynia z koszem, beczki, worki, butelka w niszy i manekin w sutannie według zdjęć muzeum.
- **Zdjęcia (prośba właściciela)**: przy schodach, skrzyni, beczce z kapustą, niszy i w sali w lessie pojawia się „Zdjęcie stąd”; miejsca to żółte punkty na planie.
  Zdjęcia 01, 03 i 09 są tylko w galerii pod „Zdjęcia”: 01 i 09 bez znanego miejsca, 03 to ta sama skrzynia co 02.
- **Lata**: do 1939 r. drewniane drzwi (także w trzecim wejściu), latarnie i zapasy bez etykiet (hipoteza); 1945–1999 puste korytarze, zasypany korytarz B,
  zamurowane wyjście, zamiast stopni pochylnia. Wcześniej eksponaty stały też w tych latach, a gruz także przed wojną.
- **Umowne**: miejsca lamp i części eksponatów, kształt sklepienia sali F (wysokość 1,8 m z badań; manekin zmniejszony do ok. 1,5 m, żeby się zmieścił).
- **Pominięte**: niski murek z latarnią i ceglany łuk z sali F (nie wiadomo, przy którym otworze).
- **Jak sprawdzić**: `index.html?wejdz=piwnice#2026`, także `#1657`, `#1979`, `#1995`.
- **Sprawdzone** w przeglądarce bez karty graficznej: automatyczne przejście całej trasy w 1657, 1979, 1995 i 2026 z oboma wyjściami, przyciski zdjęć, ekran 390 × 700, dworzec i bazylika
  nadal się otwierają; ok. 82–108 tys. trójkątów, 5–8 rysowań na klatkę, przygotowanie ok. 1,7 s (w tym czasie napis „Schodzimy do piwnic…”).
- **Niesprawdzone**: prawdziwy telefon (płynność i czas wejścia).

**Mury miejskie i baszta w nowym standardzie (31.12.2026, wybór właściciela).** `miasto/mury.js`, cegła gotycka z `mur()` w `miasto/dom.js` (przeniesiona z `piwnice.js`).
- **Baszta przesunięta o ok. 6 m**: obrys z OpenStreetMap (obiekt „baszta” w `city.json`), promień 3,85 m. Współrzędne z karty zabytku przeliczone względem cerkwi wypadają ok. 115 m dalej, w innym miejscu niż obrys, więc ich nie użyto.
- **Baszta w bryle**: nisze ze szczelinami na wylot, pas cegieł na rąb, spadek pod przedpiersiem, blanki z okapnikami, otwory po rusztowaniach, wnęka schodów, schodkowe resztki muru (karta z 2013 r., zdjęcia M01–M03). W latach 1700–1874 dach bez blanków jak na akwareli.
- **Mur z XVI w.**: nowa cegła, łuki nad wnękami z cegieł na rąb. Przebieg, wysokości i kształt bramy bez zmian. Nadal tylko od zachodu, bo źródła nie potwierdzają pierścienia wokół miasta.
- **Od 1960 r.**: usunięta resztka muru na północ od baszty (nie ma jej na zdjęciach); mur graniczny z łukowymi wnękami biegnie na wschód (kierunek ze zdjęć, przybliżony); mural i płot przesunięte razem z basztą.
- **Umowne**: liczba i rozstaw nisz i blanków, wymiary uskoków, brama, baszta południowa.
- **Jak sprawdzić**: „Mury i baszta” w latach 1657, 1806, 1914 i 2026.
- **Sprawdzone** w przeglądarce: 1657, 1806, 1868, 1914, 1979, 2026, piwnice po przeniesieniu funkcji. **Niesprawdzone**: prawdziwy telefon.
- **Unreal Engine (pytanie właściciela)**: odpowiedź i uzasadnienie w tabeli w `TECHNOLOGIA.md`.

**Otoczenie baszty według opisów z Dysku (31.12.2026).** Poprawia wcześniejszy wpis: mur nie biegnie na wschód, a popiersie i plac stały w złym miejscu.
- **Źródła**: karta zabytku („mur wytyczający od pd.-wsch. własność kościelną”, działka 142/2), granice działek 142/2 i 140/1 z Geoportalu, zdjęcia M01–M03, M07, M08, zdjęcie z malowania muralu (pultuszczak.pl, 30.03.2022, odnośnik z opisu alejek na Dysku). Współrzędne modelu: początek 21,0915 E, 52,705 N (`tools/build_data.py`).
- **Mury**: ceglany kościelny od baszty na północny wschód po granicy działki; osobno dwa tynkowane od strony alejek (niski z 3 arkadami, wyższy przed domem). Między nimi tuje.
- **Mural**: na tych tynkowanych murach („na podcieniach”): panorama z basztą, wieżą i zamkiem, w arkadach łódź i para w strojach ludowych. Rysunek uproszczony. Treść zasłoniętych wnęk i liczba arkad wyższego muru (4) umowne.
- **Popiersie i plac**: przesunięte ok. 18 m i ok. 32 m, na działkę 140/1. Policzone ze zdjęcia M02 względem baszty, muru i narożnika płotu; popiersie patrzy na południe. Dokładność ok. 2 m, promień placu przybliżony.
- **Płot**: na podmurówce, od baszty na zachód i wzdłuż alei po granicy 142/2. Północny koniec umowny.
- **Jak sprawdzić**: „Alejki i popiersie Gomulickiego” i „Mury i baszta” w 2026, 1995 i 1979.
- **Sprawdzone** w przeglądarce: 2026 z kilku stron, 1995, 1979, mały ekran. **Niesprawdzone**: prawdziwy telefon; zdjęcia z Commons (serwis ograniczał pobieranie); od kiedy stoją mury przy alejkach (w modelu od 1960).

**Kotlarska: pomnik i materiały synagogi (31.12.2026, wybór właściciela).** Pierwszy etap spaceru „Żydowski Pułtusk”.
- **Pomnik Pamięci Społeczności Żydowskiej** (`miasto/kotlarska.js`, od 2004 r.): tablice, gwiazda i napisy ze zdjęcia pultusk.pl, kute ogrodzenie z panoramy z 2014 r. Miejsce policzone z tej panoramy względem wieży ratuszowej i zamku (ok. 3 m). Wymiary, tył ogrodzenia i jałowce przybliżone. Duże drzewo z mapy przesunięte za pomnik, jak na panoramie.
- **Pomyłka w opisie na Dysku**: „zyd-cmentarz-teren-panorama-shabbatgoy.jpg” pokazuje ten pomnik, nie cmentarz.
- **Synagoga**: tylko technologia, bo właściciel przypomniał, że sama synagoga jest już zrobiona. Kształt bez zmian; nowe materiały z wypukłościami i chropowatością (`miasto/faktury.js`), z zewnątrz i w środku; w 1945 śnieg na dachu. Drzewa Ogródka w 1945 bez liści.
- **Dom gminy obok synagogi: niezrobiony** (później: zostaje tylko w opisie). Zdjęcie z lat 50. (658993214) pokazuje go po prawej, między synagogą a kamienicą na rogu al. Polonii (z 1897 r.): ok. 13 m frontu, na piętrze trzy okna, na parterze dwa, gzyms równo z synagogą, kalenica wzdłuż ulicy, kominy. W modelu jest tam tylko ok. 4 m. Według rysunku z Księgi pamięci mieścił salę modlitwy kobiet, pokój gminy i noclegownię; przed 1923 r. stał tam płot.
- **Do sprawdzenia**: rysunki podają na synagodze daty 1864 i 1924, w modelu budowa w 1875 r.
- **Jak sprawdzić**: `index.html?widok=pomnikzyd#2026`, `?widok=synagoga#1939`, `?wejdz=synagoga#1914`.
- **Sprawdzone** w przeglądarce: pomnik 2026, synagoga 1939 i 1945, wnętrze 1914 i 1939 (13 rysowań na klatkę). **Niesprawdzone**: prawdziwy telefon.

**Zdjęcia przy miejscach jako stała zasada (31.12.2026, ustalenie właściciela).** Zapisane w `TECHNOLOGIA.md`, `CLAUDE.md` i w zasadach pracy wyżej.
- **Dodane**: 2 zdjęcia pomnika przy Kotlarskiej i 4 do synagogi (boczna ściana ok. 1960, dwa rysunki M. Srebro, Kotlarska 12 i 14 w 2022). Album ma 82 pozycje.
- **Prawa** do tych zdjęć niepotwierdzone; autor lub źródło jest w podpisie.
- **Jak sprawdzić**: `index.html?widok=pomnikzyd#2026` i `?widok=synagoga#1939`, przycisk „Zobacz zdjęcia”.
- **Sprawdzone** w przeglądarce, także 390 × 700. **Niesprawdzone**: prawdziwy telefon.

**Synagoga zostaje na miejscu (31.12.2026, decyzja właściciela).** Zamyka pytanie o przesunięcie o 9 m; nie wracać do niego bez nowego źródła.
- **Powód**: źródło mówi, że stała w miejscu dzisiejszych numerów 12 i 14, a w modelu stoi na działce numeru 14. Mapa M. Srebro potwierdza kolejność od al. Polonii: narożnik (1), synagoga (2), mykwa (4), za nimi bejt midrasz (3); nie ma skali.
- **Zrobione**: dom gminy, bejt midrasz, mykwa i szkoła przy Kotlarskiej 4 opisane w tekście synagogi (1939), bez brył. Mapa dodana do zdjęć synagogi (11 pozycji).
- **Jak sprawdzić**: `index.html?widok=synagoga#1939`. **Sprawdzone** w przeglądarce na 390 × 700. **Niesprawdzone**: prawdziwy telefon.

**Synagoga wydłużona do 30 m (31.12.2026, decyzja właściciela).**
- **Zrobione**: długość 22 → 30 m w głąb działki, front się nie ruszył. Okna boczne w dwóch grupach po trzy, szerokość 1,5 m; bez pilastra przy tylnym narożniku, bo zdjęcie go nie pokazuje. Podstawa: zdjęcie bocznej ściany z ok. 1960 r. (`y3` w albumie). Długość policzona z proporcji do wysokości 9 m, błąd do kilku metrów.
- **Wnętrze** wydłużone tak samo (okna i długość z `synagoga.js`): bima na środku, 15 rzędów ławek, 7 świeczników. Sprzęty nadal hipotetyczne.
- **Skutek**: w latach 1875–1945 znika mały dom z dzisiejszej mapy za synagogą, bo wchodził w jej obrys. Boczne drzwi zostały, choć na zdjęciu z ok. 1960 r. ich nie widać.
- **Jak sprawdzić**: `index.html?widok=synagoga#1939`, `?wejdz=synagoga#1914`; zdjęcie do porównania pod „Zobacz zdjęcia”.
- **Sprawdzone** w przeglądarce: bok i front 1939, 1945, wnętrze. **Niesprawdzone**: prawdziwy telefon.

**Dworzec PKS w latach 90. od nowa (31.12.2026, prośba właściciela).** `miasto/dworzec.js` napisany od nowa; poczekalnia w nowym pliku `miasto/poczekalnia.js`, stary `miasto/wnetrze.js` usunięty.
- **Poprawione błędy**: front miał 26 m zamiast ok. 19,5 m; brakowało wysuniętego narożnika, skrzydła z dachem wznoszącym się na wschód, niskiego łącznika i kotłowni, a ściany od stanowisk były puste. Stanowiska stały co 10,5 m i za daleko na wschód; teraz co 6,5 m, numer 8 najdalej na zachód.
- **Podstawa**: obrys z OpenStreetMap i zdjęcia 01–11 z galerii. Stanowiska, kotłownia i komin policzone z dwóch zdjęć z lotu ptaka (ok. 2 m), wysokości z proporcji (ok. 0,5 m).
- **Na zewnątrz**: neon, zegar, płytki z napisami, okna w bryle, przedsionek, ławki, budka, tablica z planem, barierki, ażurowe wiaty. Na dawnym placu znikły podjazdy dzisiejszego parku handlowego (lata 1970–1999).
- **W środku**: boazeria, zegarmistrz, trzy okienka kas, kiosk z kratą, słupy, żaluzja, ławki, przedsionek. „Zdjęcie stąd” w trzech miejscach (zdjęcia 09, 10, 11).
- **Umowne**: wnętrze w latach 90. (zdjęcia są z ok. 2017 r.), głębokość hali, lampy w hali, towar w kiosku, liczba ławek po lewej, drzwi na perony, zasięg siatki, dokładne miejsca ławek i budki. Od kiedy stały ażurowe wiaty, nie wiadomo.
- **Pominięte**: latarnie i tablica reklamowa od ulicy oraz pergola, bo ich miejsca lub wygląd w latach 90. nie są pewne.
- **1979**: ta sama bryła, zadaszenia z 1974 r. Płytek nie widać na zdjęciach z początku lat 70.; zostawione jak dotąd. W czasie powodzi w poczekalni nadal nie ma wody.
- **Jak sprawdzić**: `index.html?widok=dworzec#1995`, `?wejdz=dworzec#1995`, przycisk „Zobacz zdjęcia”.
- **Sprawdzone** w przeglądarce bez karty graficznej: 1995 i 1979 z kilku stron, cała poczekalnia, ekran 390 × 700 (wnętrze: 16 rysowań na klatkę, ok. 10 tys. trójkątów). **Niesprawdzone**: prawdziwy telefon.

**Dworzec PKS: poczekalnia pod pergolą i nowe zdjęcia (31.12.2026, prośba właściciela).** Właściciel dorzucił na Dysk 7 zdjęć i wyjaśnił: „zdjecie z murami lawkami i pergola to byla poczekalnia”.
- **Pergola**: nowy plik `miasto/pergola.js`, lata 90. Kamienne filary, niski murek, belki, pnącza, pięć żółtych ławek, kosze. Osobne miejsce na mapie z kartą i zdjęciami. Miejsce policzone ze zdjęcia z lotu ptaka 04 (błąd na znanych punktach ok. 0,5 m; zdjęcie 05 z drugiej strony daje koniec łuku nawet kilka metrów dalej, ale samo jest mniej dokładne).
- **Od strony stanowisk** (zdjęcie 13): drzwi na perony zaraz za kamiennym filarem (wcześniej w miejscu umownym), zegar i głośnik, napis „PUŁTUSK”, biały pas, żółte ławki, siatka w barierkach, barierki aż do pergoli, trzy latarnie peronu.
- **W hali** (zdjęcie 14): tablica „Rozkład odjazdów”, górne okna i boazeria na ścianie wschodniej, „Zdjęcie stąd” przy tablicy.
- **Zdjęcia**: galeria dworca ma 18 zdjęć (nowe 12–18, autor nieznany, prawa niepotwierdzone).
- **Umowne**: ściana, przy której stała tablica (wywnioskowana z górnych okien), numery stanowisk i godziny na niej; miejsca ławek pod pergolą, początek pergoli przy skrzydle, ilość liści. Nowe zdjęcia są późniejsze niż lata 90.
- **Pominięte**: żółta ścianka przy tablicy, stojak z tablicami kierunków, klatka schodowa, toaleta (nie wiadomo, gdzie były), napisy BAR, „Kwiaty” i reklamy w oknach (nie wiadomo, czy z lat 90.). W 1979 r. pergoli nie ma, bo nie widać jej na zdjęciu z 1974 r. Mały budynek na północny wschód od łuku pergoli jest z dzisiejszej mapy; na zdjęciach z lotu ptaka to miejsce zasłaniają drzewa.
- **Jak sprawdzić**: `index.html?widok=pergola#1995`, `?widok=dworzec#1995`, `?wejdz=dworzec#1995`.
- **Sprawdzone** w przeglądarce bez karty graficznej: pergola, strona od stanowisk, hala, 1979, galeria, ekran 390 × 700, przejście pod pergolą (filary zatrzymują). Szybkość tego samego widoku przed i po: 567 → 588 rysowań, 1,10 → 1,13 mln trójkątów, klatka 962 → 1067 ms (rysuje procesor, więc liczy się tylko różnica). **Niesprawdzone**: prawdziwy telefon.

**Link do obiektu i roku w pasku przeglądarki (31.12.2026, prośba właściciela).** `miasto/miasto.js`: funkcje `adres` i `obiektPod`.
- **Działanie**: kliknięcie w obiekt z listy miejsc (w bryłę albo w etykietę) otwiera opis i wpisuje do paska np. `?widok=dworzec#1995`. Wejście do środka daje `?wejdz=dworzec#1995`. Zmiana roku zmienia rok w linku; gdy obiektu w danym roku nie ma, zostaje sam rok. Przycisk widoku z góry czyści obiekt.
- **Ograniczenia**: zwykłe domy bez opisu nie mają linku. Pojedyncze kliknięcie czeka 0,4 s, bo dwuklik to nadal podlot.
- **Sprawdzone**: klik w bryłę dworca i wieży, klik w trawę i zwykły dom (nic się nie otwiera), zmiana roku, wejście do kina i wyjście, otwarcie strony z linku. **Niesprawdzone**: prawdziwy telefon.

**Dworzec PKS: hala według relacji właściciela i dyspozytornia na piętrze (31.12.2026).** Zastępuje wcześniejszy, błędny układ, w którym okienka zamykały halę w poprzek.
- **Relacja właściciela**, wchodząc od ulicy: „stojak” po lewej wzdłuż, za nim łazienki damska i męska; na końcu po lewej bar; po prawej wejście na górę, trochę odsunięte, bo zaraz przy ścianie był fryzjer; tablica z kierunkami stała na górze, w miejscu dowodzenia z widokiem na perony.
- **Jak to zrozumiano**: „stojak” po lewej to tablica „Rozkład odjazdów” (zdjęcie 14: obok i za nią są drzwi), a tablice kierunków to stojak ze zdjęcia 15.
- **Wniosek z relacji**: hala idzie na wylot od ulicy do peronów (ok. 24 m), a okienka stoją wzdłuż prawej ściany. Pasuje do ściany z płytek, okien i drzwi na perony. Żółta ścianka ze zdjęcia 14 to w modelu ściana baru (domysł).
- **Zrobione**: `miasto/poczekalnia.js` przebudowany; schody w dwóch biegach (zdjęcia 16, 17) i dyspozytornia, po których się chodzi. W `sale.js` nowa, nieobowiązkowa funkcja sali `dostep(x, z, h)`, a `poziom` dostaje też wysokość. „Zdjęcie stąd” w sześciu miejscach.
- **Umowne**: wymiary baru, fryzjera, toalet i schodów, szyldy, biurko, która toaleta była bliżej, liczba ławek. Bar, fryzjer i toalety zamknięte, bo nie ma zdjęć ze środka.
- **Jak sprawdzić**: `?wejdz=dworzec#1995`, prosto do końca hali i schodami po prawej.
- **Sprawdzone** w przeglądarce bez karty graficznej: przejście od wejścia przez halę do dyspozytorni i z powrotem, cały dostępny obszar, ekran 390 × 700, 43 rysowania na klatkę i ok. 17 tys. trójkątów w widoku całej hali; kino, synagoga i piwnice (wspólny kod) nadal działają. **Niesprawdzone**: prawdziwy telefon.

**Hala dworca: poprawki według zdjęcia całej hali (31.12.2026).** Właściciel przysłał zdjęcie (`foto/dworzec/19.jpg`, autor nieznany) i potwierdził: „stojak” po lewej to tablica odjazdów, bliżej wejścia od ulicy była toaleta damska. Zdjęć baru i fryzjera nie ma.
- **Potwierdzone zdjęciem**: okienka wzdłuż prawej ściany (zegarmistrz bliżej peronów, kiosk od ulicy), hala na wylot.
- **Poprawione**: słupy do samego stropu, żaluzja ażurowa z widokiem na piętro, sześć długich rzędów ławek, lampy pod stropem, ciemny pas na szybach od ulicy. Bar cofnięty o 3 m, bo z tego miejsca zrobiono zdjęcie.
- **Umowne**: dokładna liczba rzędów ławek, szerokość baru, okna piętra za żaluzją.
- **Jak sprawdzić**: `?wejdz=dworzec#1995`, stanąć przy barze i nacisnąć „Zdjęcie stąd”.
- **Sprawdzone** w przeglądarce bez karty graficznej: ten sam kadr, całe przejście ze schodami, ekran 390 × 700, ok. 53 rysowań i 26 tys. trójkątów. **Niesprawdzone**: prawdziwy telefon.

**Praca prosto na `main` (31.12.2026).** Właściciel: nie tworzyć nowych gałęzi, wypychać na `main` (limit budowania na Vercelu). Zapisane w `CLAUDE.md`.
- **Jak sprawdzić**: na GitHubie przy następnych pracach nie przybywa gałęzi `claude/*`.
- **Niesprawdzone**: czy nowa sesja nie założy gałęzi sama, przed przeczytaniem tej zasady.

### 2026-12-31 (cd.) — zdjęcia i karty dla brakujących miejsc
**Zrobione**: „Zobacz zdjęcia” przy osadzie, dzwonnicy, Porcie Pułtusk, cerkwi, Ogródku i amfiteatrze; karty obiektów dla dzwonnicy, portu, Ogródka, Alejek Gomulickiego i Nepomucena. Na zdjęciach rodzinnych z amfiteatru, portu i Ogródka wycięto osoby.

**Prawa niepotwierdzone**: zdjęcia z mediów społecznościowych (amfiteatr, port, Ogródek, dwa cerkwi), publikacja z 1936 r.; ryciny z artykułu Koszewskiego i in. (artykuł w otwartym dostępie, licencji nie sprawdzono). Pominięto kolorowe obrazy cerkwi (fasada i wnętrze), bo wyglądają na przeróbki komputerowe.

**Jak sprawdzić**: `index.html#2026`, dotknąć miejsca → „Zobacz zdjęcia” i karta; cerkiew w 1914, Ogródek i amfiteatr w 1995, osada w XIII w.

**Niesprawdzone**: prawdziwy telefon.

### 2026-12-31 (cd.) — dworzec: tablica i toalety przy wejściu
**Zrobione** (uwaga właściciela): tablica odjazdów i drzwi toalet przesunięte ze środka hali na ok. 1 m od szyb wejścia, po lewej.

**Jak sprawdzić**: `index.html?wejdz=dworzec#1995`, po wejściu spojrzeć w lewo.

**Niesprawdzone**: prawdziwy telefon.

### Fontanny i Klenczon: przygotowanie (1.01.2027)

- **Zrobiono**: `miasto/fontanna.js` z bryłami starej fontanny (lata 70.), nowej posadzkowej i ławeczki Klenczona. Plik nie jest podpięty, na stronie nic się nie zmieniło.
- **Sprawdzono**: tylko składnię (`node --check`).
- **Nie sprawdzono**: wyglądu w przeglądarce. Ławeczka bez zdjęcia wzorcowego. Brak dokładnych miejsc (Geoportal zrywał połączenie).
- **Dalej**: od właściciela miejsca na mapie i zdjęcia pomnika; potem podpięcie, karty i „Zobacz zdjęcia”.

### Ławeczka Klenczona dokładniej (1.01.2027)

- **Zrobiono**: ławeczka w `miasto/fontanna.js` od nowa według zdjęć z folderu „Fontanna” na Dysku (ustawienie nóg, gitara, marynarka, włosy, ławka z napisami). Z notatek na Dysku: obie fontanny stały w tym samym miejscu.
- **Sprawdzono**: osobny render modelu obok zdjęcia. Na stronie jeszcze nic się nie zmieniło.
- **Nie sprawdzono**: wyglądu w mieście i na telefonie; tył figury jest domyślny.
- **Dalej**: ustawić fontanny i ławeczkę na mapie, karty, „Co nowego”, „Zobacz zdjęcia” (prawa do zdjęć ławeczki należą do autorów stron i Wikimedia – sprawdzić przed dodaniem).

### Fontanny i ławeczka Klenczona na stronie (1.01.2027)

- **Zrobiono**: kamienna fontanna (lata 70.–2006), posadzkowa z różą wiatrów (od 2007), ławeczka (od 2017), dwie długie ławy, karta, „Co nowego”, zdjęcia. Miejsce (x 94, y −47) policzone ze zdjęć Mapillary z 2020 r., dokładność kilka metrów. Usunięty kawałek płotu parku, który przecinał skwer.
- **Jak sprawdzić**: `index.html?widok=fontanna#2026` i `#1979`.
- **Nie sprawdzono**: telefonu, spaceru wokół fontanny, animacji dysz. Wygląd w latach 90. przyjęty jak w latach 70.
- **Do właściciela**: czy miejsce się zgadza; którędy naprawdę idzie kremowy mur przy kaplicy; własne zdjęcie ławeczki i nowej fontanny do „Zobacz zdjęcia” (cudzych z Dysku nie dodano: prawa). Stare zdjęcia „Wtedy/Dziś” przy fontannie mogą wymagać przesunięcia aparatu (fontanna stoi teraz ok. 20 m od miejsca, które z nich wynikało).

### Fontanna do okrągłej alejki, mur wzdłuż (1.01.2027)

- **Zrobiono** według zrzutu właściciela: fontanna (obie epoki) w środku okrągłej alejki (x 109, y −50,9); mur od kaplicy idzie wzdłuż ukośnej alejki, od (83, −80,6) do (109, −64), dalej w stronę kaplicy zostaje otwarte wejście. Ławeczka i ławy przesunięte razem z fontanną (ustawienie umowne). Dwa zdjęcia „Wtedy / Dziś” przy fontannie dostały nowe miejsce aparatu – po przesunięciu pasują kierunkiem.
- **Jak sprawdzić**: `index.html?widok=fontanna#2026`.
- **Nie sprawdzono**: spaceru i telefonu.
- **Do właściciela**: czy wejście do kaplicy ma być aż tak szerokie; gdzie dokładnie stoi ławeczka; czy wykop „Zajrzyj pod Rynek” przesunąć bliżej fontanny (został w starym miejscu, ok. 30 m od niej).

### Mur przy kaplicy poprawiony (1.01.2027)

- **Zrobiono** według drugiego zrzutu właściciela: mur stoi na skraju ukośnej alejki od strony kaplicy, od ulicy do ulicy, z jedną przerwą (wejście do kaplicy). Usunięte przekreślone odcinki od strony Rynku przy skwerze.
- **Jak sprawdzić**: `index.html?widok=fontanna#2026`, widok z góry.
- **Nie sprawdzono**: spaceru i telefonu.

### Kaplica św. Marii Magdaleny i wejście (1.01.2027)

- **Zrobiono** według folderu „Magdalenka” na Dysku: kaplica od nowa w `miasto/kaplica.js` (od 1979 r.): okrągła nawa z pasami i pilastrami, duże okno z kratą, apsyda z okulusem, przedsionek, dach z dachówki, miedziana latarnia. Od 2000 r. wysoki mur i bramka z daszkiem zamiast 10-metrowej przerwy; przez otwartą kratę można wejść. Sześć zdjęć w „Zobacz zdjęcia”, karta, „Co nowego”. Wokół kaplicy trawa zamiast bruku.
- **Sprawdzono**: widoki w przeglądarce (2026, 1979, 1945), przejście przez bramkę w spacerze, album na małym ekranie.
- **Nie sprawdzono**: prawdziwego telefonu, płynności.
- **Przybliżone**: wymiary i pilastry na oko; tył od parku przez analogię; bramka ustawiona na wprost dużego okna, w murze wskazanym wcześniej przez właściciela. Latarni i tablicy przy murze nie dodano.
- **Do właściciela**: wnętrza nie ma (brak zdjęć). W folderze „Fontanna” jest zdjęcie z NAC z nieotynkowaną kaplicą – z którego roku?

### Kościół św. Józefa jak dziś (1.01.2027)
**Zrobione** (tylko 2026): nowa bryła w `miasto/jozef.js` według czterech zdjęć z Dysku (folder „Kościoły”): szczyt z wolutami, pinaklami i blendami, kruchta z dwojgiem drzwi, prezbiterium z apsydą, boczna kaplica ze skarpami, dachy z czerwonej blachy, sygnaturka, figura św. Józefa. Pięć zdjęć w „Zobacz zdjęcia” (osoby na ławce rozmyte).

**Jak sprawdzić**: `index.html?widok=jozef#2026`, obejść kościół dookoła; porównać ze zdjęciami.

**Nie sprawdzone / przybliżone**: wysokości z oceny zdjęć; ściana od klasztoru przez analogię; telefon. Bez krzyża z figurami i złotego Chrystusa na dziedzińcu (dokładne miejsce nieustalone) i bez wnętrza. Autor i prawa nowych zdjęć niepotwierdzone. Lata przed 2026 pokazują starą, prostą bryłę.

**Dalej (kościoły)**: św. Piotr i Paweł (fasada i ołtarz na zdjęciach z 2017 r.), kościół św. Krzyża na cmentarzu i zbór/archiwum (zdjęcia są w tym samym folderze).

### Kościół św. Piotra i Pawła jak dziś (1.01.2027)
**Zrobione** (tylko 2026): bryła w `miasto/piotr.js` według fasady z 2017 r. i dwóch zdjęć boków: bazylika, okna w niszach i okrągłe okienka, fasada ze szczytem, dwie wieże z daszkami, dach z szarej blachy, niski łącznik od tyłu. Wspólne narzędzia obu kościołów w `miasto/kosciol.js`. Św. Józef: okna w apsydzie według nowego zdjęcia. Zdjęcia: pięć przy Piotrze i Pawle, dwa nowe przy Józefie.

**Jak sprawdzić**: `index.html?widok=piotr#2026`, obejść dookoła; `?widok=jozef#2026`.

**Nie sprawdzone / przybliżone**: wysokości z oceny zdjęć; północ i tył częściowo przez analogię; telefon. Bez figury Matki Boskiej, krzyża i tui przed wejściem, bez wnętrza. Prawa nowych zdjęć niepotwierdzone.

**Dalej**: św. Krzyż (współrzędne w `sw-krzyz-lokalizacja.md` na Dysku) i dawny kościół ewangelicki przy archiwum.

### Kościoły: poprawki po sprawdzeniu z technologią (1.01.2027)
**Zrobione**: okna, drzwi, blendy i okrągłe okienka św. Józefa oraz św. Piotra i Pawła są teraz wycięte w murze (ościeża 0,25–0,4 m). Pieszy nie wchodzi już w ściany (dodane obrysy brył). Trójkątów: Józef ok. 11 tys., Piotr i Paweł ok. 19 tys.

**Jak sprawdzić**: `index.html?widok=piotr#2026` i `?widok=jozef#2026`, spojrzeć na okna pod kątem; w spacerze podejść do ścian.

**Nie sprawdzone**: płynność na telefonie; porównanie ze zdjęciami z tego samego miejsca co aparat.

### Dawny kościół ewangelicki (Archiwum) jak dziś (1.01.2027)
**Zrobione** (tylko 2026): bryła w `miasto/archiwum.js` według zdjęć z Dysku: cegła, biały cokół i gzymsy, pobielany szczyt, portal, prezbiterium ze skarpami, dachówka. Nowe miejsce z kartą i trzema zdjęciami (tablica rejestracyjna rozmyta). Dwóch zdjęć ze znakami wodnymi cudzych stron (Antek w podróży, Mazovia Warsaw) nie dodano do repozytorium.

**Jak sprawdzić**: `index.html?widok=archiwum#2026`, obejść dookoła.

**Nie sprawdzone / przybliżone**: wysokości z oceny zdjęć; bok południowy przez analogię; litery „ARCHIWUM” jako ciemne kwadraty; bez muru, krzewów i bruku wokół; telefon.

**Św. Krzyż – wstrzymany**: stoi na cmentarzu ok. 770 m na północ od krawędzi terenu modelu (52.71746, 21.08629; model sięga do y = 620 m, kościół jest na y ≈ 1386 m). Potrzebna decyzja właściciela: powiększyć teren albo pokazać go jako osobne miejsce.

### Mapa na północ i kościół św. Krzyża (1.01.2027)
**Zrobione**: właściciel wybrał powiększenie mapy. `tools/dolacz_polnoc.py` dopisał pas y 620–1580 m (teren z NMT GUGiK, domy, ulice, cmentarze i drzewa z OpenStreetMap); starych danych nie zmienia. Kościół w `miasto/krzyz.js` (tylko 2026; 1600–2000 prosta bryła): obrys z mapy, front ze szczytem, skarpy, dachówka. Nagrobki umowne na cmentarzach. Karta i pięć zdjęć.

**Jak sprawdzić**: `index.html?widok=krzyz#2026`; przejść od miasta na północ ulicą Kościuszki.

**Nie sprawdzone / przybliżone**: telefon i płynność (więcej danych do wczytania); wysokości z oceny zdjęć; północ kościoła przez analogię; domy w nowym pasie mają lata budowy przyjęte umownie; bez muru i bramy cmentarza; dzwonnica nie wstawiona (nie wiadomo, gdzie stoi). `tools/build_data.py` uruchomiony od nowa usunąłby nowy pas.

### Dzwonnica św. Krzyża (1.01.2027)
**Zrobione**: po nowych zdjęciach z Dysku dzwonnica stoi na kwadratowym obrysie 6×6 m ok. 25 m na południowy zachód od wejścia (`dzwonnicaKrzyza` w `miasto/krzyz.js`); zwykły domek w tym miejscu znika w 2026.
**Jak sprawdzić**: `index.html?widok=krzyz#2026`.
**Nie sprawdzone**: miejsce wynika ze zdjęcia z 2018 r. i mapy, bez potwierdzenia właściciela ani zdjęcia lotniczego (Geoportal nie odpowiadał); która ściana ma ślepe drzwi; telefon. Zdjęć Google Street View nie dodano do repozytorium (cudze prawa).

### Sprawdzenie z technologią i szybkość (1.01.2027)
**Zrobione**: nagrobki złączone w dwie siatki na kafel i ukrywane z daleka; drzew w nowym pasie 400 zamiast 1100.
**Pomiar** (przeglądarka testowa 390×700, te same ustawienia kamery, przed powiększeniem mapy → po; rysowania / tys. trójkątów): Rynek z południa 155/838 → 247/981; widok na północ 119/733 → 133/818; ulica 129/847 → 169/960; cała mapa 497/1265 → 589/1436. Dane mapy po kompresji ok. +220 KB.
**Odstępstwa od `TECHNOLOGIA.md`**: nagrobki to wymyślony wzór (nie ze zdjęć); miejsce dzwonnicy ocenione na oko, bez liczenia kamery ze zdjęcia; kościoły porównane ze zdjęciami tylko na oko; prawdziwy telefon niesprawdzony.

### Dom Polonii od nowa (1.01.2027)
**Zrobione** (po 2000 r.): nowy `miasto/zamek-dzis.js` zamiast `zamek-bryla.js` – okna we wnękach, ślepe łuki, krużganek z ostrołukowymi arkadami i loggią od dziedzińca (skrzydło zachodnie), wieża ośmioboczna z zegarami, wspornikami i flagą, dachówka na połaciach, lukarny i kominy, brama w ryzalicie. Siedem zdjęć z Wikimedia Commons w „Zobacz zdjęcia” (tablice rejestracyjne zamazane).
**Jak sprawdzić**: 2026, „Zamek biskupów płockich”; obejść od bramy, dziedzińca i skarpy.
**Przybliżone**: wysokości, rozstaw okien, lukarn i kominów na oko; liczba boków wieży i tarcz zegara ze zdjęć bez pomiaru.
**Niezrobione**: armaty, klomb i bruk na dziedzińcu, wykusz z hełmem przy skrzydle zachodnim, przypory od południa, szczyt narożny; park, Kasztel, wnętrza.
**Szybkość** (390×700, ta sama kamera, przed → po): widok zamku 660/1232 tys. → 667/1240 tys. (rysowania / trójkąty), Rynek bez zmian; ładowanie bez różnicy. Lata 1995, 1979, 1939, 1657 i 2026 bez błędów.
**Niesprawdzone**: prawdziwy telefon; porównanie z tego samego punktu co zdjęcie.

### Dawny szpital przy 3 Maja z basztą (1.01.2027)
**Zrobione** (po 2000 r.): `miasto/szpital.js` – różowa elewacja z ryzalitem, datą „1876.”, łukowymi oknami i tympanonem, plansze w oknach parteru, dach z blachy, białe kominy, narożna baszta (ceglany spód, biały ośmiobok, dachówka, iglica). Karta, miejsce na liście i trzy zdjęcia (ludzie i tablice zamazani).
**Jak sprawdzić**: 2026, „Dawny szpital i baszta”.
**Przybliżone**: wysokości, rozstaw okien, miejsce i średnica baszty (z obrysu na mapie i zdjęć, bez pomiaru); boki i tył przez analogię.
**Niezrobione**: różowy murek, ceglana przybudówka obok baszty, łukowe wejście do baszty od zachodu; wygląd sprzed 2000 r. (zostaje zwykła bryła, i to dopiero od 1960 r.).
**Sprawdzenie z `TECHNOLOGIA.md`** (dorobione po pytaniu właściciela): ściany – żaden punkt bryły nie wystaje ponad 0,6 m poza obrys do przejścia; karta na 390×700 działa; widok na szpital 390×700, przed → po: 120 → 134 rysowań, 660 → 674 tys. trójkątów. Ze zdjęciami porównany tylko na oko (bez liczenia kamery).
**Niesprawdzone**: prawdziwy telefon.

### Most Świętojański (1.01.2027)
**Zrobione** (po 2000 r.): `miasto/mosty.js` – czarna balustrada z prętów, szare słupki, betonowe podpory; karta, miejsce na liście, zdjęcia (2020, 2025, trzy pocztówki i dwa wcześniejsze z fotopolska).
**Jak sprawdzić**: 2026, „Most Świętojański”, „Zobacz zdjęcia”.
**Przybliżone**: wymiary i rozstaw słupków ze zdjęć na oko; filar w środku przęsła.
**Niezrobione**: rury pod mostem i tablice z nazwą (nie ustalono strony), kładki boczne i pozostałe mosty; Most Senatorski czeka na odpowiedź.
**Sprawdzone**: lata 1939 i 2026 bez błędów w przeglądarce. **Niesprawdzone**: prawdziwy telefon; prawa do zdjęć z pultusk.pl i muzeum niepotwierdzone.

### Kładka do Popław i Most Benedyktyński (1.01.2027)
**Zrobione**: kładka (od 2015) – filary z platformami w wodzie, dźwigar grubszy nad filarami, jasna balustrada, latarnie, wyższy pomost, po którym się chodzi; Benedyktyński (po 2000) – czarna balustrada. Karty, miejsca na liście, zdjęcia.
**Jak sprawdzić**: 2026, „Kładka do Popław” i „Most Benedyktyński”; przejść kładkę w spacerze.
**Przybliżone**: liczba filarów (8), wysokości, strona latarni. Benedyktyński według zdjęcia z 2020 r., przed rozbudową.
**Niezrobione**: dawny drewniany most i „bujany” most (miejsce tylko z opisu zbioru), most drogowy DK61, Most Zakochanych (brak zdjęć), Senatorski, kładki boczne.
**Uwaga**: plik na Dysku `most-drogowy-narew-2017-qkiel.jpg` pokazuje kładkę do Popław, nie most drogowy.
**Sprawdzone**: 2026 i 2015 bez błędów w przeglądarce. **Niesprawdzone**: przejście kładki pieszo, prawdziwy telefon; licencje zdjęć.

## Stan prac na koniec 2.01.2027

**Od tego zacząć następną pracę.** Aktualny obraz jest w [Stan na dziś](#stan-na-dziś).

**Decyzje właściciela**:
- Środek kina „Narew” pomijamy: dalej go nie rozbudowujemy.
- Kamienic na Rynku teraz nie przerabiać; robić kolejne atrakcje i zabytki.
- Gotowe i sprawdzone zmiany zawsze włączać na `main`, bez nowych gałęzi.
- Robić mosty.

**Ostatnio zrobione, jest na `main`**: Most Świętojański, Most Benedyktyński, kładka do Popław (`miasto/mosty.js`), każdy z kartą i zdjęciami. Nie sprawdzono przejścia pieszo po kładce ani prawdziwego telefonu. Szczegóły we wpisach wyżej.

**Następne**: pozostałe mosty po odpowiedziach właściciela (pytania 15a–15c), potem kanały.

**Później**: klasztor przy św. Józefie, droga zboża ok. 1570 r.

### Pozostałe sprawy

**Nie sprawdzone**: płynność na prawdziwym telefonie (najpierw bazylika w środku i cmentarz) i strona po wdrożeniu.

**Potrzebne zdjęcia (dzisiejsze)**:
1. Bazylika od północy i od wschodu.
2. Ambona i ołtarze w bazylice na wprost.
3. Dzwonnica przy bazylice z dwóch pozostałych stron.
4. Ratusz z boków oraz wieża od północy i wschodu.
5. Szpital od tyłu i od dziedzińca.
6. Nagrobki na cmentarzu parafialnym.
7. Kasztel (hotel na podzamczu) i oranżeria przy zamku.

**Zrobione przez analogię, do poprawienia po zdjęciach**: północ i wschód bazyliki, boki ratusza, niewidoczne strony wieży i dzwonnicy, tył i boki szpitala.

**Pominięte, do dodania później**: podjazd z barierką przy ratuszu, maszt z flagą i okna dachowe ratusza.

**Jak sprawdzać lokalnie**: `python3 -m http.server`, strona `index.html#2026`; w konsoli `__m` daje dostęp do kamery (`kam`, `kontr`) i wysokości terenu (`H`). Współrzędne: punkt mapy (x, y) to w świecie (x, wysokość, −y).
