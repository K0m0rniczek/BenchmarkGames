import { Component, HostListener, OnDestroy, OnInit, computed, signal, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Nawigacja } from '../../wspolne/nawigacja/nawigacja';
import { WSZYSTKIE_GRY } from '../../dane/gry';
import { WynikiService } from '../../uslugi/wyniki.service';

type StanReakcji = 'start' | 'czekanie' | 'teraz' | 'zaWczesnie' | 'wynik';
type DlugoscTekstu = 'krotki' | 'sredni' | 'dlugi';

const TEKSTY: Record<DlugoscTekstu, string[]> = {
  krotki: [
    'Szybkość to nie wszystko, liczy się również dokładność.',
    'Każda próba pomaga poprawić tempo i kontrolę nad klawiaturą.',
    'Regularny trening rozwija refleks, pamięć oraz koncentrację.',
    'Spokojny rytm często daje lepszy wynik niż pośpiech.',
    'Najważniejsza jest dokładność, a szybkość przyjdzie z czasem.',
    'Dobra technika pisania zaczyna się od uważności.',
    'Małe kroki prowadzą do dużych postępów.',
    'Skupienie pomaga pisać szybciej i popełniać mniej błędów.',
    'Najpierw zadbaj o rytm, później zwiększaj tempo.',
    'Systematyczny trening przynosi najlepsze rezultaty.'
  ],
  sredni: [
    'Szybkość pisania zależy nie tylko od ruchów palców, ale również od skupienia i znajomości klawiatury. Ćwicząc regularnie, można stopniowo poprawiać swój wynik.',
    'Każda kolejna próba pomaga lepiej kontrolować tempo pisania. Warto zachować równowagę między szybkością a dokładnością, ponieważ nawet drobne pomyłki wpływają na końcowy rezultat.',
    'BenchmarkGames pozwala sprawdzić refleks, pamięć, koncentrację i szybkość. Traktuj każdy wynik jako punkt odniesienia do następnego treningu.',
    'Dobra technika pisania polega na płynności i ograniczaniu niepotrzebnych ruchów. Nie próbuj przyspieszać za wszelką cenę, jeśli prowadzi to do większej liczby błędów.',
    'Podczas przepisywania tekstu staraj się patrzeć kilka słów naprzód. Dzięki temu łatwiej utrzymać płynność i nie zatrzymywać się po każdym wpisanym znaku.',
    'Klawiatura staje się bardziej naturalnym narzędziem, gdy ćwiczysz regularnie. Zwracaj uwagę na poprawność znaków, spacji i interpunkcji.'
  ],
  dlugi: [
    'Szybkie pisanie wymaga połączenia kilku umiejętności. Ważna jest znajomość układu klawiatury, płynność ruchów oraz koncentracja na przepisywanym tekście. Z czasem palce zaczynają poruszać się bardziej automatycznie, a wzrok może skupić się na kolejnych słowach.',
    'Wynik testu zależy od tempa, ale również od dokładności. Każdy błędny znak zostaje policzony, nawet jeśli później poprawisz go klawiszem Backspace. Dzięki temu rezultat lepiej pokazuje rzeczywistą liczbę pomyłek podczas pisania.',
    'Regularne ćwiczenia pomagają budować pewność podczas korzystania z klawiatury. Zacznij od krótkich tekstów, a później przejdź do dłuższych fragmentów. Staraj się utrzymywać równomierne tempo i nie zapominaj o poprawnym wpisywaniu znaków.',
    'Dobra szybkość pisania nie polega wyłącznie na jak najszybszym naciskaniu klawiszy. Równie ważne jest przewidywanie kolejnych wyrazów, zachowanie rytmu i ograniczanie liczby pomyłek. Warto obserwować swoje wyniki z kilku prób, zamiast oceniać umiejętności na podstawie jednego podejścia.'
  ]
};

@Component({
  selector: 'app-gra',
  imports: [RouterLink, Nawigacja],
  templateUrl: './gra.html',
  styleUrls: ['./gra-wspolne.css', './gra-czas-reakcji.css', './gra-szybkosc-pisania.css']
})
export class Gra implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly wynikiService = inject(WynikiService);
  readonly nazwa = signal('Nie znaleziono gry');
  readonly opis = signal('Ta gra nie istnieje w katalogu.');
  readonly slug = signal('');
  readonly czyCzasReakcji = signal(false);
  readonly czySzybkoscPisania = signal(false);
  readonly stan = signal<StanReakcji>('start');
  readonly ostatniCzas = signal<number | null>(null);
  readonly dlugoscTekstu = signal<DlugoscTekstu>('sredni');
  readonly tekst = signal(TEKSTY.sredni[0]);
  readonly wpisanyTekst = signal('');
  readonly czasPisania = signal<number | null>(null);
  readonly zakonczonePisanie = signal(false);
  readonly startPisania = signal<number | null>(null);
  readonly liczbaBledow = signal(0);
  readonly liczbaWpisanychZnakow = signal(0);
  readonly literyTekstu = computed(() => Array.from(this.tekst()));
  readonly dokladnosc = computed(() => this.liczbaWpisanychZnakow()
    ? Math.max(0, Math.round((this.liczbaWpisanychZnakow() - this.liczbaBledow()) / this.liczbaWpisanychZnakow() * 100)) : 100);
  readonly wpm = computed(() => this.czasPisania() && this.czasPisania()! > 0
    ? Math.max(0, Math.round(((this.liczbaWpisanychZnakow() - this.liczbaBledow()) / 5) / (this.czasPisania()! / 60000))) : 0);
  readonly najlepszyWynik = computed(() => {
    const czasy = this.wynikiService.wyniki().map(wynik => wynik.czas);
    return czasy.length ? Math.min(...czasy) : null;
  });

  private timer: ReturnType<typeof setTimeout> | undefined;
  private momentStartu = 0;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    const gra = WSZYSTKIE_GRY.find(element => element.slug === slug);
    if (!gra) return;
    this.slug.set(slug); this.nazwa.set(gra.nazwa); this.opis.set(gra.opis);
    this.czyCzasReakcji.set(gra.slug === 'czas-reakcji');
    this.czySzybkoscPisania.set(gra.slug === 'szybkosc-pisania');
  }

  ngOnDestroy(): void { if (this.timer) clearTimeout(this.timer); }

  @HostListener('window:keydown', ['$event'])
  obsluzSpacje(event: KeyboardEvent): void {
    if (!this.czyCzasReakcji() || event.code !== 'Space' || event.repeat) return;
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'BUTTON' || target?.tagName === 'TEXTAREA' || target?.tagName === 'INPUT') return;
    event.preventDefault();
    this.kliknijPlansze();
  }

  kliknijPlansze(): void {
    const stan = this.stan();
    if (stan === 'start') { this.rozpocznijTest(); return; }
    if (stan === 'czekanie') {
      if (this.timer) clearTimeout(this.timer);
      this.timer = undefined;
      this.stan.set('zaWczesnie');
      return;
    }
    if (stan === 'teraz') {
      // performance.now() jest monotoniczny i dokładniejszy niż Date.now().
      const czas = Math.max(0, performance.now() - this.momentStartu);
      this.ostatniCzas.set(Math.round(czas));
      this.wynikiService.dodajWynik(czas);
      this.stan.set('wynik');
    }
  }

  rozpocznijTest(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    this.ostatniCzas.set(null);
    this.stan.set('czekanie');
    const opoznienie = 1200 + Math.floor(Math.random() * 2600);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      // Punkt startowy pomiaru to ten sam callback, który natychmiast zmienia stan planszy.
      this.momentStartu = performance.now();
      this.stan.set('teraz');
    }, opoznienie);
  }

  zmienDlugosc(dlugosc: string): void {
    if (dlugosc === 'krotki' || dlugosc === 'sredni' || dlugosc === 'dlugi') {
      this.dlugoscTekstu.set(dlugosc);
      this.nowaProbaPisania();
    }
  }

  rejestrujWprowadzanie(event: Event): void {
    if (this.zakonczonePisanie()) return;
    const input = event as InputEvent;
    if (!input.inputType.startsWith('insert')) return;
    const pole = event.target as HTMLTextAreaElement;
    const wprowadzane = input.data ?? input.dataTransfer?.getData('text') ?? '';
    if (!wprowadzane) return;

    const pozycja = pole.selectionStart;
    const koniecZaznaczenia = pole.selectionEnd;
    const wolneMiejsca = this.tekst().length - (pole.value.length - (koniecZaznaczenia - pozycja));
    const znaki = Array.from(wprowadzane).slice(0, Math.max(0, wolneMiejsca));
    if (!znaki.length) return;

    if (this.startPisania() === null) this.startPisania.set(performance.now());
    this.liczbaWpisanychZnakow.update(liczba => liczba + znaki.length);
    const bledy = znaki.filter((znak, indeks) => znak !== this.literyTekstu()[pozycja + indeks]).length;
    if (bledy) this.liczbaBledow.update(liczba => liczba + bledy);
  }

  aktualizujPisanie(event: Event): void {
    if (this.zakonczonePisanie()) return;
    const pole = event.target as HTMLTextAreaElement;
    const wartosc = pole.value.slice(0, this.tekst().length);
    this.wpisanyTekst.set(wartosc);
    if (wartosc.length === this.tekst().length) {
      const start = this.startPisania() ?? performance.now();
      const czas = Math.max(1, Math.round(performance.now() - start));
      this.czasPisania.set(czas);
      this.zakonczonePisanie.set(true);
      this.wynikiService.dodajWynikPisania({
        wpm: this.wpm(),
        dokladnosc: this.dokladnosc(),
        bledy: this.liczbaBledow(),
        czasMs: czas,
        dlugosc: this.dlugoscTekstu()
      });
    }
  }

  nowaProbaPisania(): void {
    const pula = TEKSTY[this.dlugoscTekstu()];
    const pozostale = pula.filter(t => t !== this.tekst());
    const nowy = pozostale[Math.floor(Math.random() * pozostale.length)] ?? pula[0];
    this.tekst.set(nowy);
    this.wpisanyTekst.set('');
    this.czasPisania.set(null);
    this.startPisania.set(null);
    this.liczbaBledow.set(0);
    this.liczbaWpisanychZnakow.set(0);
    this.zakonczonePisanie.set(false);
  }
}