# Akademia AI – Textilimpex

Polskojęzyczna strona szkolenia AI dla właścicieli firm, menedżerów i liderów zespołów. Przedstawia program warsztatów, dofinansowanie i harmonogram, a zapisy kieruje do osobnej aplikacji formularza.

[Strona szkolenia](https://eastmanenator.github.io/szkolenia-ai/) · [Formularz zgłoszeniowy](https://intersynergy.link/akademia-ai-textilimpex-form)

## Uruchomienie lokalne

W katalogu repozytorium uruchom serwer za pomocą Pythona 3:

```bash
python3 -m http.server 4173
```

Otwórz [http://localhost:4173/](http://localhost:4173/). Tę samą konfigurację zapisano w [`.claude/launch.json`](.claude/launch.json). Strona korzysta ze statycznego HTML, CSS i czystego JavaScriptu. Do podglądu wystarczy serwer plików. Node.js jest potrzebny do wersjonowania zasobów przy wdrożeniu.

### Podgląd formularza

Na hoście `localhost` lub `127.0.0.1` i porcie `4173` linki oznaczone `data-registration-link` prowadzą w tej samej karcie do `formularz.html`. Ta podstrona osadza aplikację formularza z adresu `http://127.0.0.1:4174/?mode=embed`. Do sprawdzenia całej ścieżki zapisu uruchom drugi serwer w katalogu [repozytorium formularza InterSynergy](https://github.com/InterSynergy/akademia-ai-textilimpex-formularz):

```bash
npm install
VITE_LANDING_URL=http://127.0.0.1:4173 npm run dev -- --host 127.0.0.1 --port 4174 --strictPort
```

Jeśli działa tylko serwer strony, lokalna ramka formularza nie załaduje się. W wersji publicznej CTA otwierają zewnętrzny formularz w nowej karcie. Publiczna podstrona `formularz.html` wyświetla link do tego samego formularza i ma dyrektywę `noindex, follow`.

## Oferta prezentowana na stronie

- **Program** obejmuje 8 modułów i 64 godziny zegarowe. Prowadzącym jest Szymon Kapturkiewicz.
- **Edycja weekendowa** trwa od 9 do 31 stycznia 2027. Rekrutacja trwa do 8 stycznia 2027. Zajęcia 9–10 i 30–31 stycznia odbywają się w biurowcu Textilimpex przy ul. Traugutta 25 w Łodzi. Zajęcia 16–17 i 23–24 stycznia odbywają się na żywo na Zoomie. Wszystkie zjazdy mają godziny 09:00–17:00.
- **Cena bazowa** wynosi 6 400 zł, a oferta dofinansowania jest skierowana do osób i firm z województwa łódzkiego. Przy dofinansowaniu 93% osoba fizyczna wpłaca 448 zł, bez dodatkowej dopłaty. Przy dofinansowaniu 85% wkład własny firmy lub pracownika wynosi 960 zł.

Przy zmianie oferty zaktualizuj również to podsumowanie. Bieżące wartości wyświetlane użytkownikom pochodzą z `index.html` i `main.js`.

## Mapa plików

| Plik | Zakres |
| --- | --- |
| [`index.html`](index.html) | Treść strony, program, cennik, terminy skrócone, kontakty, CTA i metadane. |
| [`formularz.html`](formularz.html) | Podstrona pomocnicza z lokalną ramką formularza, linkiem publicznym i powrotem do rejestracji. |
| [`styles.css`](styles.css) | Zmienne kolorów, układ, breakpointy, style fokusu i animacje. |
| [`main.js`](main.js) | Dane `scheduleEditions` i generowanie modala z kalendarzem i tabelą, obsługa akordeonu programu, liczników, przewijania, interfejsu zgody i lokalnego formularza. FAQ korzysta z elementów `<details>`. |
| [`assets/gtm-init.js`](assets/gtm-init.js) | Zapis decyzji o zgodzie i warunkowe ładowanie Google Tag Managera. |
| [`assets/`](assets/) | Zdjęcia, tła sekcji, logo, ikony, grafika do udostępniania i grafiki stopki mailowej. |
| [`robots.txt`](robots.txt) i [`site.webmanifest`](site.webmanifest) | Dyrektywy dla robotów oraz nazwa, ikony i kolory witryny. |
| [`build.js`](build.js) i [workflow GitHub Actions](.github/workflows/static.yml) | Wersjonowanie zasobów i publikacja w GitHub Pages. |
| [`AGENTS.md`](AGENTS.md) i [`CLAUDE.md`](CLAUDE.md) | Zasady pracy w repozytorium. |

## Zmiany treści i zasobów

- **Terminy.** W `index.html` zaktualizuj kafelek edycji, kartę „Najbliższy start” i atrybuty `datetime`. W `main.js` dopasuj wpis w `scheduleEditions` do wartości `data-edition` na przycisku. Dla każdego zjazdu synchronizuj datę widoczną w tabeli z tablicą `days` w formacie `RRRR-MM-DD`, z której powstaje kalendarz. Edycję bez potwierdzonego harmonogramu zostaw jako zapowiedź w HTML, bez przycisku otwierającego modal.
- **Program, ceny i kontakty.** Przy zmianie programu, ceny lub dofinansowania sprawdź hero (w tym `data-count`), sekcję korzyści, cennik, informacje organizacyjne, FAQ, rejestrację i opisy SEO. Dane kontaktowe powtarzają się w sekcji terminów, FAQ i rejestracji.
- **Zapisy.** Przy zmianie adresu formularza zaktualizuj linki `data-registration-link` w `index.html`, link publiczny w `formularz.html` oraz odnośnik w tym README. Podgląd lokalny jest konfigurowany w `initLocalRegistration` w `main.js`.
- **Obrazy i typografia.** Font Inter jest pobierany z Google Fonts. Przy wymianie tła zachowaj `<picture>`, warianty AVIF, WebP i JPG oraz poprawne wymiary zapasowego `<img>`. Główna ilustracja hero ma wariant zapasowy PNG i jest wstępnie ładowana w AVIF. Obrazy informacyjne opisuj przez `alt`, a dekoracyjne oznacz pustym `alt` i ukryj przed technologiami asystującymi.
- **SEO i ikony.** Po zmianie adresu publikacji sprawdź canonical, Open Graph i Twitter. Wspólna grafika podglądu ma 1200 × 630 px i znajduje się w `assets/akademia-ai-social.jpg`. Przy zmianie ikon sprawdź oba dokumenty HTML i `site.webmanifest`. Przy zmianie publicznej struktury strony lub dodaniu mapy witryny zaktualizuj `robots.txt`.

## Zgoda na pomiar

`assets/gtm-init.js` ustawia stan zgody dla analityki i reklam. Google Tag Manager ładuje się dopiero po akceptacji lub odczytaniu zapisanej zgody. Skrypt umieszcza zdarzenie `textilimpex_page_view` w `dataLayer` przy uruchomieniu pomiaru.

Decyzja jest zapisywana w `localStorage` pod kluczem `textilimpex-measurement-v1`. Użytkownik może ją zmienić przez ikonę „Ustawienia plików cookie” w lewym dolnym rogu. Cofnięcie aktywnej zgody przeładowuje stronę, aby uruchomić ją bez kontenera. Konfiguracja tagów znajduje się w Google Tag Managerze.

## Wdrożenie i wersjonowanie

Push do `main` lub ręczne uruchomienie workflow „Deploy static content to Pages” w zakładce Actions uruchamia publikację. Workflow pobiera repozytorium, konfiguruje GitHub Pages, wykonuje `node build.js`, a następnie przesyła katalog główny jako artefakt i wdraża go na GitHub Pages. Traktuj pliki przeznaczone do publikacji jako publiczne i trzymaj dane dostępowe poza repozytorium.

`build.js` używa wbudowanych modułów Node.js. Przepisuje w miejscu `index.html`, `formularz.html` i `styles.css`. Dopisuje parametr `?v=<hash>` do lokalnych odwołań do CSS, JS i plików z `assets/`, także w `srcset` i `url(...)`. Skrót to pierwsze 10 znaków SHA-256 zawartości zasobu. Do podglądu używaj serwera plików. Jeśli sprawdzasz skrypt wdrożeniowy lokalnie, uruchom go w osobnej kopii repozytorium i pozostaw źródła bez wygenerowanych parametrów wersji.

Wdrożenie zapisuje 12-znakową wersję w metadanej `app-version` w `index.html` i w generowanym pliku `version.json`. Gdy opublikowana strona jest osadzona w iframe, sprawdza wersję bez użycia pamięci podręcznej przy starcie i po powrocie do widocznej karty. Jeśli wersja się zmieniła, odświeża ramkę z parametrem `site-version`.

## Weryfikacja zmian

Po każdej zmianie uruchom:

```bash
git diff --check
```

Projekt opiera się na ręcznej weryfikacji. Po zmianach wyglądu lub działania uruchom serwer na porcie `4173` i sprawdź:

- Widoki desktopowe i mobilne, kotwice nawigacji, pasek postępu przewijania i przycisk powrotu na górę.
- Akordeon programu i FAQ, obsługę klawiaturą oraz widoczny fokus.
- Daty i tryby zjazdów w modalu. Zamknij go przyciskiem, klawiszem Escape i kliknięciem tła. Sprawdź, czy fokus wraca do kafelka edycji.
- Przyciski CTA i lokalną ścieżkę formularza. Po publikacji sprawdź przejście do publicznego formularza.
- Wariant `prefers-reduced-motion`.
- Po zmianach w pomiarze sprawdź w narzędziach deweloperskich, czy GTM uruchamia się po akceptacji, pozostaje wyłączony po odmowie i przestaje się ładować po cofnięciu zgody. Uwzględnij też odświeżenie strony z zapisaną decyzją.
