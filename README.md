# BenchmarkGames [![Website](https://img.shields.io/badge/GitHub%20Pages-Visit%20Website-blue?logo=github&logoColor=white)](https://m0bli.github.io/BenchmarkGames/)

## Nowe funkcje

### Trener celności

Nowa minigra typu **aim trainer**, stworzona do ćwiczenia szybkości i precyzji ruchów myszką.

- **30 celów** pojawiających się w losowych miejscach planszy
- **Malejący rozmiar celów** wraz z kolejnymi trafieniami
- Pomiar całkowitego czasu przebiegu
- Licznik trafień i pudel
- Automatyczne obliczanie dokładności
- Średni czas pomiędzy kolejnymi kliknięciami celów
- Wyniki zapisywane lokalnie
- Najlepszy czas treningu prezentowany w statystykach

---

### Ulepszony test czasu reakcji

Minigra „Czas reakcji” została zoptymalizowana pod kątem sprawiedliwego i możliwie dokładnego pomiaru.

#### Natychmiastowy sygnał

- Usunięto animację i przejścia CSS zmieniające czerwone pole na zielone.
- Pole przełącza się bez opóźnienia i pokazuje zielony sygnał natychmiast.
- Stan zielony zawiera czytelny tekst **„KLIKNIJ TERAZ!”**.

#### Precyzyjny pomiar

- Dodano wspólny serwis odpowiedzialny za losowanie opóźnienia i wyświetlanie sygnału.
- Sygnał uruchamiany jest z poziomu `requestAnimationFrame`.
- Moment pojawienia się zielonego pola jest zapisywany przez `performance.now()`.
- Widok testu i codziennego wyzwania używają tej samej logiki pomiaru.

#### Losowe opóźnienia

- Zastąpiono jeden ciągły zakres losowym wyborem jednego z kilku przedziałów czasowych.
- Kolejne próby są mniej przewidywalne i trudniejsze do wyuczenia.

#### Falstarty i zabezpieczenia

- Kliknięcie przed zielonym sygnałem oznacza falstart i kończy bieżącą próbę.
- Kliknięcie szybsze niż **80 ms** jest traktowane jako nieprawidłowa reakcja.
- Falstart nie zostaje zaliczony jako prawidłowy wynik.

#### Trzy próby i mediana

- Każda seria może zawierać **3 próby**.
- Po zakończeniu serii wyświetlana jest mediana wyników.
- Mediana została dodana do strony statystyk.

#### Opcjonalny dźwięk

- Dodano dźwięk pojawiający się jednocześnie z zielonym sygnałem.
- Użytkownik może włączyć lub wyłączyć dźwięk przyciskiem.
- Dźwięk jest dodatkiem i nie blokuje pomiaru czasu.

### Szybkość pisania

- Pole tekstowe blokuje wklejenie treści oraz upuszczanie tekstu z zewnątrz.
- Wzorcowy tekst nie może zostać skopiowany ani wycięty.
- Wyniki zapisują tempo WPM, dokładność, liczbę błędów i czas ukończenia.

---

## Dostępność i czytelność

- Zielony sygnał jest zawsze powiązany z tekstem **„KLIKNIJ TERAZ!”**.
- Dodano opisy przycisków i stany dla technologii wspomagających.
- Komunikaty czerwonego, zielonego i falstartowego stanu są jednoznaczne.
- Stany gry są zapisywane bez użycia zewnętrznych serwisów lub sieci.

## Motyw jasny i ciemny

- Przełącznik motywu znajduje się obok pozycji nawigacyjnej „Gry”.
- Wybór jest zapisywany lokalnie w przeglądarce.
- Pierwsze uruchomienie korzysta z preferencji systemowego motywu użytkownika.
- Ciemny motyw zachowuje papierowy, zeszytowy wygląd aplikacji.
- Paleta ciemnego motywu obejmuje kontenery, teksty, przyciski, tabele, formularze, wyniki i stany gry.
- Sekcja „Na co masz ochotę?” oraz karty losowych i polecanych gier mają dopasowane ciemne tła i kontrastowe napisy.

---

## Statystyki

- Wyniki są podzielone na osobne sekcje dla każdej dostępnej gry.
- Sekcja Czasu reakcji zawiera liczbę prób, najlepszy wynik i medianę.
- Sekcja Trenera celności zawiera najlepszy czas, liczbę treningów i średnią przerwę między kliknięciami.
- Sekcja Szybkości pisania zawiera najlepsze WPM, średnią dokładność i liczbę ukończonych tekstów.
- Historia wyzwań dnia jest prezentowana osobno.

Wszystkie wyniki są przechowywane lokalnie w przeglądarce użytkownika.
