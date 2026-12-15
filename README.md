# BenchmarkGames - ulepszenie minigry Czas reakcji

## Zakres zmian

Minigra "Czas reakcji" została poprawiona pod kątem sprawiedliwego i szybkiego pomiaru reakcji.

### Natychmiastowa zmiana koloru

- Usunięto animację i przejścia CSS zmieniające czerwony stan na zielony.
- Pole przełącza się bez opóźnienia, dzięki czemu użytkownik otrzymuje zielony sygnał natychmiast.

### Precyzyjny pomiar

- Dodano wspólny serwis odpowiedzialny za losowanie opóźnienia i wyświetlanie sygnału.
- Sygnal jest uruchamiany z poziomu `requestAnimationFrame`.
- Moment pojawienia się zielonego pola jest zapisywany przez `performance.now()`.
- Oba widoki minigry używają teraz tej samej logiki pomiaru.

### Poprawiona losowość

- Zastąpiono jeden ciągły zakres losowym wyborem jednego z kilku przedziałów czasowych.
- Opóźnienia są trudniejsze do przewidzenia i nie zaczynają się natychmiast po starcie.

### Falstarty i niepoprawne kliknięcia

- Kliknięcie przed zielonym sygnałem oznacza falstart i kończy bieżącą próbę.
- Kliknięcie szybsze niż 80 ms jest traktowane jako nieprawidłowa reakcja.
- Falstart blokuje ponowne wliczenie próby do wyniku.

### Trzy próby i mediana

- Dodano grupę trzech prób w widoku testu.
- Wynik jednego testu jest zapisywany z numerem bieżącej próby.
- Po trzech próbach wyświetlana jest mediana pomiarów.
- Mediana została dodana do strony statystyk.

### Dźwiękowy sygnał

- Dodano opcjonalny dźwięk pojawiający się jednocześnie z zielonym sygnałem.
- Użytkownik może włączyć lub wyłączyć dźwięk przyciskiem.
- Dźwięk jest wyłącznie dodatkiem i nie może blokować pomiaru.

### Dostępność i czytelność

- Zielony stan zawiera jednoznaczną informację tekstową "KLIKNIJ TERAZ!".
- Dodano opis dźwięku i stan przycisku dla technologii wspomagających.
- Stany czerwony, zielony i falstartu mają jasno opisane komunikaty.

### Statystyki

- Dodano mediana czasu reakcji obok najlepszego i średniego wyniku.
- Zapisane wyniki pozostają zgodne z dotychczasowym formatem historii.
